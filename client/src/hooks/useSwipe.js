import { useRef, useCallback } from 'react';

export default function useSwipe({ onSwipeLeft, onSwipeRight, threshold = 80 }) {
    const touchStartX = useRef(0);
    const touchStartY = useRef(0);

    const onTouchStart = useCallback((e) => {
        touchStartX.current = e.touches[0].clientX;
        touchStartY.current = e.touches[0].clientY;
    }, []);

    const onTouchEnd = useCallback((e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX.current;
        const deltaY = e.changedTouches[0].clientY - touchStartY.current;

        // Only trigger if horizontal swipe is dominant
        if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > threshold) {
            if (deltaX > 0 && onSwipeRight) {
                onSwipeRight();
            } else if (deltaX < 0 && onSwipeLeft) {
                onSwipeLeft();
            }
        }
    }, [onSwipeLeft, onSwipeRight, threshold]);

    return { onTouchStart, onTouchEnd };
}
