import { useState, useRef } from 'react';
import { CATEGORIES } from '../utils/suggestions';
import { getCategoryName } from '../utils/i18n';

export default function ShoppingItem({ item, language, onToggleCheck, onUpdateQuantity, onRemove }) {
    const cat = CATEGORIES[item.category] || CATEGORIES.other;
    const [swipeOffset, setSwipeOffset] = useState(0);
    const touchStartX = useRef(0);

    const handleTouchStart = (e) => {
        touchStartX.current = e.touches[0].clientX;
    };

    const handleTouchMove = (e) => {
        const delta = e.touches[0].clientX - touchStartX.current;
        if (delta < 0) setSwipeOffset(Math.max(delta, -100));
    };

    const handleTouchEnd = () => {
        if (swipeOffset < -60) {
            onRemove(item._id);
        }
        setSwipeOffset(0);
    };

    const catName = getCategoryName(language, item.category || 'other');
    const unitLabel = item.unit ? ` ${item.unit}` : '';

    return (
        <div
            className={`shopping-item ${item.checked ? 'checked' : ''}`}
            data-id={item._id}
            style={{ transform: `translateX(${swipeOffset}px)`, transition: swipeOffset === 0 ? 'transform 0.2s' : 'none' }}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
        >
            <button
                className="shopping-item__check"
                title="Toggle checked"
                onClick={() => onToggleCheck(item._id, item.checked)}
            >
                {item.checked ? '✓' : ''}
            </button>

            <div className="shopping-item__info">
                <div className="shopping-item__name">{item.name}</div>
                <div className="shopping-item__meta">{cat.icon} {catName}</div>
            </div>

            <div className="shopping-item__quantity">
                <button
                    className="shopping-item__qty-btn"
                    onClick={() => onUpdateQuantity(item._id, item.quantity - 1)}
                >
                    −
                </button>
                <span className="shopping-item__qty-value">{item.quantity}{unitLabel}</span>
                <button
                    className="shopping-item__qty-btn"
                    onClick={() => onUpdateQuantity(item._id, item.quantity + 1)}
                >
                    +
                </button>
            </div>

            <button
                className="shopping-item__remove"
                title="Remove"
                onClick={() => onRemove(item._id)}
            >
                ✕
            </button>
        </div>
    );
}
