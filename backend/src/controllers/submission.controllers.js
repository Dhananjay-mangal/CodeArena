import { execFile } from "child_process";
import { apiError } from "../utils/apiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiResponse } from "../utils/apiResponse.js";
import { cons } from "../utils/containerpools.js";
import mongoose from "mongoose";
import path from "path";
import axios from "axios";
import { Problem } from "../models/problem.models.js";
import { Code } from "../models/code.models.js";
import fs from "fs/promises";
import { promisify } from "util";

const SANDBOX_ROOT = process.env.SANDBOX_ROOT || "F:/CodeArena/backend/sandbox";
const CONTAINER_ROOT = "/usr/src/sandbox";
const execFileAsync = promisify(execFile);

const EXTENSIONS = { c: "c", cpp: "cpp", java: "java", python: "py", javascript: "js" };

const dockerExec = (container, command, timeoutMs) =>
    execFileAsync("docker", ["exec", container, "sh", "-c", command], {
        timeout: timeoutMs,
        maxBuffer: 10 * 1024 * 1024,
    });

const javaClassName = (code) => {
    const match = code.match(/public\s+class\s+([A-Za-z_][A-Za-z0-9_]*)/);
    return match ? match[1] : "Main";
};

const buildCommands = (language, dir, fileName) => {
    const file = `${dir}/${fileName}`;
    const exe = `${dir}/program`;
    switch (language) {
        case "c": return { compile: `gcc ${file} -O2 -o ${exe}`, run: exe };
        case "cpp": return {
            compile: `g++ ${file} -O2 -std=c++17 -o ${exe}`,
            run: exe
        };
        case "java": return {
            compile: `javac ${file}`,
            run: `java -cp ${dir} ${fileName.replace(".java", "")}`
        };
        case "python": return { compile: null, run: `python3 ${file}` };
        case "javascript": return { compile: null, run: `node ${file}` };
    }
};

const downloadFile = async (url, dest) => {
    const resp = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 15000
    });
    await fs.writeFile(dest, resp.data);
};

const parseTimeOutput = (text) => {
    const mem = text.match(/Maximum resident set size \(kbytes\): (\d+)/);
    const user = text.match(/User time \(seconds\): ([\d.]+)/);
    const sys = text.match(/System time \(seconds\): ([\d.]+)/);
    return {
        memoryMb: mem ? Number(mem[1]) / 1024 : 0,
        cpuMs: user && sys ? Math.round((Number(user[1]) + Number(sys[1])) * 1000) : 0,
    };
};

const splitLines = (text) => {
    const normalized = text.replace(/\r/g, "").trimEnd();
    return normalized === "" ? [] : normalized.split("\n");
};

const compareOutputs = (inputText, expectedText, outputText, inputLines, outputLines) => {
    const inputs = splitLines(inputText).slice(1); // line 1 is the case count
    const expected = splitLines(expectedText);
    const got = splitLines(outputText);
    const total = Math.ceil(expected.length / outputLines);
    const results = [];

    for (let i = 0; i < total; i++) {
        const exp = expected.slice(i * outputLines, (i + 1) * outputLines);
        const out = i === total - 1
            ? got.slice(i * outputLines)
            : got.slice(i * outputLines, (i + 1) * outputLines);

        const same = exp.length === out.length && exp.every((line, k) =>
            line.trim() === out[k].trim());
        results.push(
            same
                ? { case: i + 1, passed: true }
                : {
                    case: i + 1,
                    passed: false,
                    input: inputs.slice(i * inputLines, (i + 1) * inputLines),
                    expected: exp,
                    got: out,
                }
        );
    }
    return results;
};

