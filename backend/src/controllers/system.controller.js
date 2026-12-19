import { apiResponse } from "../utils/apiResponse.js"; 
import { AsyncHandler } from "../utils/asyncHandler.js"; 

const systemcheck = AsyncHandler(async (_req, res) => { 
return res.status(200).json(new apiResponse(200, "System working fine")); 
}); 

export { systemcheck };