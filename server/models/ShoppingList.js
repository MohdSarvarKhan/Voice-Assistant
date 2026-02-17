const mongoose = require('mongoose');

const shoppingItemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
    },
    quantity: {
        type: Number,
        default: 1,
        min: 1,
    },
    unit: {
        type: String,
        trim: true,
        default: null,
    },
    category: {
        type: String,
        trim: true,
        lowercase: true,
        default: 'other',
    },
    checked: {
        type: Boolean,
        default: false,
    },
    addedAt: {
        type: Date,
        default: Date.now,
    },
});

const shoppingListSchema = new mongoose.Schema({
    items: [shoppingItemSchema],
    purchaseHistory: {
        type: Map,
        of: Number,
        default: {},
    },
}, {
    timestamps: true,
});

module.exports = mongoose.model('ShoppingList', shoppingListSchema);
