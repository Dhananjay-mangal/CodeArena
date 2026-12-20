import {
    getallproblems, getproblem,
    submit_problem, getsolution,
    prob_sort, searchProblem, get_history_prob
} from "../controllers/problem.controllers.js";
import { Router } from "express";
import { upload } from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { verifyPS } from "../middlewares/ps.middlewares.js";

const problemRouter = Router();

problemRouter.route("/get-all-problems").get(getallproblems);
problemRouter.route("/get-problem/:id").get(getproblem);
problemRouter.route("/sort-problem").post(prob_sort);
problemRouter.route("/search-problem").post(searchProblem);
problemRouter.route("/get-solution/:id").get(getsolution);
problemRouter.route("/get-history").post(verifyJWT, get_history_prob);

problemRouter.route("/submit-problem").post(
    verifyJWT,
    verifyPS,
    upload.fields([{ name: "testcases", maxCount: 1 }, {
        name: "expected",
        maxCount: 1
    }]),
    submit_problem
);


export { problemRouter };