import mongoose from "mongoose";
import Thread from "../models/Thread.js";

const inMemoryThreads = new Map();
const databaseIsConnected = () => mongoose.connection.readyState === 1;

export const getThreads = async () => {
    if (databaseIsConnected()) {
        return Thread.find({}).sort({ updatedAt: -1 }).lean();
    }

    return Array.from(inMemoryThreads.values())
        .map((thread) => structuredClone(thread))
        .sort((left, right) => new Date(right.updatedAt) - new Date(left.updatedAt));
};

export const getThread = async (threadId) => {
    if (databaseIsConnected()) {
        return Thread.findOne({ threadId }).lean();
    }

    const thread = inMemoryThreads.get(threadId);
    return thread ? structuredClone(thread) : null;
};

export const saveThread = async (thread) => {
    if (databaseIsConnected()) {
        return Thread.findOneAndUpdate(
            { threadId: thread.threadId },
            {
                $set: {
                    title: thread.title,
                    messages: thread.messages,
                    createdAt: thread.createdAt,
                    updatedAt: thread.updatedAt
                }
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        ).lean();
    }

    inMemoryThreads.set(thread.threadId, structuredClone(thread));
    return thread;
};

export const deleteThread = async (threadId) => {
    if (databaseIsConnected()) {
        return Thread.findOneAndDelete({ threadId }).lean();
    }

    const thread = inMemoryThreads.get(threadId);
    inMemoryThreads.delete(threadId);
    return thread || null;
};
