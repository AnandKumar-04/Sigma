const getAssistantResponse = async (messages) => {
    if (!process.env.OPENAI_API_KEY) {
        throw new Error("OPENAI_API_KEY is missing. Add it to Backend/.env.");
    }

    const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: process.env.OPENAI_CHAT_MODEL || "gpt-6-luna",
            instructions: "Answer questions with text. When the user asks you to create or generate an image, use the image_generation tool. Do not use the tool for explanations, descriptions, or code.",
            input: messages,
            tools: [{
                type: "image_generation",
                model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-flare"
            }]
        })
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error?.message || `OpenAI request failed (${response.status}).`);
    }

    const output = Array.isArray(data.output) ? data.output : [];
    const imageCall = output.find((item) => item.type === "image_generation_call" && item.result);
    const reply = output
        .filter((item) => item.type === "message")
        .flatMap((item) => item.content || [])
        .map((item) => item.text || item.refusal || "")
        .filter(Boolean)
        .join("\n\n");

    if (imageCall) {
        return {
            type: "image",
            content: reply || "Generated image.",
            imageBuffer: Buffer.from(imageCall.result, "base64")
        };
    }

    if (reply) {
        return { type: "text", content: reply };
    }

    throw new Error("OpenAI returned no text or image.");
};

export default getAssistantResponse;
