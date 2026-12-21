import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
})

console.log("Cloudinary config:", {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY ? "Present" : "Missing",
    api_secret: process.env.CLOUDINARY_API_SECRET ? "Present" : "Missing"
});

const fileUpload = async (localFilePath) => {
    if (!localFilePath) throw new Error("File path is required");

    try {
        const result = await cloudinary.uploader.upload(
            path.resolve(localFilePath),
            {
                "resource_type": "auto"
            });
        return result.secure_url;
    } catch (error) {
        console.log("Cloudinary full error:", error);
        console.log("Cloudinary response:", error.response);
        throw new Error("File upload failed: " + error.message);
    } finally {
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
    }
}

export { fileUpload }