import { apiResponse } from "../utils/apiResponse.js"; 
import { asyncHandler } from "../utils/asyncHandler.js"; 

const systemcheck = asyncHandler(async (_req, res) => { 
return res.status(200).json(new apiResponse(200, "System working fine")); 
}); 

export { systemcheck };