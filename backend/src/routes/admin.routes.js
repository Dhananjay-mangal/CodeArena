import {
    getdashboard,
    accept_reject,
    getallusers,
    remove_acc,
    change_role
} from "../controllers/admin.controllers.js";
import { Router } from "express";
import { upload } from "../middlewares/multer.middlewares.js"
import { verifyJWT } from "../middlewares/auth.middlewares.js";
import { verifyAdmin } from "../middlewares/admin.middlewares.js"; 

const adminRouter = Router();

adminRouter.route("/get-dashboard").get(verifyJWT, verifyAdmin, getdashboard); 
adminRouter.route("/accept-reject").post(verifyJWT, verifyAdmin, accept_reject); 
adminRouter.route("/get-all-users").get(verifyJWT, getallusers); 
adminRouter.route("/remove-acc/:id").delete(verifyJWT, verifyAdmin, remove_acc); 
adminRouter.route("/change-role").post(verifyJWT, verifyAdmin, change_role); 


export { adminRouter };