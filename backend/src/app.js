import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
import {userRouter} from "./routes/user.routes.js"
import {systemRouter} from "./routes/system.routes.js"
import { problemRouter } from "./routes/problem.routes.js"
import { adminRouter } from "./routes/admin.routes.js"
import { submissionRouter } from "./routes/submission.routes.js"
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

app.use("/api", systemRouter); 
app.use("/api", userRouter); 
app.use("/api", problemRouter);
app.use("/api", adminRouter);
app.use("/api", submissionRouter);

export {app}
