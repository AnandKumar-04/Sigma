import express from "express";
import getAssistantResponse from "../utils/openai.js";
import { saveGeneratedImage } from "../utils/imageStorage.js";
import { deleteThread, getThread, getThreads, saveThread } from "../utils/threadStore.js";

const router = express.Router();

//Get all threads
router.get("/thread", async(req, res) => {
    try {
        const threads = await getThreads();
        //descending order of updatedAt...most recent data on top
        res.json(threads);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch threads"});
    }
});

router.get("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;

    try {
        const thread = await getThread(threadId);

        if(!thread) {
            return res.status(404).json({error: "Thread not found"});
        }

        res.json(thread.messages);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch chat"});
    }
});

router.delete("/thread/:threadId", async (req, res) => {
    const {threadId} = req.params;

    try {
        const deletedThread = await deleteThread(threadId);

        if(!deletedThread) {
            return res.status(404).json({error: "Thread not found"});
        }

        res.status(200).json({success : "Thread deleted successfully"});

    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to delete thread"});
    }
});

router.post("/chat", async(req, res) => {
    const {threadId, message} = req.body;

    if(typeof threadId !== "string" || typeof message !== "string" || !threadId.trim() || !message.trim()) {
        return res.status(400).json({error: "threadId and message are required"});
    }

    try {
        let thread = await getThread(threadId);
        const messageContent = message.trim();

        if(!thread) {
            thread = {
                threadId,
                title: messageContent,
                messages: [],
                createdAt: new Date(),
                updatedAt: new Date()
            };
        }
        thread.messages.push({ role: "user", content: messageContent, type: "text" });

        let assistantMessage;
        try {
            const conversation = thread.messages.map((chatMessage) => ({
                role: chatMessage.role,
                content: chatMessage.content
            }));
            const assistantResponse = await getAssistantResponse(conversation);
            assistantMessage = {
                role: "assistant",
                type: assistantResponse.type,
                content: assistantResponse.content
            };

            if (assistantResponse.type === "image") {
                assistantMessage.imageUrl = await saveGeneratedImage(assistantResponse.imageBuffer);
            }
        } catch(err) {
            console.error("Assistant request failed:", err.message);
            return res.status(502).json({error: err.message});
        }

        thread.messages.push(assistantMessage);
        thread.updatedAt = new Date();

        await saveThread(thread);
        res.json({
            reply: assistantMessage.content,
            type: assistantMessage.type,
            imageUrl: assistantMessage.imageUrl
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "something went wrong"});
    }
});




export default router;
