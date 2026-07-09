import { useState, useRef, useCallback } from "react";

// Uses the browser's built-in SpeechRecognition API (free, no external service).
// Supported in Chrome, Edge, and Safari. Not supported in Firefox.
export function useSpeechRecognition({ onResult } = {}) {
    const [listening, setListening] = useState(false);
    const recognitionRef = useRef(null);

    const browserSupportsSpeechRecognition =
        typeof window !== "undefined" &&
        (window.SpeechRecognition || window.webkitSpeechRecognition);

    const startListening = useCallback(() => {
        if (!browserSupportsSpeechRecognition) {
            alert("Voice input isn't supported in this browser. Try Chrome or Edge.");
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            onResult?.(transcript);
        };

        recognition.onerror = (event) => {
            console.log("Speech recognition error:", event.error);
            setListening(false);
        };

        recognition.onend = () => {
            setListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
        setListening(true);
    }, [browserSupportsSpeechRecognition, onResult]);

    const stopListening = useCallback(() => {
        recognitionRef.current?.stop();
        setListening(false);
    }, []);

    return { listening, startListening, stopListening, browserSupportsSpeechRecognition: !!browserSupportsSpeechRecognition };
}
