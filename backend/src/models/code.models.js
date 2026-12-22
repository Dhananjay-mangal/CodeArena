import mongoose from "mongoose";

const codeSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
        },
        problemId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Problem",
            required: true,
            index: true,
        },
        writer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        language: {
            type: String,
            enum: ["c", "cpp", "java", "python", "javascript"],
        },
        state: {
            type: String,
            enum: [
                "Pending",
                "Accepted",
                "Wrong Answer",
                "Compilation Error",
                "Runtime/Compilation error",
                "Time Limit Exceeded",
                "Memory Limit Exceeded",
                "System Error"
            ],
            default: "Pending",
            index: true,
        },
        fexec_time_wall: {
            type: Number
        },
        fexec_time_cpu: {
            type: Number
        },
        memory: {
            type: Number
        },
        stdout: {
            type: String
        },
        stderr: {
            type: String
        },
        failed_cases: [{
            case: { type: Number },
            passed: { type: Boolean },
            input: [{ type: String }],
            expected: [{ type: String }],
            got: [{ type: String }]
        }],
    },
    { timestamps: true }
)

export const Code = mongoose.model("Code", codeSchema);