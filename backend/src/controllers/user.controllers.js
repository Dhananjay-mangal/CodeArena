import { User } from '../models/user.models.js';
import { Code } from '../models/code.models.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';
import jwt from 'jsonwebtoken';
import { apiResponse } from '../utils/apiResponse.js';
import { fileUpload } from '../utils/fileUpload.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { cookieOptions } from '../utils/cookieoptions.js';

const DAY = 24 * 60 * 60 * 1000; // 1 day in milliseconds

const generateTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) throw new apiError(404, "User not found");
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;

        const res = await user.save({ validateBeforeSave: false });
        if (!res) throw new apiError(501, "Token not saved");
        return { accessToken, refreshToken };
    } catch (error) {
        throw new apiError(501, error?.message || "Server error in creating the token");
    }
}

const registration = asyncHandler(async (req, res) => {
    const { username, email, password, fullname, role } = req.body;
    if (!username || !email || !password || !role) {
        return res.status(400).json(new apiError(400, "User or email or password or role is missing"));
    }
    console.log("username", username, "email", email, "fullname", fullname, "role", role);
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
        return res.status(409).json(new apiError(409, "User or email already exists"));
    }

    const profilePath = req.files?.profilePhoto?.[0]?.path || "";
    const profilePhoto = profilePath ? await fileUpload(profilePath) : "";
    const newUser = new User({ username, email, password, fullname, role, profilePhoto });

    await newUser.save();

    const createdUser = await User.findById(newUser._id).select("-password -refreshToken");
    if (!createdUser) {
        return res.status(500).json(new apiError(500, "User not created"));
    }
    else {
        return res.status(201).json(new apiResponse(201, createdUser, "User created successfully"));
    }
})

const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(401).json(new apiError(401, "Email or password is missing"));
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(404).json(new apiError(404, "User not found"));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
        return res.status(401).json(new apiError(401, "Invalid password"));
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);
    const safeUser = await User.findById(user._id).select("-password -refreshToken");

    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000))
        .cookie("refreshToken", refreshToken, cookieOptions(10 * DAY))
        .json(
            new apiResponse(200, { user: safeUser }, "Login successful")
        );
})

const logout = asyncHandler(async (req, res) => {
    await User.findByIdAndUpdate(req.user._id, {
        $unset: { refreshToken: 1 }
    });

    return res.status(200)
        .clearCookie("accessToken", cookieOptions(0))
        .clearCookie("refreshToken", cookieOptions(0))
        .json(new apiResponse(200, null, "Logged out successfully"));
});

const getcurrUser = asyncHandler(async (req, res) => {
    const user_id = req.user?._id;
    if (!user_id) return res.status(401).json(new apiError(401, "Error fetching the user"));
    const user = await User.findById(user_id).select("-password -role");
    if (!user) return res.status(401).json(new apiError(401, "Error fetching the user"))
    return res.status(200).json(new apiResponse(200,user, "User Fetched Successfully"));
});

const changePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
        return res.status(401).json(new apiError(401, "Old password or new password is missing"));
    }
    const user = await User.findById(req.user._id);
    if (!user) {
        return res.status(404).json(new apiError(404, "User not found"));
    }
    const isPasswordValid = await user.comparePassword(oldPassword);
    if (!isPasswordValid) {
        return res.status(401).json(new apiError(401, "Invalid old password"));
    }
    user.password = newPassword;
    await user.save();
    return res.status(200).json(new apiResponse(200, null, "Password changed successfully"));
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) {
        return res.status(401).json(new apiError(401, "Refresh token is missing"));
    }

    let decoded;
    try{
        decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (error) {
        return res.status(401).json(new apiError(401, "Invalid refresh token"));
    }

    const user = await User.findById(decoded?._id);
    if (!user || user.refreshToken !== token){
        return res.status(401).json(new apiError(401, "Invalid refresh token"));
    }

    const { accessToken, refreshToken } = await generateTokens(user._id);
    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions(15 * 60 * 1000))
        .cookie("refreshToken", refreshToken, cookieOptions(10 * DAY))
        .json(new apiResponse(200, null, "Access token refreshed successfully"));
})

