/**
 * seedFallback.js — Hardcoded seed data for offline/fallback use.
 * Usage: node scripts/seedFallback.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const connectDB = require('../config/db');

const FALLBACK_PRODUCTS = [
    // Dairy
    { name: 'whole milk', category: 'dairy', brand: 'Farm Fresh', price: 3.49, nutritionGrade: 'c', isOrganic: false },
    { name: 'organic almond milk', category: 'dairy', brand: 'Nutty', price: 4.99, nutritionGrade: 'b', isOrganic: true, tags: ['vegan'] },
    { name: 'cheddar cheese', category: 'dairy', brand: 'Kraft', price: 5.99, nutritionGrade: 'd', isOrganic: false },
    { name: 'greek yogurt', category: 'dairy', brand: 'Chobani', price: 1.49, nutritionGrade: 'a', isOrganic: false },
    { name: 'butter', category: 'dairy', brand: 'Kerrygold', price: 4.49, nutritionGrade: 'e', isOrganic: false },

    // Produce
    { name: 'organic bananas', category: 'produce', brand: 'Dole', price: 0.69, nutritionGrade: 'a', isOrganic: true },
    { name: 'red apples', category: 'produce', brand: 'Generic', price: 1.99, nutritionGrade: 'a', isOrganic: false },
    { name: 'spinach', category: 'produce', brand: 'Fresh Express', price: 2.99, nutritionGrade: 'a', isOrganic: true },
    { name: 'carrots', category: 'produce', brand: 'Generic', price: 1.49, nutritionGrade: 'a', isOrganic: false },
    { name: 'avocados', category: 'produce', brand: 'Generic', price: 1.25, nutritionGrade: 'a', isOrganic: false },
    { name: 'tomatoes', category: 'produce', brand: 'Generic', price: 2.49, nutritionGrade: 'a', isOrganic: false },

    // Bakery
    { name: 'whole wheat bread', category: 'bakery', brand: 'Nature\'s Own', price: 3.99, nutritionGrade: 'b', isOrganic: false },
    { name: 'bagels', category: 'bakery', brand: 'Thomas', price: 4.49, nutritionGrade: 'c', isOrganic: false },
    { name: 'croissants', category: 'bakery', brand: 'Sam\'s Club', price: 5.99, nutritionGrade: 'e', isOrganic: false },

    // Pantry
    { name: 'organic pasta', category: 'pantry', brand: 'Barilla', price: 2.49, nutritionGrade: 'a', isOrganic: true },
    { name: 'tomato sauce', category: 'pantry', brand: 'Prego', price: 2.99, nutritionGrade: 'c', isOrganic: false },
    { name: 'jasmine rice', category: 'pantry', brand: 'Mahatma', price: 4.99, nutritionGrade: 'a', isOrganic: false },
    { name: 'olive oil', category: 'pantry', brand: 'Bertolli', price: 8.99, nutritionGrade: 'd', isOrganic: false },
    { name: 'peanut butter', category: 'pantry', brand: 'Jif', price: 3.49, nutritionGrade: 'c', isOrganic: false },
    { name: 'cereal', category: 'pantry', brand: 'Cheerios', price: 3.99, nutritionGrade: 'b', isOrganic: false },

    // Snacks
    { name: 'potato chips', category: 'snacks', brand: 'Lay\'s', price: 4.29, nutritionGrade: 'd', isOrganic: false },
    { name: 'chocolate bar', category: 'snacks', brand: 'Hershey\'s', price: 1.49, nutritionGrade: 'e', isOrganic: false },
    { name: 'popcorn', category: 'snacks', brand: 'Orville', price: 3.99, nutritionGrade: 'c', isOrganic: false },

    // Beverages
    { name: 'orange juice', category: 'beverages', brand: 'Tropicana', price: 3.99, nutritionGrade: 'c', isOrganic: false },
    { name: 'coffee beans', category: 'beverages', brand: 'Starbucks', price: 12.99, nutritionGrade: 'b', isOrganic: false },
    { name: 'sparkling water', category: 'beverages', brand: 'LaCroix', price: 4.99, nutritionGrade: 'a', isOrganic: false },
    { name: 'cola', category: 'beverages', brand: 'Coca-Cola', price: 1.99, nutritionGrade: 'e', isOrganic: false },

    // Meat
    { name: 'chicken breast', category: 'meat', brand: 'Tyson', price: 5.99, nutritionGrade: 'a', isOrganic: false },
    { name: 'ground beef', category: 'meat', brand: 'Generic', price: 6.99, nutritionGrade: 'c', isOrganic: false },
    { name: 'salmon fillet', category: 'meat', brand: 'Generic', price: 10.99, nutritionGrade: 'a', isOrganic: false },
    { name: 'bacon', category: 'meat', brand: 'Oscar Mayer', price: 6.49, nutritionGrade: 'e', isOrganic: false },

    // Personal/Household
    { name: 'toothpaste', category: 'personal', brand: 'Colgate', price: 3.49, nutritionGrade: '', isOrganic: false },
    { name: 'toilet paper', category: 'household', brand: 'Charmin', price: 12.99, nutritionGrade: '', isOrganic: false },
    { name: 'dish soap', category: 'household', brand: 'Dawn', price: 2.99, nutritionGrade: '', isOrganic: false },
];

async function seed() {
    await connectDB();
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    const products = FALLBACK_PRODUCTS.map(p => ({
        ...p,
        tags: [p.name, p.category, p.brand.toLowerCase()],
        imageUrl: '', // No images for fallback
        barcode: Math.floor(Math.random() * 1000000000).toString(),
    }));

    await Product.insertMany(products);
    console.log(`🎉 Seeded ${products.length} fallback products into MongoDB!`);
    await mongoose.connection.close();
    console.log('🔒 Database connection closed');
}

seed().catch(err => {
    console.error(err);
    process.exit(1);
});