const run_code = asyncHandler(async (req, res) => {
    const { language, code, problem_id } = req.body;

    if (!language || typeof code !== "string" || !code.trim() || !problem_id) {
        throw new apiError(400, "language, code and problem_id are required");
    }

    if (!EXTENSIONS[language]) {
        throw new apiError(400, "Invalid language");
    }

    if (!mongoose.isValidObjectId(problem_id)) {
        throw new apiError(400, "Invalid problem id");
    }

    const problem = await Problem.findOne({ _id: problem_id, State: "Accepted" });
    if (!problem) {
        throw new apiError(404, "Problem not found or not accepted");
    }

    if (
        !Number.isFinite(problem.time_limit) || problem.time_limit <= 0 ||
        !Number.isFinite(problem.memory_limit) || problem.memory_limit <= 0 ||
        !Number.isFinite(problem.input_lines) || problem.input_lines <= 0 ||
        !Number.isFinite(problem.output_lines) || problem.output_lines <= 0
    ) {
        throw new apiError(500, "Problem configuration is invalid");
    }

    const pool = cons[language];
    if (!pool.pool.length) {
        throw new apiError(503, "Code runner is not available");
    }

    const submission = await Code.create({
        code,
        problemId: problem_id,
        writer: req.user._id,
        language
    });
    await Problem.findByIdAndUpdate(problem_id, { $inc: { submissions: 1 } });

    const container = await pool.acquire();
    const hostDir = path.join(SANDBOX_ROOT, container, String(submission._id));
    const dir = `${CONTAINER_ROOT}/${submission._id}`;

    const finish = async (verdict, extra = {}) => {
        submission.state = verdict;
        await submission.save();
        return res.status(200).json(new apiResponse(200, { verdict, submission_id: submission._id, ...extra }, verdict));
    };

    const stats = () => ({
        time_ms: submission.fexec_time_wall,
        memory_mb: Number((submission.memory || 0).toFixed(1)),
    });

    const readTimeStats = async () => {
        try {
            const timeText = await fs.readFile(path.join(hostDir, "time.txt"), "utf8");
            const { memoryMb, cpuMs } = parseTimeOutput(timeText);
            submission.fexec_time_cpu = cpuMs;
            submission.memory = memoryMb;
            return { memoryMb, cpuMs };
        } catch {
            return { memoryMb: 0, cpuMs: 0 };
        }
    };

    try {
        await fs.mkdir(hostDir, { recursive: true });

        const fileName = language === "java" ? `${javaClassName(code)}.java` : `main.${EXTENSIONS[language]}`;

        await fs.writeFile(path.join(hostDir, fileName), code);
        await downloadFile(problem.testcases, path.join(hostDir, "input.txt"));
        await downloadFile(problem.expected, path.join(hostDir, "expected.txt"));

        const cmd = buildCommands(language, dir, fileName);
        if (cmd.compile) {
            try {
                await dockerExec(container, cmd.compile, 20000);
            } catch (error) {
                submission.stderr = String(error.stderr || error.message).slice(0, 4000);
                return await finish("Compilation Error", { message: submission.stderr });
            }
        }

        const limit = problem.time_limit;
        const runCmd = `ulimit -f 65536; /usr/bin/time -v -o ${dir}/time.txt timeout --foreground -k 2s ${limit}s ${cmd.run} < ${dir}/input.txt > ${dir}/output.txt`;

        const started = process.hrtime.bigint();

        try {
            await dockerExec(container, runCmd, (limit + 10) * 1000);
        } catch (error) {
            submission.fexec_time_wall = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
            const { memoryMb } = await readTimeStats();

            if (memoryMb > problem.memory_limit) {
                return await finish("Memory Limit Exceeded", stats());
            }

            if (error.code === 124 || error.code === 137 || error.killed) {
                return await finish("Time Limit Exceeded", stats());
            }

            submission.stderr = String(error.stderr || error.message || "").slice(0, 4000);
            return await finish("Runtime/Compilation error", { ...stats(), message: submission.stderr });
        }

        submission.fexec_time_wall = Math.round(Number(process.hrtime.bigint() - started) / 1e6);
        const { memoryMb } = await readTimeStats();

        if (memoryMb > problem.memory_limit) {
            return await finish("Memory Limit Exceeded", stats());
        }

        const [input, expected, output] = await Promise.all(
            ["input.txt", "expected.txt", "output.txt"].map((f) => fs.readFile(path.join(hostDir, f), "utf8"))
        );

        const results = compareOutputs(input, expected, output, problem.input_lines, problem.output_lines);

        const failed = results.filter((r) => !r.passed);
        if (failed.length === 0) {
            submission.failed_cases = [];
            await Problem.findByIdAndUpdate(problem_id, { $inc: { accepted: 1 } });
            return await finish("Accepted", { ...stats(), total_cases: results.length });
        }

        submission.failed_cases = failed.slice(0, 5);
        return await finish("Wrong Answer", {
            ...stats(),
            total_cases: results.length,
            passed_cases: results.length - failed.length,
            failed_cases: submission.failed_cases,
        });

    } catch (error) {
        submission.state = "System Error";
        await submission.save().catch(() => {});
        throw error;
    } finally {
        await dockerExec(container, "rm -rf /tmp/*", 5000).catch(() => {});
        await fs.rm(hostDir, { recursive: true, force: true }).catch(() => {});
        pool.release(container);
    }
});


const getsubmission = asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid submission id");
    }

    const sub = await Code.findById(id).populate("problemId", "title difficulty");
    if (!sub) {
        throw new apiError(404, "Submission not found");
    }

    if (String(sub.writer) !== String(req.user._id) && req.user.role !== "admin") {
        throw new apiError(403, "Not your submission");
    }

    return res.status(200).json(new apiResponse(200, sub, "Submission fetched successfully"));
});

export { run_code, getsubmission };