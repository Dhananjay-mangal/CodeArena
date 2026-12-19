import { Router } from "express"; 
import { systemcheck } from "../controllers/system.controller.js"; 

const systemRoute = Router(); 

systemRoute.route("/system-check").get(systemcheck); 

export { systemRoute };