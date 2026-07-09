// Uses the browser's built-in SpeechSynthesis API (free, no external service).

export const speak = (text) => {
    if (!("speechSynthesis" in window) || !text) return;

    // Cancel anything currently speaking first
    window.speechSynthesis.cancel();

    // Strip basic markdown symbols so they aren't read aloud literally
    const cleanText = text
        .replace(/[#*_`>~-]/g, "")
        .replace(/\n+/g, ". ");

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
};

export const stopSpeaking = () => {
    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
    }
};

export const isSpeaking = () => {
    return "speechSynthesis" in window && window.speechSynthesis.speaking;
};
