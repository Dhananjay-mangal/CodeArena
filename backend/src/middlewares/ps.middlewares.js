import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';

const verifyPS = asyncHandler(async (req, res, next) => {
    if (req.user?.role !== "setter" && req.user?.role !== "admin") {
        throw new apiError(403, "Only problem setters can do this");
    }
    next();
})

export {verifyPS}