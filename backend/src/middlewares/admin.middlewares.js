import { asyncHandler } from '../utils/asyncHandler.js';
import { apiError } from '../utils/apiError.js';

const verifyAdmin = asyncHandler(async (req,res,next)=>{
    if(req.user?.role !== "admin"){
        throw new apiError(403, "Admin access Only!")
    }next();
})

export { verifyAdmin };
