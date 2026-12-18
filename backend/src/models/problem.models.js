import mongoose from "mongoose";

const problemSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
        },
        problem: {
            type: String,
            required: true,
        },
        submitter: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        difficulty: {
            type: String,
            enum: ["Easy", "Medium", "Hard"],
            default: "Easy"
        },
        testcases: {
            type: String,
            required: true
        },
        expected: {
            type: String,
            required: true
        },
        accepted: {
            type: Number,
            default: 0
        },
        submissions: {
            type: Number,
            default: 0
        },
        State: {
            type: String,
            enum: ["Pending", "Accepted", "Rejected"],
            default: "Pending",
            index: true,
        },
        input_lines: {
            type: Number,
            required: true
        },
        output_lines: {
            type: Number,
            required: true
        },
        time_limit: {
            type: Number,
            required: true,
            default: 1
        },
        memory_limit: {
            type: Number,
            required: true
        }
    },
    { timestamps: true }
)

export const Problem = mongoose.model("Problem", problemSchema);