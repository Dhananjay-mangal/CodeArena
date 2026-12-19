import "dotenv/config"; 
import { app } from "./app.js";
import connectDB from "./db/connectDB.js"; 

const PORT = process.env.PORT || 5000;

await connectDB();

app.listen(PORT, "0.0.0.0", () => { 
    console.log(`Server is running on port ${PORT}`); 
});