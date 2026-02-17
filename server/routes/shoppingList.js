const express = require('express');
const router = express.Router();
const {
    getList,
    addItem,
    removeItem,
    updateItem,
    clearAll,
    clearChecked,
    removeByName,
    getHistory,
    restoreItem,
} = require('../controllers/shoppingListController');

router.get('/', getList);
router.post('/items', addItem);
router.post('/restore', restoreItem);
router.delete('/items/name/:name', removeByName);
router.delete('/items/:id', removeItem);
router.patch('/items/:id', updateItem);
router.delete('/', clearAll);
router.delete('/checked', clearChecked);
router.get('/history', getHistory);

module.exports = router;
