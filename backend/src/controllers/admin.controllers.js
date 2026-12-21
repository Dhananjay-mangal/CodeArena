import mongoose from "mongoose";
import { Problem } from "../models/problem.models.js";
import { User } from "../models/user.models.js";
import { Code } from "../models/code.models.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asynchandler.js";

const getdashboard = asyncHandler(async (req, res) => {
    const problems = await Problem.find({ state: "pending" })
        .populate("submiter", "username email")
        .sort({ createdAt: -1 });
    if (problems.length == 0) return res.status(401).json(new apiError(401, "Error fetching the pending problems"));
    return res.status(200).json(new apiResponse(200, problems, "Pending problems fetched successfully"));
});

const getallusers = asyncHandler(async (req, res) => {
    const users = await User.find({}).select("-password -refreshToken")
        .sort({
            createdAt: -1
        });
    if (users.length == 0) return res.status(404).json(new apiError(404, "Error getting all the suers"));
    return res.status(200).json(new apiResponse(200, users, "All users fetched successfully"));
});

const remove_acc = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(404).json(new apiError(404, "Id not found"));

    if (String(req.user._id) === id) return res.status(400).json(new apiError(400, "You cannot delete your own account"));

    const user = await User.findByIdAndDelete(id);
    if (!user) return res.status(404).json(new apiResponse(404, "User not found"));
    await Code.deleteMany({ writer: id });
    return res.status(200).json(new ApiResponse(200, user, "User removed successfully"));
});

const change_role = asyncHandler(async (req, res) => {
    const { user_id, role } = req.body;
    if (!mongoose.isValidObjectId(user_id)) return res.status(404).json(new apiError(404, "User Id Invalid"));
    if (!["user", "setter", "admin"].includes(role)) return res.status(400).json(new ApiError(400, "Invalid role"));

    const user = await User.findByIdAndUpdate(user_id, { role }, { new: true }).select("-password -refreshToken");
    if (!user) return res.status(404).json(new apiError(404, "User not found"));
    try {
        await user.save();
        return res.status(200).json(new apiResponse(200, user, "User role changed successfully"));
    } catch (error) {
        return res.status(404).json(new apiError(404, "Error saving the user", error));
    }
})

const accept_reject = asyncHandler(async (req, res) => {
    const { problem_id, decision } = req.body;
    if (!mongoose.isValidObjectId(problem_id) || !decision) return res.status(400).json(new apiError(400, "Problem ID or decision is missing"));

    if (!["accepted", "rejected"].includes(decision)) return res.status(400).json(new apiError(400, "Invalid decision. Use accepted or rejected"));
    const problem = await Problem.findById(problem_id);

    if (!problem) return res.status(404).json(new apiError(404, "Problem does not exist"));

    if (problem.State !== "Pending") return res.status(400).json(new apiError(400, `Problem is already ${problem.State}`));

    if (decision === "accepted") {
        problem.State = "Accepted";
        await problem.save();
        return res.status(200).json(new apiResponse(200, problem, "Problem accepted successfully"));
    }

    if (decision === "rejected") {
        await Code.deleteMany({ problem_id: problem._id });
        await Problem.findByIdAndDelete(problem_id);
        return res.status(200).json(new apiResponse(200, null, "Problem rejected and deleted successfully"));
    }
});

export {
    getdashboard,
    accept_reject,
    getallusers,
    remove_acc,
    change_role
};

