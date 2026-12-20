import { execFileSync } from "child_process";

const images = [
    { name: "cp-gcc:latest", file: "public/images/Dockerfile.cpp" },
    { name: "cp-java:17", file: "public/images/Dockerfile.java" },
    { name: "cp-python:3.11", file: "public/images/Dockerfile.python" },
    { name: "cp-node:22", file: "public/images/Dockerfile.js" }
];

for (const { name, file } of images) {
    console.log(`Building ${name}`);

    execFileSync("docker", [
        "build",
        "-t", name,
        "-f", file,
        "public/images"
    ], {
        stdio: "inherit"
    });
}

console.log("All Docker images built successfully!");