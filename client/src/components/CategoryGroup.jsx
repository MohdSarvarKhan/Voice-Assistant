import { useState } from 'react';
import ShoppingItem from './ShoppingItem';
import { CATEGORIES } from '../utils/suggestions';
import { getCategoryName } from '../utils/i18n';

export default function CategoryGroup({ categoryKey, items, language, onToggleCheck, onUpdateQuantity, onRemove }) {
    const [collapsed, setCollapsed] = useState(false);
    const cat = CATEGORIES[categoryKey] || CATEGORIES.other;
    const catName = getCategoryName(language, categoryKey);

    return (
        <div className={`category-group ${collapsed ? 'collapsed' : ''}`}>
            <div className="category-group__header" onClick={() => setCollapsed(!collapsed)}>
                <span className="category-group__icon">{cat.icon}</span>
                <span className="category-group__name">{catName}</span>
                <span className="category-group__badge" style={{ background: cat.color }}>
                    {items.length}
                </span>
                <span className="category-group__chevron">▼</span>
            </div>
            {!collapsed && (
                <div className="category-group__items">
                    {items.map(item => (
                        <ShoppingItem
                            key={item._id}
                            item={item}
                            language={language}
                            onToggleCheck={onToggleCheck}
                            onUpdateQuantity={onUpdateQuantity}
                            onRemove={onRemove}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
