import { useMemo } from 'react';
import CategoryGroup from './CategoryGroup';
import { CATEGORIES } from '../utils/suggestions';
import { t } from '../utils/i18n';

export default function ShoppingList({
    items,
    loading,
    language,
    onToggleCheck,
    onUpdateQuantity,
    onRemove,
    onClearAll,
    onClearChecked,
    estimatedTotal,
}) {
    const grouped = useMemo(() => {
        const groups = {};
        for (const item of items) {
            const cat = item.category || 'other';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(item);
        }
        // Order by CATEGORIES keys
        const ordered = {};
        for (const key of Object.keys(CATEGORIES)) {
            if (groups[key]) ordered[key] = groups[key];
        }
        return ordered;
    }, [items]);

    return (
        <main className="main-content">
            <div className="section-title">
                <h2>
                    🛍️ {t(language, 'shoppingList')}
                    <span className="section-title__count">{items.length}</span>
                </h2>
                <div className="section-title__actions">
                    <button onClick={onClearChecked}>{t(language, 'clearChecked')}</button>
                    <button onClick={onClearAll}>{t(language, 'clearAll')}</button>
                </div>
            </div>

            <div className="shopping-list">
                {loading ? (
                    <div style={{ padding: '40px', textAlign: 'center' }}>
                        <span className="loading-spinner">{t(language, 'loadingList')}</span>
                    </div>
                ) : items.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state__icon">🛒</div>
                        <h3 className="empty-state__title">{t(language, 'emptyTitle')}</h3>
                        <p className="empty-state__desc">
                            {t(language, 'emptyDesc')}
                        </p>
                    </div>
                ) : (
                    Object.entries(grouped).map(([catKey, catItems]) => (
                        <CategoryGroup
                            key={catKey}
                            categoryKey={catKey}
                            items={catItems}
                            language={language}
                            onToggleCheck={onToggleCheck}
                            onUpdateQuantity={onUpdateQuantity}
                            onRemove={onRemove}
                        />
                    ))
                )}
            </div>

            {estimatedTotal > 0 && (
                <div className="estimated-total">
                    <span className="estimated-total__label">💰 {t(language, 'estimatedTotal')}</span>
                    <span className="estimated-total__value">${estimatedTotal.toFixed(2)}</span>
                </div>
            )}
        </main>
    );
}
