import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { fileURLToPath } from "node:url";
import chatRoutes from "./routes/chat.js";

dotenv.config({ path: fileURLToPath(new URL("./.env", import.meta.url)) });

const app = express();
const PORT = Number(process.env.PORT || 8080);
let databaseMode = "memory";

app.use(express.json());
app.use(cors());
app.use("/generated", express.static(fileURLToPath(new URL("./public/generated/", import.meta.url))));

app.get("/api/health", (_req, res) => {
    res.json({
        ok: true,
        database: databaseMode,
        openaiConfigured: Boolean(process.env.OPENAI_API_KEY)
    });
});

app.use("/api", chatRoutes);

const startServer = async () => {
    if (process.env.MONGODB_URI) {
        try {
            await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5_000 });
            databaseMode = "mongodb";
            console.log("MongoDB connected");
        } catch(err) {
            console.error("MongoDB connection failed; using temporary in-memory chat history.");
            console.error(err.message);
        }
    } else {
        console.log("MONGODB_URI is not set; using temporary in-memory chat history.");
    }

    app.listen(PORT, () => {
        console.log(`Backend listening on http://127.0.0.1:${PORT}`);
    });
};

startServer();

