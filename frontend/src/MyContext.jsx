import { createContext } from "react";

export const MyContext = createContext({
    // chat state
    prompt: "",
    setPrompt: () => {},
    reply: null,
    setReply: () => {},
    currThreadId: "",
    setCurrThreadId: () => {},
    newChat: true,
    setNewChat: () => {},
    prevChats: [],
    setPrevChats: () => {},
    allThreads: [],
    setAllThreads: () => {},

    // auth state
    user: null,
    setUser: () => {},
    token: null,
    setToken: () => {},
    logout: () => {},

    // theme state
    theme: "dark",
    toggleTheme: () => {},

    // voice / TTS state
    voiceReplyEnabled: false,
    setVoiceReplyEnabled: () => {}
});
