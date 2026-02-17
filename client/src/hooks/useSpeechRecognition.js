import { useState, useRef, useCallback, useEffect } from 'react';

export default function useSpeechRecognition() {
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [interimTranscript, setInterimTranscript] = useState('');
    const [supported, setSupported] = useState(true);
    const [language, setLanguageState] = useState('en-US');
    const recognitionRef = useRef(null);
    const onResultRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setSupported(false);
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;
        recognition.lang = language;

        recognition.onresult = (event) => {
            let interim = '';
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) {
                    final += event.results[i][0].transcript;
                } else {
                    interim += event.results[i][0].transcript;
                }
            }
            if (final) {
                setTranscript(final.trim());
                setInterimTranscript('');
                if (onResultRef.current) onResultRef.current(final.trim());
            } else {
                setInterimTranscript(interim.trim());
            }
        };

        recognition.onstart = () => setListening(true);
        recognition.onend = () => {
            setListening(false);
            setInterimTranscript('');
        };
        recognition.onerror = (event) => {
            setListening(false);
            if (event.error !== 'aborted') {
                console.error('Speech error:', event.error);
            }
        };

        recognitionRef.current = recognition;

        return () => {
            try { recognition.stop(); } catch (e) { /* already stopped */ }
        };
    }, [language]);

    const start = useCallback(() => {
        if (!recognitionRef.current || listening) return;
        setTranscript('');
        setInterimTranscript('');
        try { recognitionRef.current.start(); } catch (e) { /* already started */ }
    }, [listening]);

    const stop = useCallback(() => {
        if (!recognitionRef.current || !listening) return;
        try { recognitionRef.current.stop(); } catch (e) { /* already stopped */ }
    }, [listening]);

    const toggle = useCallback(() => {
        listening ? stop() : start();
    }, [listening, start, stop]);

    const setLanguage = useCallback((lang) => {
        setLanguageState(lang);
        if (recognitionRef.current) {
            recognitionRef.current.lang = lang;
        }
    }, []);

    const onResult = useCallback((callback) => {
        onResultRef.current = callback;
    }, []);

    return {
        listening,
        transcript,
        interimTranscript,
        supported,
        language,
        start,
        stop,
        toggle,
        setLanguage,
        onResult,
    };
}
