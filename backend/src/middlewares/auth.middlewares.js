import jwt from 'jsonwebtoken';
import { User } from '../models/user.models.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';

const verifyJWT = asyncHandler(async (req, res, next) => {
    const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
    if(!token) throw new apiError(401, "Unauthorized request - Token not found");

    let decoded;
    try{
        decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    }catch(error){
        throw new apiError(401, error.name === "TokenExpiredError" ? "Token expired" : "Invalid token"); 
    }

    const user = await User.findById(decoded.id).select("-password -refreshToken");
    if (!user) {
        throw new apiError(401, "User not found");
    }
    req.user = user;
    next();
})

export { verifyJWT };