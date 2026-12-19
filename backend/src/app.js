import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import {userRoute} from "./routes/user.routes.js"
import {systemRoute} from "./routes/system.routes.js"
import path from "path"

const app = express()

const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173"
];

app.set("trust proxy", 1);
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "15kb" }));
app.use(express.urlencoded({ extended: true, limit: "15kb" }));
app.use(cookieParser());
app.use("/static", express.static(path.join(process.cwd(), "public"), {
    index: false,
    dotfiles: "ignore"
}));

app.use("/api", systemRoute); 
app.use("/api", userRoute); 

export {app}
