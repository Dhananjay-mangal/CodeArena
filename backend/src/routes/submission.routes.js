import { run_code, getsubmission } from "../controllers/submission.controllers.js";
import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const submissionRouter = Router();

submissionRouter.route("/run-code").post(verifyJWT, run_code); 
submissionRouter.route("/get-sub/:id").get(verifyJWT, getsubmission); 

export { submissionRouter };