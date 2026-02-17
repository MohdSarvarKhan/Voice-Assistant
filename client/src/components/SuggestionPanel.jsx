import { t } from '../utils/i18n';

export default function SuggestionPanel({ title, icon, items, emptyText, language, onAdd }) {
    return (
        <div className="suggestion-panel">
            <div className="suggestion-panel__header">
                <span className="icon">{icon}</span>
                {title}
            </div>
            <div className="suggestion-panel__body">
                {items.length === 0 ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', padding: '4px' }}>
                        {emptyText}
                    </span>
                ) : (
                    items.map((item, i) => (
                        <div key={i} className="suggestion-item" onClick={() => onAdd(typeof item === 'string' ? item : item.name)}>
                            <span className="suggestion-item__icon">{icon}</span>
                            <span className="suggestion-item__text">
                                {typeof item === 'string' ? item : (
                                    <>
                                        {item.name}
                                        {item.count && (
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                                                {' '}({t(language, 'bought')(item.count)})
                                            </span>
                                        )}
                                        {item.note && (
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>
                                                {' '}({item.note})
                                            </span>
                                        )}
                                    </>
                                )}
                            </span>
                            <button
                                className="suggestion-item__add"
                                title="Add to list"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onAdd(typeof item === 'string' ? item : item.name);
                                }}
                            >
                                +
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
