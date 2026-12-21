import { Code } from '../models/code.models.js';
import { Problem } from '../models/problem.models.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';
import { fileUpload } from '../utils/fileUpload.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import fs from "fs"
import mongoose from 'mongoose';

const HIDDEN = "-testcases -expected -input_lines -output_lines -state";
const HIDDEN_PROJECTION = { testcases: 0, expected: 0, input_lines: 0, output_lines: 0, state: 0 };

const getallproblems = asyncHandler(async (req, res) => {
    const problems = await Problem.find({ state: "accepted" }).select(HIDDEN).sort({ createdAt: -1 });

    if (!problems) return res.status(401).json(new apiError(401, "No Problems Found"));
    return res.status(200).json(new apiResponse(200, problems, "Problems Fetched Successufully"));
})

const getproblem = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(401).json(new apiError(401, "Invalid id"));

    const pro = await Problem.findById(id).select(HIDDEN);
    if (!pro) return res.status(401).json(new apiError(401, "Problem not found"));
    return res.status(200).json(new apiResponse(200, pro, "Problem fetched successfully"));
})

const getsolution = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(401).json(new apiError(401, "Invalid id"));

    const solution = await Code.find({ Problem_id: id, state: "accepted" }).select("_id writer code language createdAt")
        .populate("writer", "username").sort({ createdAt: -1 });

    if (!solution) return res.status(401).json(new apiError(401, "Solution not found"));
    return res.status(200).json(new apiResponse(200, solution, "Solution fetched successfully"));
})

const searchProblem = asyncHandler(async (req, res) => {
    const { query } = req.body;
    const probs = await Problem.find({
        state: "accepted",
        $or: [
            { title: { $regex: query, $options: "i" } },
            { problem: { $regex: query, $options: "i" } },
        ]
    })

    if (probs.length == 0) return res.status(404).json(new ApiResponse(404, null, "No Problem Found"));
    return res.status(200).json(new ApiResponse(200, probs, "Problem searched successfully"));
})

const get_history_prob = asyncHandler(async (req, res) => {
    const { problem_id } = req.body;
    if (!mongoose.isValidObjectId(problem_id)) throw new ApiError(400, "Valid problem_id is required");

    const history = await Code.find({ problem_id: problem_id, writer: req.user._id })
        .select("_id code state memory fexec_time_wall failed_cases createdAt")
        .sort({ createdAt: -1 })
        .lean();
    return res.status(200).json(new ApiResponse(200, history, "History fetched successfully"));
})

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
                    console.log("File cleanup error:", error.message);
                }
            }
        });
    };

    try {
        if (!req.user || !["admin", "setter"].includes(req.user.role)) {
            cleanup();
            return res.status(403).json(new apiResponse(403, null, "You are not allowed to submit problems"));
        }

        const nums = [output_lines, input_lines, time_limit, memory_limit].map(Number);

        if (!title?.trim() || !problem?.trim() || nums.some((n) => !Number.isFinite(n) || n <= 0)) {
            cleanup();
            return res.status(400).json(new apiResponse(400, null, "Invalid or missing problem details"));
        }

        if (!["Easy", "Medium", "Hard"].includes(difficulty)) {
            cleanup();
            return res.status(400).json(new apiResponse(400, null, "Invalid difficulty"));
        }

        if (!testcases || !expected) {
            cleanup();
            return res.status(400).json(new apiResponse(400, null, "Both testcase and expected files are required"));
        }

        let testcase_path, expected_path;
        testcase_path = await fileUpload(testcases);
        expected_path = await fileUpload(expected);

        if (!testcase_path || !expected_path) return res.status(500).json(new apiError(500, "Error uploading the files"));

        const pro = await Problem.create({ problem: problem, difficulty: difficulty, submitter: req.user._id, input_lines: nums[1], output_lines: nums[0], testcases: testcase_path, expected: expected_path, time_limit: nums[2], memory_limit: nums[3], title: title.trim(), state: req.user.role === "admin" ? "accepted" : "pending", });
        const created = await Problem.findById(pro._id).select("-input_lines -output_lines -testcases -expected");

        if (!created) return res.status(500).json(new apiError(500, "Error saving the problem"));
        return res.status(201).json(new apiResponse(201, created, "Problem sent to admin successfully"));
    } catch (error) {
        console.log(error)
        return res.status(500).json(new apiError(500, error.message || "Error sending the file"));
    } finally {
        cleanup();
    }
});

const prob_sort = asyncHandler(async (req, res) => {
    try {
        const { basis, order } = req.body;
        if (!["difficulty", "acceptance"].includes(basis)) {
            return res.status(400).json(new apiResponse(400, null, "Invalid sorting basis"));
        }

        if (!["asc", "desc"].includes(order)) {
            return res.status(400).json(new apiResponse(400, null, "Order must be asc or desc"));
        }
        const sortOrder = order === "asc" ? 1 : -1;
        let probs;
        if (basis === "difficulty") {
            probs = await Problem.aggregate([
                {
                    $match: {
                        state: "accepted"
                    }
                },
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
                { $sort: { difficultyOrder: sortOrder } }
            ]);

            if (probs.length == 0) return res.status(404).json(new apiError(404, "Problems not found"));
        }
        else if (basis === "acceptance") {
            probs = await Problem.aggregate([
                {
                    $match: {
                        state: "accepted"
                    }
                },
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
                {
                    $sort: {
                        acceptance_rate: sortOrder
                    }
                }
            ])
            if (probs.length == 0) return res.status(200).json(new apiResponse(200, null, "Problems not found"));
        }
        return res.status(200).json(new apiResponse(200, probs, "Problems sorted successfully"));
    } catch (error) {
        return res.status(500).json(new apiError(500, "Error sorting the problems"));
    }
})

export {
    getallproblems,
    getproblem,
    submit_problem,
    getsolution,
    prob_sort,
    searchProblem,
    get_history_prob
};