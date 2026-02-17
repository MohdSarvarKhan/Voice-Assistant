const Product = require('../models/Product');

// GET /api/products — list with filters
exports.getProducts = async (req, res) => {
    try {
        const { category, priceMax, search, page = 1, limit = 50 } = req.query;
        const filter = {};

        if (category) filter.category = category.toLowerCase();
        if (priceMax) filter.price = { $lte: parseFloat(priceMax) };

        if (search) {
            const words = search.trim().split(/\s+/).filter(w => w.length > 1);
            if (words.length > 0) {
                filter.$or = words.map(w => ({
                    $or: [
                        { name: { $regex: w, $options: 'i' } },
                        { brand: { $regex: w, $options: 'i' } },
                        { category: { $regex: w, $options: 'i' } },
                        { tags: { $regex: w, $options: 'i' } },
                    ]
                }));
            }
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const products = await Product.find(filter)
            .sort({ name: 1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Product.countDocuments(filter);

        res.json({ products, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
    } catch (err) {
        console.error('getProducts error:', err);
        res.status(500).json({ error: 'Server error fetching products' });
    }
};

// GET /api/products/search?q=...&priceMax=...
exports.searchProducts = async (req, res) => {
    try {
        const { q, priceMax, category } = req.query;
        if (!q) return res.json({ products: [] });

        const words = q.trim().split(/\s+/).filter(w => w.length > 1);
        if (words.length === 0) return res.json({ products: [] });

        const filter = {
            $or: words.flatMap(w => [
                { name: { $regex: w, $options: 'i' } },
                { brand: { $regex: w, $options: 'i' } },
                { tags: { $regex: w, $options: 'i' } },
            ])
        };

        if (priceMax) filter.price = { $lte: parseFloat(priceMax) };
        if (category) filter.category = category.toLowerCase();

        const products = await Product.find(filter).sort({ name: 1 }).limit(20);
        res.json({ products });
    } catch (err) {
        console.error('searchProducts error:', err);
        res.status(500).json({ error: 'Server error searching products' });
    }
};

// GET /api/products/categories — list distinct categories
exports.getCategories = async (req, res) => {
    try {
        const categories = await Product.distinct('category');
        res.json({ categories: categories.sort() });
    } catch (err) {
        console.error('getCategories error:', err);
        res.status(500).json({ error: 'Server error fetching categories' });
    }
};
