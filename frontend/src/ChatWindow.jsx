import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import { useContext, useState, useEffect } from "react";
import { ScaleLoader } from "react-spinners";
import { useSpeechRecognition } from "./hooks/useSpeechRecognition.js";
import { API_BASE_URL } from "./utils/apiConfig.js";

function ChatWindow() {
    const {
        prompt, setPrompt, reply, setReply, currThreadId,
        setPrevChats, setNewChat, user, token, logout,
        theme, toggleTheme, voiceReplyEnabled, setVoiceReplyEnabled
    } = useContext(MyContext);

    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const { listening, startListening, browserSupportsSpeechRecognition } = useSpeechRecognition({
        onResult: (transcript) => setPrompt(prev => (prev ? prev + " " + transcript : transcript))
    });

    const getReply = async () => {
        if (!prompt?.trim()) return;

        setLoading(true);
        setNewChat(false);

        const options = {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId
            })
        };

        try {
            const response = await fetch(`${API_BASE_URL}/api/chat`, options);
            const res = await response.json();

            if (response.status === 401) {
                logout();
                return;
            }

            setReply(res.reply);
        } catch(err) {
            console.log(err);
        }
        setLoading(false);
    }

    //Append new chat to prevChats
    useEffect(() => {
        if(prompt && reply) {
            setPrevChats(prevChats => (
                [...prevChats, {
                    role: "user",
                    content: prompt
                },{
                    role: "assistant",
                    content: reply
                }]
            ));
        }

        setPrompt("");
    }, [reply]);


    const handleProfileClick = () => {
        setIsOpen(!isOpen);
    }

    const handleMicClick = () => {
        if (!browserSupportsSpeechRecognition) {
            alert("Voice input isn't supported in this browser. Try Chrome or Edge.");
            return;
        }
        startListening();
    }

    return (
        <div className="chatWindow">
            <div className="navbar">
                <span>ChatGPT Clone <i className="fa-solid fa-chevron-down"></i></span>
                <div className="userIconDiv" onClick={handleProfileClick}>
                    <span className="userIcon">
                        {user?.avatar ? (
                            <img src={user.avatar} alt="profile" />
                        ) : (
                            <i className="fa-solid fa-user"></i>
                        )}
                    </span>
                </div>
            </div>
            {
                isOpen &&
                <div className="dropDown">
                    <div className="dropDownItem" onClick={toggleTheme}>
                        <span><i className={`fa-solid ${theme === "dark" ? "fa-moon" : "fa-sun"}`}></i> {theme === "dark" ? "Dark" : "Light"} mode</span>
                        <span className={`toggleSwitch ${theme === "dark" ? "on" : ""}`}><span className="knob"></span></span>
                    </div>
                    <div className="dropDownItem" onClick={() => setVoiceReplyEnabled(v => !v)}>
                        <span><i className="fa-solid fa-volume-high"></i> Voice replies</span>
                        <span className={`toggleSwitch ${voiceReplyEnabled ? "on" : ""}`}><span className="knob"></span></span>
                    </div>
                    <div className="dropDownItem" onClick={() => alert("Upgrade plans coming soon!")}>
                        <span><i className="fa-solid fa-cloud-arrow-up"></i> Upgrade plan</span>
                    </div>
                    <div className="dropDownItem" onClick={logout}>
                        <span><i className="fa-solid fa-arrow-right-from-bracket"></i> Log out</span>
                    </div>
                </div>
            }
            <Chat></Chat>

            <ScaleLoader color="#fff" loading={loading}>
            </ScaleLoader>
            
            <div className="chatInput">
                <div className="inputBox">
                    <input placeholder="Ask anything"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter'? getReply() : ''}
                    >
                           
                    </input>
                    <div id="mic" className={listening ? "listening" : ""} onClick={handleMicClick}>
                        <i className="fa-solid fa-microphone"></i>
                    </div>
                    <div id="submit" onClick={getReply}><i className="fa-solid fa-paper-plane"></i></div>
                </div>
                <p className="info">
                    ChatGPT Clone can make mistakes. Check important info. See Cookie Preferences.
                </p>
            </div>
        </div>
    )
}

export default ChatWindow;
