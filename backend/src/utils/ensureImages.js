import { execFile } from "child_process";
import { promisify } from "util";
import { execFileSync } from "child_process";

const execFileAsync = promisify(execFile);

const images = [
    { name: "cp-gcc:latest", file: "public/images/Dockerfile.cpp" },
    { name: "cp-java:17", file: "public/images/Dockerfile.java" },
    { name: "cp-python:3.11", file: "public/images/Dockerfile.python" },
    { name: "cp-node:22", file: "public/images/Dockerfile.js" }
];

export const ensureImages = async () => {
    for (const image of images) {
        try {
            await execFileAsync("docker", ["image", "inspect", image.name]);
            console.log(`${image.name} already exists`);
        } catch {
            console.log(`Building ${image.name}`);

            execFileSync("docker", [
                "build",
                "-t", image.name,
                "-f", image.file,
                "public/images"
            ], { stdio: "inherit" });
        }
    }
};