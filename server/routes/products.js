const express = require('express');
const router = express.Router();
const {
    getProducts,
    searchProducts,
    getCategories,
} = require('../controllers/productController');

router.get('/', getProducts);
router.get('/search', searchProducts);
router.get('/categories', getCategories);

module.exports = router;
