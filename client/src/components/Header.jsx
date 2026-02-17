import { SUPPORTED_LANGUAGES } from '../utils/suggestions';
import { t } from '../utils/i18n';

export default function Header({ language, theme, onThemeToggle, onLanguageChange, canUndo, onUndo }) {
    return (
        <header className="header">
            <div className="header__brand">
                <div className="header__logo">🛒</div>
                <div>
                    <h1 className="header__title">{t(language, 'appTitle')}</h1>
                    <p className="header__subtitle">{t(language, 'appSubtitle')}</p>
                </div>
            </div>
            <div className="header__actions">
                {canUndo && (
                    <button className="header__undo-btn" onClick={onUndo} title={t(language, 'undo')}>
                        ↩ {t(language, 'undo')}
                    </button>
                )}
                <button
                    className="header__theme-btn"
                    onClick={onThemeToggle}
                    title={theme === 'dark' ? t(language, 'lightMode') : t(language, 'darkMode')}
                >
                    {theme === 'dark' ? '☀️' : '🌙'}
                </button>
                <div className="lang-select">
                    <span>🌐</span>
                    <select
                        value={language}
                        onChange={(e) => onLanguageChange(e.target.value)}
                        aria-label="Select language"
                    >
                        {SUPPORTED_LANGUAGES.map(lang => (
                            <option key={lang.code} value={lang.code}>
                                {lang.flag} {lang.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </header>
    );
}
