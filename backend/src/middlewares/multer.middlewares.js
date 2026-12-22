import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { apiError } from "../utils/apiError.js";

const UPLOAD_DIR = "./public/problems";
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
    destination: function (_req, _file, cb) {
        cb(null, UPLOAD_DIR);
    },
    filename: function (_req, file, cb) {
        const safe = path.basename(file.originalname).replace(/[^a-z0-9._-]/gi, "_");
        cb(null, `${Date.now()}_${crypto.randomUUID()}_${safe}`);
    },
});

const fileFilter = (_req, file, cb) => {
    if (file.fieldname === "profilePhoto") {
        if (["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
            return cb(null, true);
        }
        return cb(new apiError(400, "Only JPEG, PNG, WEBP, or GIF images are allowed"));
    }

    if (["testcases", "expected"].includes(file.fieldname)) {
        const ext = path.extname(file.originalname).toLowerCase();
        if (file.mimetype.startsWith("text/") || ext === ".txt") {
            return cb(null, true);
        }
        return cb(new apiError(400, "Only .txt or plain text files are allowed for testcases"));
    }

    return cb(new apiError(400, `Unexpected upload field: ${file.fieldname}`));
};

export const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});
