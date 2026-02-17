import { useCallback, useRef } from 'react';

export default function useTextToSpeech() {
    const enabledRef = useRef(true);

    const speak = useCallback((text, language = 'en-US') => {
        if (!enabledRef.current) return;
        if (!window.speechSynthesis) return;

        // Cancel any ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 0.8;

        // Try to find a matching voice
        const voices = window.speechSynthesis.getVoices();
        const match = voices.find(v => v.lang.startsWith(language.split('-')[0]));
        if (match) utterance.voice = match;

        window.speechSynthesis.speak(utterance);
    }, []);

    const stop = useCallback(() => {
        if (window.speechSynthesis) {
            window.speechSynthesis.cancel();
        }
    }, []);

    const setEnabled = useCallback((val) => {
        enabledRef.current = val;
        if (!val) {
            window.speechSynthesis?.cancel();
        }
    }, []);

    return { speak, stop, setEnabled, enabled: enabledRef };
}