const changeProfilePhoto = asyncHandler(async (req, res) => {
    const profilePath = req.files?.profilePhoto?.[0]?.path;
    if (!profilePath) {
        return res.status(401).json(new apiError(401, "Profile photo is missing"));
    }  
    const profilePhoto = await fileUpload(profilePath);
    const user = await User.findByIdAndUpdate(req.user._id, { profilePhoto }, { new: true }).select("-password -refreshToken");
    if (!user) {
        return res.status(404).json(new apiError(404, "User not found"));
    }
    return res.status(200).json(new apiResponse(200, user, "Profile photo updated successfully"));
})

const updateProfile = asyncHandler(async (req, res) => {
    const { username, email, fullname } = req.body;
    if(!username && !email && !fullname){
        return res.status(401).json(new apiError(401, "No data provided for update"));
    }

    const user = await User.findById(req.user._id);
    if(!user){
        return res.status(404).json(new apiError(404, "User not found"));
    }

    if(username && username !== user.username){
        const existingUser = await User.findOne({ username });
        if(existingUser){
            return res.status(409).json(new apiError(409, "Username already exists"));
        }
        user.username = username;
    }
    if(email && email !== user.email){
        const existingUser = await User.findOne({ email });
        if(existingUser){
            return res.status(409).json(new apiError(409, "Email already exists"));
        }
        user.email = email;
    }
    if(fullname && fullname !== user.fullname){
        user.fullname = fullname;
    }

    await user.save();
    const safeUser = await User.findById(user._id).select("-password -refreshToken");
    return res.status(200).json(new apiResponse(200, safeUser, "Profile updated successfully"));
})

const deleteProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if(!user){
        return res.status(404).json(new apiError(404, "User not found"));
    }

    await User.findByIdAndDelete(req.user._id);
    return res.status(200).json(new apiResponse(200, null, "Profile deleted successfully"));
})

const searchUser = asyncHandler(async (req, res) => {
    const { query } = req.query;
    if(!query){
        return res.status(401).json(new apiError(401, "Search query is missing"));
    }
    const regex = new RegExp(escapeRegex(query), "i"); 
    const users = await User.find({
        $or: [
            { username: { $regex: regex, $options: "i" } },
            { email: { $regex: regex, $options: "i" } },
            { fullname: { $regex: regex, $options: "i" } }
        ]
    }).select("-password -refreshToken");
    if(users.length === 0){
        return res.status(404).json(new apiError(404, "No users found"));
    }
    return res.status(200).json(new apiResponse(200, users, "Users found successfully"));
})

const getuserLogs = asyncHandler(async (req, res) => {
    const problem_id = req.params.problem_id;
    if(!problem_id){
        return res.status(401).json(new apiError(401, "Problem ID is missing"));
    }
    const logs = await Code.find({ writer: req.user._id, problem_id: problem_id }) 
    .select("state failed_cases code fexec_time_wall memory createdAt") 
    .sort({ createdAt: -1 }) 
    .lean(); 
    return res.status(200).json(new apiResponse(200, logs, "Logs fetched successfully")); 
})

const codeprofile = asyncHandler(async (req, res) => { 
    const history = await Code.find({ writer: req.user._id }) 
    .select("problem_id code state createdAt") 
    .populate("problem_id", "title difficulty") 
    .sort({ createdAt: -1 }) 
    .lean(); 
    return res.status(200).json(new apiResponse(200, history, "Coding history fetched successfully")); 
});

const getotheruser = asyncHandler(async (req, res) => { 
    const user = await User.findById(req.params.id).select("-password -refreshToken"); 
    if (!user) throw new apiError(404, "User not found"); 

    const history = await Code.find({ writer: user._id }) 
    .select("problem_id state createdAt") 
    .populate("problem_id", "title difficulty") 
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
}
