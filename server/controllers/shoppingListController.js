const ShoppingList = require('../models/ShoppingList');

// --- Input sanitization ---
function sanitize(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/<[^>]*>/g, '').replace(/[^\S ]+/g, ' ').trim().slice(0, 200);
}

// Category auto-detection keywords (English + Hindi)
const CATEGORY_KEYWORDS = {
    dairy: ['milk', 'cheese', 'yogurt', 'butter', 'cream', 'curd', 'paneer', 'ghee', 'whey', 'cottage cheese',
        'दूध', 'पनीर', 'दही', 'मक्खन', 'घी', 'क्रीम', 'छाछ', 'लस्सी', 'मलाई', 'खोया'],
    produce: ['apple', 'banana', 'orange', 'tomato', 'potato', 'onion', 'carrot', 'spinach', 'lettuce', 'grape', 'strawberry', 'lemon', 'mango', 'watermelon', 'cucumber', 'pepper', 'broccoli', 'garlic', 'ginger', 'avocado', 'pear', 'peach', 'pineapple', 'berry', 'blueberry', 'kiwi', 'celery', 'corn', 'cabbage', 'mushroom', 'fruit', 'vegetable',
        'सेब', 'केला', 'संतरा', 'टमाटर', 'आलू', 'प्याज', 'गाजर', 'पालक', 'अंगूर', 'नींबू', 'आम', 'तरबूज', 'खीरा', 'मिर्च', 'लहसुन', 'अदरक', 'नाशपाती', 'अनानास', 'मक्का', 'पत्तागोभी', 'गोभी', 'फूलगोभी', 'भिंडी', 'बैंगन', 'मूली', 'शिमला मिर्च', 'धनिया', 'पुदीना', 'मटर', 'फल', 'सब्जी', 'सब्ज़ी'],
    bakery: ['bread', 'bagel', 'croissant', 'tortilla', 'muffin', 'cake', 'pie', 'roll', 'bun', 'naan', 'roti', 'pita', 'donut', 'pastry',
        'ब्रेड', 'रोटी', 'नान', 'केक', 'पाव', 'बिस्कुट', 'पराठा', 'पूरी', 'कुलचा'],
    beverages: ['water', 'juice', 'coffee', 'tea', 'soda', 'coke', 'pepsi', 'drink', 'beer', 'wine', 'smoothie', 'lemonade',
        'पानी', 'जूस', 'चाय', 'कॉफी', 'शरबत', 'नींबू पानी', 'छाछ', 'लस्सी', 'सोडा'],
    snacks: ['chips', 'cookie', 'cracker', 'nut', 'popcorn', 'chocolate', 'candy', 'granola', 'pretzel', 'biscuit', 'nachos',
        'चिप्स', 'नमकीन', 'बिस्किट', 'चॉकलेट', 'मिठाई', 'पापड़', 'मूंगफली', 'काजू', 'बादाम', 'किशमिश', 'समोसा', 'पकौड़ा'],
    meat: ['chicken', 'beef', 'pork', 'fish', 'shrimp', 'lamb', 'turkey', 'bacon', 'sausage', 'ham', 'steak', 'egg', 'salmon', 'tuna', 'meat', 'seafood',
        'चिकन', 'मटन', 'मछली', 'अंडा', 'अंडे', 'मांस', 'झींगा', 'कीमा', 'गोश्त'],
    frozen: ['ice cream', 'frozen', 'popsicle',
        'आइसक्रीम', 'कुल्फी', 'फ्रोज़न'],
    pantry: ['rice', 'pasta', 'cereal', 'flour', 'sugar', 'oil', 'salt', 'ketchup', 'mustard', 'mayonnaise', 'vinegar', 'honey', 'jam', 'peanut butter', 'spice', 'sauce', 'soup', 'noodle', 'oats', 'lentil', 'dal',
        'चावल', 'आटा', 'चीनी', 'शक्कर', 'नमक', 'तेल', 'सरसों', 'हल्दी', 'मिर्च', 'गरम मसाला', 'जीरा', 'दाल', 'राजमा', 'छोले', 'चना', 'मसूर', 'मूंग', 'बेसन', 'सूजी', 'रवा', 'मैदा', 'शहद', 'अचार', 'सॉस', 'सिरका', 'मसाला', 'नूडल्स', 'मैगी'],
    household: ['soap', 'detergent', 'paper towel', 'trash bag', 'sponge', 'cleaner', 'bleach', 'tissue', 'foil', 'battery',
        'साबुन', 'डिटर्जेंट', 'झाड़ू', 'पोछा', 'फिनाइल', 'टिश्यू', 'बैटरी', 'अगरबत्ती'],
    personal: ['toothpaste', 'toothbrush', 'shampoo', 'conditioner', 'deodorant', 'razor', 'lotion', 'sunscreen', 'body wash',
        'टूथपेस्ट', 'शैम्पू', 'क्रीम', 'रेज़र', 'कंघी'],
};

function categorise(name) {
    const lower = name.toLowerCase();
    for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        for (const kw of keywords) {
            if (lower.includes(kw)) return cat;
        }
    }
    return 'other';
}

async function getOrCreateList() {
    let list = await ShoppingList.findOne();
    if (!list) {
        list = new ShoppingList({ items: [], purchaseHistory: new Map() });
        await list.save();
    }
    return list;
}

// GET /api/list
exports.getList = async (req, res) => {
    try {
        const list = await getOrCreateList();
        res.json(list);
    } catch (err) {
        console.error('getList error:', err);
        res.status(500).json({ error: 'Server error fetching list' });
    }
};

