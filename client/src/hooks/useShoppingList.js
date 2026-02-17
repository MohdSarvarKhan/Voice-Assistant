import { useState, useCallback, useEffect } from 'react';
import {
    getList,
    addItemToList,
    removeItemById,
    removeItemByName,
    updateItem,
    clearAllItems,
    clearCheckedItems,
    getHistory,
    restoreItem as restoreItemApi,
} from '../api/apiClient';

export default function useShoppingList() {
    const [items, setItems] = useState([]);
    const [history, setHistory] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchList = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getList();
            setItems(data.items || []);
            setError(null);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchHistory = useCallback(async () => {
        try {
            const data = await getHistory();
            setHistory(data.history || {});
        } catch (err) {
            console.error('fetchHistory error:', err);
        }
    }, []);

    useEffect(() => {
        fetchList();
        fetchHistory();
    }, [fetchList, fetchHistory]);

    const addItem = useCallback(async (name, quantity = 1, unit = null) => {
        try {
            const data = await addItemToList(name, quantity, undefined, unit);
            setItems(data.list.items);
            fetchHistory();
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, [fetchHistory]);

    const removeItem = useCallback(async (id) => {
        try {
            const data = await removeItemById(id);
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const removeByName = useCallback(async (name) => {
        try {
            const data = await removeItemByName(name);
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const toggleCheck = useCallback(async (id, currentChecked) => {
        try {
            const data = await updateItem(id, { checked: !currentChecked });
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const updateQuantity = useCallback(async (id, newQuantity) => {
        try {
            const data = await updateItem(id, { quantity: Math.max(1, newQuantity) });
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const clearAll = useCallback(async () => {
        try {
            const data = await clearAllItems();
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const clearChecked = useCallback(async () => {
        try {
            const data = await clearCheckedItems();
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    const restoreItem = useCallback(async (itemData) => {
        try {
            const data = await restoreItemApi(itemData);
            setItems(data.list.items);
            return data;
        } catch (err) {
            setError(err.message);
            return null;
        }
    }, []);

    return {
        items,
        history,
        loading,
        error,
        addItem,
        removeItem,
        removeByName,
        toggleCheck,
        updateQuantity,
        clearAll,
        clearChecked,
        restoreItem,
        fetchList,
        fetchHistory,
    };
}
