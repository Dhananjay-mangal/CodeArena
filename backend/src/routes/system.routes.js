import { Router } from "express"; 
import { systemcheck } from "../controllers/system.controller.js"; 

const systemRouter = Router(); 

systemRouter.route("/system-check").get(systemcheck); 

export { systemRouter };