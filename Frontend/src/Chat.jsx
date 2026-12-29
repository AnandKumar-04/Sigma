import "./Chat.css";
import React, { useContext, useState, useEffect } from "react";
import { MyContext } from "./MyContext";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

function Chat() {
    const {newChat, prevChats, reply} = useContext(MyContext);
    const [latestReply, setLatestReply] = useState(null);

    useEffect(() => {
        if(reply === null) {
            setLatestReply(null); //prevchat load
            return;
        }

        if(!prevChats?.length) return;

        setLatestReply(null);
        const content = reply.split(" "); //individual words

        let idx = 0;
        const interval = setInterval(() => {
            setLatestReply(content.slice(0, idx+1).join(" "));

            idx++;
            if(idx >= content.length) clearInterval(interval);
        }, 40);

        return () => clearInterval(interval);

    }, [prevChats, reply])

    const renderMessage = (chat, idx, content = chat.content) => (
        <div className={chat.role === "user" ? "userDiv" : "gptDiv"} key={chat._id || `${idx}-${chat.role}`}>
            {chat.role === "user" ? (
                <p className="userMessage">{chat.content}</p>
            ) : (
                <>
                    {content && <ReactMarkdown rehypePlugins={[rehypeHighlight]}>{content}</ReactMarkdown>}
                    {chat.imageUrl && (
                        <a href={chat.imageUrl} target="_blank" rel="noreferrer" className="generatedImageLink">
                            <img src={chat.imageUrl} alt={chat.content || "Generated image"} className="generatedImage" />
                            <span>Open image</span>
                        </a>
                    )}
                </>
            )}
        </div>
    );

    const chats = prevChats || [];
    const previousChats = chats.slice(0, -1);
    const lastChat = chats[chats.length - 1];

    return (
        <>
            {newChat && <h1>Start a New Chat!</h1>}
            <div className="chats">
                {previousChats.map((chat, idx) => renderMessage(chat, idx))}
                {lastChat && renderMessage(
                    lastChat,
                    chats.length - 1,
                    lastChat.role === "assistant" && !lastChat.imageUrl && latestReply !== null
                        ? latestReply
                        : lastChat.content
                )}
            </div>
        </>
    );
}

export default Chat;
