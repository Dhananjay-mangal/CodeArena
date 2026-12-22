import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const fileUpload = async (localFilePath) => {
    if (!localFilePath) throw new Error("File path is required");

    try {
        const result = await cloudinary.uploader.upload(
            path.resolve(localFilePath),
            {
                resource_type: "auto"
            }
        );
        return result.secure_url;
    } catch (error) {
        console.error("Cloudinary upload error:", error.message);
        throw new Error("File upload failed: " + error.message);
    } finally {
        if (fs.existsSync(localFilePath)) {
            try {
                fs.unlinkSync(localFilePath);
            } catch {
                // Best-effort temp cleanup
            }
        }
    }
};

const deleteCloudinaryAsset = async (url) => {
    if (!url || typeof url !== "string") return;

    const match = url.match(/\/(image|raw|video)\/upload\/(?:v\d+\/)?(.+)$/);
    if (!match) return;

    const resourceType = match[1];
    const withExt = match[2];
    const publicId = resourceType === "raw"
        ? withExt
        : withExt.replace(/\.[^.]+$/, "");

    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    } catch (error) {
        console.error("Cloudinary cleanup error:", error.message);
    }
};

export { fileUpload, deleteCloudinaryAsset };