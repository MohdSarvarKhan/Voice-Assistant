import { useState, useCallback } from 'react';

export default function useUndo() {
    const [undoStack, setUndoStack] = useState([]);

    const pushUndo = useCallback((action) => {
        // action: { description, undo: async () => {} }
        setUndoStack(prev => [...prev.slice(-19), action]); // keep last 20
    }, []);

    const popUndo = useCallback(async () => {
        if (undoStack.length === 0) return null;
        const last = undoStack[undoStack.length - 1];
        setUndoStack(prev => prev.slice(0, -1));
        if (last.undo) await last.undo();
        return last;
    }, [undoStack]);

    const canUndo = undoStack.length > 0;
    const lastAction = undoStack.length > 0 ? undoStack[undoStack.length - 1] : null;

    return { pushUndo, popUndo, canUndo, lastAction };
}
