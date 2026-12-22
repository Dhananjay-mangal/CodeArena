import mongoose from "mongoose";
import fs from "fs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.models.js";
import { Code } from "../models/code.models.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiError } from "../utils/apiError.js";
import { apiResponse } from "../utils/apiResponse.js";
import { fileUpload, deleteCloudinaryAsset } from "../utils/fileUpload.js";
import { escapeRegex } from "../utils/escapeRegex.js";
import { cookieOptions } from "../utils/cookieoptions.js";

const DAY = 24 * 60 * 60 * 1000; // 1 day in milliseconds

const cleanupTempFile = (filePath) => {
    if (filePath && fs.existsSync(filePath)) {
        try {
            fs.unlinkSync(filePath);
        } catch {
            // Best-effort cleanup
        }
    }
};

const generateTokens = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new apiError(404, "User not found");

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });
    return { accessToken, refreshToken };
};

const registration = asyncHandler(async (req, res) => {
    const profilePath = req.files?.profilePhoto?.[0]?.path || "";

    try {
        const rawUsername = req.body?.username;
        const rawEmail = req.body?.email;
        const password = req.body?.password;
        const fullname = req.body?.fullname;

        const username = typeof rawUsername === "string" ? rawUsername.trim() : "";
        const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

        if (!username || !email || !password) {
            throw new apiError(400, "Username, email, and password are required");
        }

        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        if (existingUser) {
            throw new apiError(409, "Username or email already exists");
        }

        const profilePhoto = profilePath ? await fileUpload(profilePath) : "";
        const newUser = new User({
            username,
            email,
            password,
            fullname: typeof fullname === "string" ? fullname.trim() : undefined,
            role: "user",
            profilePhoto
        });

        await newUser.save();

        const createdUser = await User.findById(newUser._id).select("-password -refreshToken");
        if (!createdUser) {
            throw new apiError(500, "User not created");
        }

        return res.status(201).json(new apiResponse(201, createdUser, "User created successfully"));
    } finally {
        cleanupTempFile(profilePath);
    }
});

const login = asyncHandler(async (req, res) => {
    const rawEmail = req.body?.email;
    const password = req.body?.password;
    const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

    if (!email || !password) {
        throw new apiError(400, "Email and password are required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        throw new apiError(404, "User not found");
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        throw new apiError(401, "Invalid password");
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);
    const safeUser = await User.findById(user._id).select("-password -refreshToken");

    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000))
        .cookie("refreshToken", refreshToken, cookieOptions(10 * DAY))
        .json(new apiResponse(200, { user: safeUser }, "Login successful"));
});

const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, {
        $unset: { refreshToken: 1 }
    });

    return res.status(200)
        .clearCookie("accessToken", cookieOptions())
        .clearCookie("refreshToken", cookieOptions())
        .json(new apiResponse(200, null, "Logged out successfully"));
});

const getcurrUser = asyncHandler(async (req, res) => {
    const user_id = req.user?._id;
    if (!user_id) throw new apiError(401, "Unauthorized request");

    const user = await User.findById(user_id).select("-password -refreshToken");
    if (!user) throw new apiError(404, "User not found");

    return res.status(200).json(new apiResponse(200, user, "User fetched successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
        throw new apiError(400, "Old password and new password are required");
    }

    const user = await User.findById(req.user._id);
    if (!user) {
        throw new apiError(404, "User not found");
    }

    const isPasswordValid = await user.comparePassword(oldPassword);
    if (!isPasswordValid) {
        throw new apiError(401, "Invalid old password");
    }

    user.password = newPassword;
    await user.save();
    return res.status(200).json(new apiResponse(200, null, "Password changed successfully"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
        throw new apiError(401, "Refresh token is missing");
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch {
        throw new apiError(401, "Invalid refresh token");
    }

    const user = await User.findById(decoded?.id);
    if (!user || user.refreshToken !== token) {
        throw new apiError(401, "Invalid refresh token");
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);
    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000))
        .cookie("refreshToken", refreshToken, cookieOptions(10 * DAY))
        .json(new apiResponse(200, null, "Access token refreshed successfully"));
});

const changeProfilePhoto = asyncHandler(async (req, res) => {
    const profilePath = req.file?.path || req.files?.profilePhoto?.[0]?.path;
    if (!profilePath) {
        throw new apiError(400, "Profile photo is missing");
    }

    try {
        const currentUser = await User.findById(req.user._id).select("profilePhoto");
        if (!currentUser) {
            throw new apiError(404, "User not found");
        }

        const profilePhoto = await fileUpload(profilePath);
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { profilePhoto },
            { new: true }
        ).select("-password -refreshToken");

        if (currentUser.profilePhoto) {
            await deleteCloudinaryAsset(currentUser.profilePhoto);
        }

        return res.status(200).json(new apiResponse(200, user, "Profile photo updated successfully"));
    } finally {
        cleanupTempFile(profilePath);
    }
});

