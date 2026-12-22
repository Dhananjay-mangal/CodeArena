import fs from "fs";
import mongoose from "mongoose";
import { Code } from "../models/code.models.js";
import { Problem } from "../models/problem.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { fileUpload } from "../utils/fileUpload.js";
import { escapeRegex } from "../utils/escapeRegex.js";

const HIDDEN = "-testcases -expected -input_lines -output_lines -State";
const HIDDEN_UNSET = ["testcases", "expected", "input_lines", "output_lines", "State"];

const getallproblems = asyncHandler(async (_req, res) => {
    const problems = await Problem.find({ State: "Accepted" })
        .select(HIDDEN)
        .sort({ createdAt: -1 });

    return res.status(200).json(new apiResponse(200, problems, "Problems fetched successfully"));
});

const getproblem = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid problem id");
    }

    const pro = await Problem.findOne({ _id: id, State: "Accepted" }).select(HIDDEN);
    if (!pro) {
        throw new apiError(404, "Problem not found");
    }

    return res.status(200).json(new apiResponse(200, pro, "Problem fetched successfully"));
});

const getsolution = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid problem id");
    }

    const solution = await Code.find({ problemId: id, state: "Accepted" })
        .select("_id writer code language createdAt")
        .populate("writer", "username")
        .sort({ createdAt: -1 });

    return res.status(200).json(new apiResponse(200, solution, "Solutions fetched successfully"));
});

const searchProblem = asyncHandler(async (req, res) => {
    const rawQuery = req.body?.query;
    const query = typeof rawQuery === "string" ? rawQuery.trim() : "";
    if (!query) {
        throw new apiError(400, "Search query is required");
    }

    const regex = new RegExp(escapeRegex(query), "i");
    const probs = await Problem.find({
        State: "Accepted",
        $or: [
            { title: regex },
            { problem: regex },
        ]
    }).select(HIDDEN);

    return res.status(200).json(new apiResponse(200, probs, "Problems searched successfully"));
});

const get_history_prob = asyncHandler(async (req, res) => {
    const { problem_id } = req.body;
    if (!mongoose.isValidObjectId(problem_id)) {
        throw new apiError(400, "Valid problem_id is required");
    }

    const history = await Code.find({ problemId: problem_id, writer: req.user._id })
        .select("_id code language state memory fexec_time_wall failed_cases createdAt")
        .sort({ createdAt: -1 })
        .lean();

    return res.status(200).json(new apiResponse(200, history, "History fetched successfully"));
});

const submit_problem = asyncHandler(async (req, res) => {
    const { problem, input_lines, output_lines, time_limit, memory_limit, title, difficulty } = req.body;

    const testcases = req.files?.testcases?.[0]?.path;
    const expected = req.files?.expected?.[0]?.path;
    const files = [testcases, expected];

    const cleanup = () => {
        files.forEach((f) => {
            if (f && fs.existsSync(f)) {
                try {
                    fs.unlinkSync(f);
                } catch (error) {
                    console.error("File cleanup error:", error.message);
                }
            }
        });
    };

    try {
        if (!req.user || !["admin", "setter"].includes(req.user.role)) {
            throw new apiError(403, "You are not allowed to submit problems");
        }

        const nums = [output_lines, input_lines, time_limit, memory_limit].map(Number);

        if (!title?.trim() || !problem?.trim() || nums.some((n) => !Number.isFinite(n) || n <= 0)) {
            throw new apiError(400, "Invalid or missing problem details");
        }

        if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
            throw new apiError(400, "Invalid difficulty");
        }

        if (!testcases || !expected) {
            throw new apiError(400, "Both testcase and expected files are required");
        }

        const testcase_path = await fileUpload(testcases);
        const expected_path = await fileUpload(expected);

        if (!testcase_path || !expected_path) {
            throw new apiError(500, "Error uploading the files");
        }

        const isAdmin = req.user.role === "admin";
        const pro = await Problem.create({
            problem: problem.trim(),
            difficulty,
            submitter: req.user._id,
            input_lines: nums[1],
            output_lines: nums[0],
            testcases: testcase_path,
            expected: expected_path,
            time_limit: nums[2],
            memory_limit: nums[3],
            title: title.trim(),
            State: isAdmin ? "Accepted" : "Pending",
        });

        const created = await Problem.findById(pro._id).select("-input_lines -output_lines -testcases -expected");
        if (!created) {
            throw new apiError(500, "Error saving the problem");
        }

        const message = isAdmin
            ? "Problem created and accepted successfully"
            : "Problem sent to admin successfully";

        return res.status(201).json(new apiResponse(201, created, message));
    } finally {
        cleanup();
    }
});

const prob_sort = asyncHandler(async (req, res) => {
    const { basis, order } = req.body;
    if (!["difficulty", "acceptance"].includes(basis)) {
        throw new apiError(400, "Invalid sorting basis");
    }

    if (!["asc", "desc"].includes(order)) {
        throw new apiError(400, "Order must be asc or desc");
    }

    const sortOrder = order === "asc" ? 1 : -1;
    let probs;

    if (basis === "difficulty") {
        probs = await Problem.aggregate([
            { $match: { State: "Accepted" } },
            {
                $addFields: {
                    difficultyOrder: {
                        $switch: {
                            branches: [
                                { case: { $eq: ["$difficulty", "Easy"] }, then: 1 },
                                { case: { $eq: ["$difficulty", "Medium"] }, then: 2 },
                                { case: { $eq: ["$difficulty", "Hard"] }, then: 3 }
                            ],
                            default: 4
                        }
                    }
                }
            },
            { $sort: { difficultyOrder: sortOrder } },
            { $unset: [...HIDDEN_UNSET, "difficultyOrder"] }
        ]);
    } else {
        probs = await Problem.aggregate([
            { $match: { State: "Accepted" } },
            {
                $addFields: {
                    acceptance_rate: {
                        $cond: {
                            if: { $eq: ["$submissions", 0] },
                            then: 0,
                            else: { $divide: ["$accepted", "$submissions"] }
                        }
                    }
                }
            },
            { $sort: { acceptance_rate: sortOrder } },
            { $unset: [...HIDDEN_UNSET, "acceptance_rate"] }
        ]);
    }

    return res.status(200).json(new apiResponse(200, probs, "Problems sorted successfully"));
});

export {
    getallproblems,
    getproblem,
    submit_problem,
    getsolution,
    prob_sort,
    searchProblem,
    get_history_prob
};