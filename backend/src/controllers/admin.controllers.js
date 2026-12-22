import mongoose from "mongoose";
import { Problem } from "../models/problem.models.js";
import { User } from "../models/user.models.js";
import { Code } from "../models/code.models.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { deleteCloudinaryAsset } from "../utils/fileUpload.js";

const getdashboard = asyncHandler(async (_req, res) => {
    const problems = await Problem.find({ State: "Pending" })
        .populate("submitter", "username email")
        .sort({ createdAt: -1 });

    return res.status(200).json(new apiResponse(200, problems, "Pending problems fetched successfully"));
});

const getallusers = asyncHandler(async (_req, res) => {
    const users = await User.find({})
        .select("-password -refreshToken")
        .sort({ createdAt: -1 });

    return res.status(200).json(new apiResponse(200, users, "All users fetched successfully"));
});

const remove_acc = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid user ID");
    }

    if (String(req.user._id) === id) {
        throw new apiError(400, "You cannot delete your own account");
    }

    const user = await User.findByIdAndDelete(id).select("-password -refreshToken");
    if (!user) {
        throw new apiError(404, "User not found");
    }

    await Code.deleteMany({ writer: id });
    if (user.profilePhoto) {
        await deleteCloudinaryAsset(user.profilePhoto);
    }

    return res.status(200).json(new apiResponse(200, user, "User removed successfully"));
});

const change_role = asyncHandler(async (req, res) => {
    const { user_id, role } = req.body;
    if (!mongoose.isValidObjectId(user_id)) {
        throw new apiError(400, "Invalid user ID");
    }
    if (!["user", "setter", "admin"].includes(role)) {
        throw new apiError(400, "Invalid role");
    }

    const user = await User.findByIdAndUpdate(
        user_id,
        { role },
        { new: true, runValidators: true }
    ).select("-password -refreshToken");

    if (!user) {
        throw new apiError(404, "User not found");
    }

    return res.status(200).json(new apiResponse(200, user, "User role changed successfully"));
});

const accept_reject = asyncHandler(async (req, res) => {
    const { problem_id } = req.body;
    const decision = typeof req.body?.decision === "string"
        ? req.body.decision.trim().toLowerCase()
        : "";

    if (!mongoose.isValidObjectId(problem_id) || !decision) {
        throw new apiError(400, "Problem ID or decision is missing");
    }

    if (!["accepted", "rejected"].includes(decision)) {
        throw new apiError(400, "Invalid decision. Use accepted or rejected");
    }

    const problem = await Problem.findById(problem_id);
    if (!problem) {
        throw new apiError(404, "Problem does not exist");
    }

    if (problem.State !== "Pending") {
        throw new apiError(400, `Problem is already ${problem.State}`);
    }

    if (decision === "accepted") {
        problem.State = "Accepted";
        await problem.save();
        return res.status(200).json(new apiResponse(200, problem, "Problem accepted successfully"));
    }

    await Code.deleteMany({ problemId: problem._id });
    await Promise.all([
        deleteCloudinaryAsset(problem.testcases),
        deleteCloudinaryAsset(problem.expected)
    ]);
    await Problem.findByIdAndDelete(problem_id);

    return res.status(200).json(new apiResponse(200, null, "Problem rejected and deleted successfully"));
});

export {
    getdashboard,
    accept_reject,
    getallusers,
    remove_acc,
    change_role
};

