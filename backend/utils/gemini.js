import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Get a free API key at https://aistudio.google.com/apikey
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
/**
 * @param {string} message - the latest user message
 * @param {Array<{role: "user"|"assistant", content: string}>} history - prior messages in the thread (optional)
 */
const getGeminiAPIResponse = async (message, history = []) => {
    try {
        // Gemini expects roles "user" and "model", and history must start with a "user" turn
        const formattedHistory = history
            .map(msg => ({
                role: msg.role === "assistant" ? "model" : "user",
                parts: [{ text: msg.content }]
            }));

        const chat = model.startChat({ history: formattedHistory });
        const result = await chat.sendMessage(message);
        return result.response.text();
    } catch (err) {
        console.log(err);
        return "Sorry, I ran into an error generating a response.";
    }
};

export default getGeminiAPIResponse;
