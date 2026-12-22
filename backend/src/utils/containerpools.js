import { execFile } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execFileAsync = promisify(execFile);

const SANDBOX_ROOT = process.env.SANDBOX_ROOT || "F:/CodeArena/backend/sandbox";
const SIZE = Number(process.env.POOL_SIZE) || 2;

class ContainersPool {
    constructor(language, image, size = SIZE) {
        this.language = language;
        this.image = image;
        this.size = size;

        this.pool = [];
        this.busy = new Set();
        this.waitQueue = [];
    }

    async init() {
        await fs.mkdir(SANDBOX_ROOT, { recursive: true });

        this.pool = [];
        this.busy.clear();

        for (let i = 0; i < this.size; i++) {
            const name = `cp_${this.language}_worker${i}`;
            const workerDir = path.join(SANDBOX_ROOT, name);
            await fs.mkdir(workerDir, { recursive: true });

            // Remove an old container with the same name
            await execFileAsync("docker", ["rm", "-f", name]).catch(() => {});

            // Create a new isolated container with its own sandbox directory
            await execFileAsync("docker", [
                "run",
                "-dit",
                "--name", name,

                "--network", "none",
                "--memory", "512m",
                "--cpus", "1",
                "--pids-limit", "128",
                "--cap-drop", "ALL",
                "--security-opt", "no-new-privileges",
                "--tmpfs", "/tmp:rw,nosuid,nodev,size=64m",

                "-v", `${workerDir}:/usr/src/sandbox`,
                "-w", "/usr/src/sandbox",

                this.image,
                "sleep", "infinity"
            ]);

            this.pool.push(name);

            console.log(`${name} started successfully`);
        }
    }

    async acquire() {
        const free = this.pool.find((c) => !this.busy.has(c));

        if (free) {
            this.busy.add(free);
            return free;
        }

        return new Promise((resolve) => {
            this.waitQueue.push(resolve);
        });
    }

    release(name) {
        const next = this.waitQueue.shift();

        if (next) {
            return next(name);
        }

        this.busy.delete(name);
    }

    async cleanup() {
        for (const name of this.pool) {
            await execFileAsync("docker", ["rm", "-f", name]).catch(() => {});
        }

        this.pool = [];
        this.busy.clear();
        this.waitQueue = [];
    }
}

export const cons = {
    c: new ContainersPool("c", "cp-gcc:latest"),
    cpp: new ContainersPool("cpp", "cp-gcc:latest"),
    java: new ContainersPool("java", "cp-java:17"),
    python: new ContainersPool("python", "cp-python:3.11"),
    javascript: new ContainersPool("javascript", "cp-node:22")
};