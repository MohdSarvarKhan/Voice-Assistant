import { CATEGORIES } from '../utils/suggestions';
import { t, getCategoryName } from '../utils/i18n';

export default function SearchResults({ results, visible, language, onClose, onAdd }) {
    if (!visible) return null;

    return (
        <div className="search-results visible">
            <div className="search-results__header">
                <span>🔍 {t(language, 'searchResults')} ({results.length})</span>
                <button className="search-results__close" onClick={onClose}>✕</button>
            </div>
            <div className="search-results__body">
                {results.length === 0 ? (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', padding: '8px' }}>
                        {t(language, 'noProductsFound')}
                    </span>
                ) : (
                    results.map((p, i) => {
                        const cat = CATEGORIES[p.category] || CATEGORIES.other;
                        return (
                            <div key={i} className="search-result-item">
                                <span style={{ fontSize: '1.1rem' }}>{cat.icon}</span>
                                <div className="search-result-item__info">
                                    <div className="search-result-item__name">{p.name}</div>
                                    <div className="search-result-item__detail">
                                        {p.brand} · {getCategoryName(language, p.category)}
                                        {p.isOrganic && ' · 🌱 Organic'}
                                        {p.nutritionGrade && ` · Nutri-Score ${p.nutritionGrade.toUpperCase()}`}
                                    </div>
                                </div>
                                <span className="search-result-item__price">${p.price.toFixed(2)}</span>
                                <button
                                    className="search-result-item__add-btn"
                                    title="Add to list"
                                    onClick={() => onAdd(p.name)}
                                >
                                    +
                                </button>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
