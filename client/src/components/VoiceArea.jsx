import { useState } from 'react';
import { t } from '../utils/i18n';

const LOCALIZED_HINTS = {
    'en-US': [
        { label: '"Add milk"', command: 'Add milk' },
        { label: '"Remove bread"', command: 'Remove bread' },
        { label: '"Clear list"', command: 'Clear list' },
    ],
    'en-GB': [
        { label: '"Add biscuits"', command: 'Add biscuits' },
        { label: '"Remove chips"', command: 'Remove chips' },
        { label: '"Clear list"', command: 'Clear list' },
    ],
    'hi-IN': [
        { label: '"दूध डालो"', command: 'दूध डालो' },
        { label: '"सेब हटाओ"', command: 'सेब हटाओ' },
        { label: '"लिस्ट खाली करो"', command: 'लिस्ट खाली करो' },
    ],
    'es-ES': [
        { label: '"Añadir leche"', command: 'Añadir leche' },
        { label: '"Quitar pan"', command: 'Quitar pan' },
        { label: '"Borrar lista"', command: 'Borrar lista' },
    ],
};

export default function VoiceArea({
    listening,
    transcript,
    interimTranscript,
    supported,
    language,
    onToggleMic,
    onCommand,
}) {
    const [manualInput, setManualInput] = useState('');

    const handleManualSubmit = () => {
        const text = manualInput.trim();
        if (!text) return;
        onCommand(text);
        setManualInput('');
    };

    const displayText = interimTranscript || transcript || t(language, 'tapMic');
    const hasText = !!(interimTranscript || transcript);
    const hints = LOCALIZED_HINTS[language] || LOCALIZED_HINTS['en-US'];

    return (
        <section className="voice-area">
            {!supported && (
                <div className="browser-warning visible">
                    {t(language, 'browserWarning')}
                </div>
            )}

            <button
                className={`mic-btn ${listening ? 'listening' : ''}`}
                onClick={onToggleMic}
                aria-label="Toggle voice recognition"
            >
                🎙️
            </button>

            <p className={`voice-area__status ${listening ? 'active' : ''}`}>
                {listening ? t(language, 'listening') : displayText}
            </p>

            <div className={`transcript ${hasText ? 'has-text' : ''}`}>
                <span style={transcript && !interimTranscript ? { color: 'var(--success)' } : {}}>
                    {displayText}
                </span>
            </div>

            <div className="manual-input">
                <input
                    type="text"
                    className="manual-input__field"
                    placeholder={t(language, 'typePlaceholder')}
                    aria-label="Type a command"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                />
                <button className="manual-input__btn" onClick={handleManualSubmit}>
                    {t(language, 'send')}
                </button>
            </div>

            <div className="voice-area__hints">
                {hints.map(h => (
                    <span
                        key={h.command}
                        className="hint-chip"
                        onClick={() => onCommand(h.command)}
                    >
                        {h.label}
                    </span>
                ))}
            </div>
        </section>
    );
}
