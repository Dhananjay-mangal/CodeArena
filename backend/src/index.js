import "dotenv/config";
import { app } from "./app.js";
import connectDB from "./db/connectDB.js";
import { cons } from "./utils/containerpools.js";
import { ensureImages } from "./utils/ensureImages.js";

const PORT = process.env.PORT || 5000;

await connectDB();

if (process.env.ENABLE_RUNNER !== "false") {
    await ensureImages();
    for (const pool of Object.values(cons)) {
        await pool.init();
        console.log(`Container pool ready: ${pool.language}`);
    }
}

const shutdown = async () => {
    for (const pool of Object.values(cons)) await pool.cleanup();
    process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});