// POST /api/list/items
exports.addItem = async (req, res) => {
    try {
        const { name, quantity = 1, category, unit } = req.body;
        const sanitizedName = sanitize(name);
        if (!sanitizedName) {
            return res.status(400).json({ error: 'Item name is required' });
        }

        const itemName = sanitizedName.toLowerCase();
        const safeQty = Math.max(1, Math.min(9999, Math.floor(Number(quantity) || 1)));
        const safeUnit = unit ? sanitize(unit).slice(0, 20) : null;
        const list = await getOrCreateList();

        const existing = list.items.find(i => i.name === itemName);
        if (existing) {
            existing.quantity += safeQty;
            if (safeUnit) existing.unit = safeUnit;
            const currentCount = list.purchaseHistory.get(itemName) || 0;
            list.purchaseHistory.set(itemName, currentCount + 1);
            await list.save();
            return res.json({ item: existing, isNew: false, list });
        }

        const item = {
            name: itemName,
            quantity: safeQty,
            unit: safeUnit,
            category: category || categorise(itemName),
            checked: false,
            addedAt: new Date(),
        };
        list.items.push(item);
        const currentCount = list.purchaseHistory.get(itemName) || 0;
        list.purchaseHistory.set(itemName, currentCount + 1);
        await list.save();

        const addedItem = list.items[list.items.length - 1];
        res.status(201).json({ item: addedItem, isNew: true, list });
    } catch (err) {
        console.error('addItem error:', err);
        res.status(500).json({ error: 'Server error adding item' });
    }
};

// DELETE /api/list/items/:id
exports.removeItem = async (req, res) => {
    try {
        const list = await getOrCreateList();
        const item = list.items.id(req.params.id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }
        const removedName = item.name;
        const removedItem = item.toObject();
        item.deleteOne();
        await list.save();
        res.json({ removed: removedName, removedItem, list });
    } catch (err) {
        console.error('removeItem error:', err);
        res.status(500).json({ error: 'Server error removing item' });
    }
};

// PATCH /api/list/items/:id
exports.updateItem = async (req, res) => {
    try {
        const { quantity, checked } = req.body;
        const list = await getOrCreateList();
        const item = list.items.id(req.params.id);
        if (!item) {
            return res.status(404).json({ error: 'Item not found' });
        }

        if (quantity !== undefined) item.quantity = Math.max(1, Math.min(9999, Math.floor(Number(quantity) || 1)));
        if (checked !== undefined) item.checked = !!checked;

        await list.save();
        res.json({ item, list });
    } catch (err) {
        console.error('updateItem error:', err);
        res.status(500).json({ error: 'Server error updating item' });
    }
};

// DELETE /api/list
exports.clearAll = async (req, res) => {
    try {
        const list = await getOrCreateList();
        const count = list.items.length;
        const clearedItems = list.items.map(i => i.toObject());
        list.items = [];
        await list.save();
        res.json({ cleared: count, clearedItems, list });
    } catch (err) {
        console.error('clearAll error:', err);
        res.status(500).json({ error: 'Server error clearing list' });
    }
};

// DELETE /api/list/checked
exports.clearChecked = async (req, res) => {
    try {
        const list = await getOrCreateList();
        const before = list.items.length;
        list.items = list.items.filter(i => !i.checked);
        const cleared = before - list.items.length;
        await list.save();
        res.json({ cleared, list });
    } catch (err) {
        console.error('clearChecked error:', err);
        res.status(500).json({ error: 'Server error clearing checked items' });
    }
};

// DELETE /api/list/items/name/:name
exports.removeByName = async (req, res) => {
    try {
        const targetName = sanitize(req.params.name).toLowerCase();
        const list = await getOrCreateList();
        const idx = list.items.findIndex(i =>
            i.name.includes(targetName) || targetName.includes(i.name)
        );
        if (idx === -1) {
            return res.status(404).json({ error: `"${targetName}" not found in list` });
        }
        const removedName = list.items[idx].name;
        const removedItem = list.items[idx].toObject();
        list.items.splice(idx, 1);
        await list.save();
        res.json({ removed: removedName, removedItem, list });
    } catch (err) {
        console.error('removeByName error:', err);
        res.status(500).json({ error: 'Server error removing item' });
    }
};

// POST /api/list/restore — restore an item (for undo)
exports.restoreItem = async (req, res) => {
    try {
        const { item } = req.body;
        if (!item || !item.name) {
            return res.status(400).json({ error: 'Item data is required' });
        }
        const list = await getOrCreateList();
        list.items.push({
            name: sanitize(item.name).toLowerCase(),
            quantity: item.quantity || 1,
            unit: item.unit || null,
            category: item.category || 'other',
            checked: item.checked || false,
            addedAt: item.addedAt || new Date(),
        });
        await list.save();
        const addedItem = list.items[list.items.length - 1];
        res.status(201).json({ item: addedItem, list });
    } catch (err) {
        console.error('restoreItem error:', err);
        res.status(500).json({ error: 'Server error restoring item' });
    }
};

// GET /api/list/history
exports.getHistory = async (req, res) => {
    try {
        const list = await getOrCreateList();
        const history = Object.fromEntries(list.purchaseHistory);
        res.json({ history });
    } catch (err) {
        console.error('getHistory error:', err);
        res.status(500).json({ error: 'Server error fetching history' });
    }
};
