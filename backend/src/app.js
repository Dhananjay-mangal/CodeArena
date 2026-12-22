import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { userRouter } from "./routes/user.routes.js";
import { systemRouter } from "./routes/system.routes.js";
import { problemRouter } from "./routes/problem.routes.js";
import { adminRouter } from "./routes/admin.routes.js";
import { submissionRouter } from "./routes/submission.routes.js";
import { apiError } from "./utils/apiError.js";

const app = express();

const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173"
].filter(Boolean);

app.set("trust proxy", 1);
app.use(cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

app.use("/api", systemRouter);
app.use("/api", userRouter);
app.use("/api", problemRouter);
app.use("/api", adminRouter);
app.use("/api", submissionRouter);

app.use((err, _req, res, _next) => {
    if (err instanceof apiError) {
        return res.status(err.statusCode).json({
            success: false,
            statusCode: err.statusCode,
            message: err.message,
            errors: err.errors || []
        });
    }

    if (err?.name === "MulterError") {
        return res.status(400).json({
            success: false,
            statusCode: 400,
            message: err.message || "File upload error",
            errors: []
        });
    }

    if (err?.name === "CastError") {
        return res.status(400).json({
            success: false,
            statusCode: 400,
            message: "Invalid identifier format",
            errors: []
        });
    }

    if (err?.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            statusCode: 400,
            message: err.message,
            errors: Object.values(err.errors || {}).map((e) => e.message)
        });
    }

    const statusCode = err?.statusCode || err?.status || 500;
    const message = statusCode < 500 ? err.message : "Internal server error";
    if (statusCode >= 500) {
        console.error("Unhandled error:", err);
    }

    return res.status(statusCode).json({
        success: false,
        statusCode,
        message,
        errors: []
    });
});

export { app };
