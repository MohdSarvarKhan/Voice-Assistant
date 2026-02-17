import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    timeout: 10000,
    headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        const message = err.response?.data?.error || err.message || 'Network error';
        console.error('API Error:', message);
        return Promise.reject(new Error(message));
    }
);

// === Products ===
export const searchProducts = (q, priceMax) =>
    api.get('/products/search', { params: { q, priceMax } }).then(r => r.data);

export const getProducts = (params = {}) =>
    api.get('/products', { params }).then(r => r.data);

export const getCategories = () =>
    api.get('/products/categories').then(r => r.data);

// === Shopping List ===
export const getList = () =>
    api.get('/list').then(r => r.data);

export const addItemToList = (name, quantity = 1, category, unit) =>
    api.post('/list/items', { name, quantity, category, unit }).then(r => r.data);

export const removeItemById = (id) =>
    api.delete(`/list/items/${id}`).then(r => r.data);

export const removeItemByName = (name) =>
    api.delete(`/list/items/name/${encodeURIComponent(name)}`).then(r => r.data);

export const updateItem = (id, data) =>
    api.patch(`/list/items/${id}`, data).then(r => r.data);

export const clearAllItems = () =>
    api.delete('/list').then(r => r.data);

export const clearCheckedItems = () =>
    api.delete('/list/checked').then(r => r.data);

export const getHistory = () =>
    api.get('/list/history').then(r => r.data);

export const restoreItem = (item) =>
    api.post('/list/restore', { item }).then(r => r.data);

export default api;