const updateProfile = asyncHandler(async (req, res) => {
    const username = typeof req.body?.username === "string" ? req.body.username.trim() : undefined;
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : undefined;
    const fullname = typeof req.body?.fullname === "string" ? req.body.fullname.trim() : undefined;

    if (!username && !email && fullname === undefined) {
        throw new apiError(400, "No data provided for update");
    }

    const user = await User.findById(req.user._id);
    if (!user) {
        throw new apiError(404, "User not found");
    }

    if (username && username !== user.username) {
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            throw new apiError(409, "Username already exists");
        }
        user.username = username;
    }

    if (email && email !== user.email) {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            throw new apiError(409, "Email already exists");
        }
        user.email = email;
    }

    if (fullname !== undefined && fullname !== user.fullname) {
        user.fullname = fullname;
    }

    await user.save();
    const safeUser = await User.findById(user._id).select("-password -refreshToken");
    return res.status(200).json(new apiResponse(200, safeUser, "Profile updated successfully"));
});

const deleteProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) {
        throw new apiError(404, "User not found");
    }

    await Code.deleteMany({ writer: req.user._id });
    if (user.profilePhoto) {
        await deleteCloudinaryAsset(user.profilePhoto);
    }
    await User.findByIdAndDelete(req.user._id);

    return res.status(200)
        .clearCookie("accessToken", cookieOptions())
        .clearCookie("refreshToken", cookieOptions())
        .json(new apiResponse(200, null, "Profile deleted successfully"));
});

const searchUser = asyncHandler(async (req, res) => {
    const rawQuery = req.query?.query;
    const query = typeof rawQuery === "string" ? rawQuery.trim() : "";
    if (!query) {
        throw new apiError(400, "Search query is required");
    }

    const regex = new RegExp(escapeRegex(query), "i");
    const users = await User.find({
        $or: [
            { username: regex },
            { fullname: regex }
        ]
    }).select("username fullname profilePhoto createdAt");

    return res.status(200).json(new apiResponse(200, users, "Users fetched successfully"));
});

const getuserLogs = asyncHandler(async (req, res) => {
    const { problem_id } = req.params;
    if (!mongoose.isValidObjectId(problem_id)) {
        throw new apiError(400, "Valid problem ID is required");
    }

    const logs = await Code.find({ writer: req.user._id, problemId: problem_id })
        .select("state failed_cases code fexec_time_wall memory createdAt")
        .sort({ createdAt: -1 })
        .lean();

    return res.status(200).json(new apiResponse(200, logs, "Logs fetched successfully"));
});

const codeprofile = asyncHandler(async (req, res) => {
    const history = await Code.find({ writer: req.user._id })
        .select("problemId code state fexec_time_wall memory createdAt")
        .populate("problemId", "title difficulty")
        .sort({ createdAt: -1 })
        .lean();

    return res.status(200).json(new apiResponse(200, history, "Coding history fetched successfully"));
});

const getotheruser = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid user id");
    }

    const user = await User.findById(id).select("username fullname profilePhoto createdAt");
    if (!user) throw new apiError(404, "User not found");

    const history = await Code.find({ writer: user._id })
        .select("problemId state createdAt")
        .populate("problemId", "title difficulty")
        .sort({ createdAt: -1 })
        .lean();

    return res.status(200).json(new apiResponse(200, { user, history }, "User fetched successfully"));
});

export {
    registration,
    login,
    logout,
    getcurrUser,
    changePassword,
    refreshAccessToken,
    updateProfile,
    deleteProfile,
    searchUser,
    getuserLogs,
    codeprofile,
    getotheruser,
    changeProfilePhoto,
};
