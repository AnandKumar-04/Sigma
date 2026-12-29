import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState } from "react";
import {ScaleLoader} from "react-spinners";

function ChatWindow() {
    const {prompt, setPrompt, reply, setReply, currThreadId, setPrevChats, setNewChat} = useContext(MyContext);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const getReply = async () => {
        if (loading || !prompt.trim()) return;

        const message = prompt.trim();
        setLoading(true);
        setNewChat(false);
        setReply(null);

        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message,
                threadId: currThreadId
            })
        };

        try {
            const response = await fetch("/api/chat", options);
            const body = await response.text();
            let res = {};
            try {
                res = body ? JSON.parse(body) : {};
            } catch {
                // The proxy may return an empty or non-JSON error when the backend is offline.
            }

            if (!response.ok) {
                throw new Error(res.error || `Backend returned HTTP ${response.status}. Run npm run dev from the project root and check Backend/.env.`);
            }
            if (typeof res.reply !== "string") {
                throw new Error("Backend returned no chat reply. Check the backend terminal.");
            }
            if (res.type === "image" && typeof res.imageUrl !== "string") {
                throw new Error("The backend generated an image but did not return its URL.");
            }
            setPrevChats((previous) => [
                ...previous,
                { role: "user", content: message },
                {
                    role: "assistant",
                    content: res.reply,
                    type: res.type || "text",
                    imageUrl: res.imageUrl
                }
            ]);
            setReply(res.reply);
            setPrompt("");
        } catch(err) {
            console.error(err);
            const message = err instanceof TypeError
                ? "Could not reach the backend. Run npm run dev from the project root and check Backend/.env."
                : err.message;
            const errorReply = `Backend error: ${message}`;
            setPrevChats((previous) => [
                ...previous,
                { role: "user", content: prompt.trim() },
                { role: "assistant", content: errorReply, type: "text" }
            ]);
            setReply(errorReply);
            setPrompt("");
        } finally {
            setLoading(false);
        }
    }


    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>SigmaGPT <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon"><i className="fa-solid fa-user"></i></span>
                </div>
            </div>
            {
                isOpen && 
                <div className="dropDown">
                    <div className="dropDownItem"><i className="fa-solid fa-gear"></i> Settings</div>
                    <div className="dropDownItem"><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</div>
                    <div className="dropDownItem"><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</div>
                </div>
            }
            <Chat></Chat>

            <ScaleLoader color="#fff" loading={loading}>
            </ScaleLoader>
            
            <div className="chatInput">
                <div className="inputBox">
                    <input placeholder="Ask a question or describe an image"
                        value={prompt}
                        disabled={loading}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") getReply();
                        }}
                    />
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    SigmaGPT can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    )
}

export default ChatWindow;
