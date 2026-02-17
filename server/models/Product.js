const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
    },
    category: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        index: true,
    },
    brand: {
        type: String,
        trim: true,
        default: 'Generic',
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    imageUrl: {
        type: String,
        default: '',
    },
    barcode: {
        type: String,
        default: '',
    },
    nutritionGrade: {
        type: String,
        enum: ['a', 'b', 'c', 'd', 'e', ''],
        default: '',
    },
    isOrganic: {
        type: Boolean,
        default: false,
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true,
    }],
}, {
    timestamps: true,
});

// Text index for search
productSchema.index({ name: 'text', brand: 'text', category: 'text' });

module.exports = mongoose.model('Product', productSchema);
