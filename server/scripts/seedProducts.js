/**
 * seedProducts.js — Fetch real grocery product data from Open Food Facts API
 * and seed the MongoDB database.
 *
 * Usage: node scripts/seedProducts.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const axios = require('axios');
const Product = require('../models/Product');
const connectDB = require('../config/db');

// Categories to search on Open Food Facts
const SEARCH_CATEGORIES = [
    { query: 'milk', category: 'dairy', count: 20 },
    { query: 'cheese', category: 'dairy', count: 15 },
    { query: 'yogurt', category: 'dairy', count: 10 },
    { query: 'butter', category: 'dairy', count: 8 },
    { query: 'apple juice', category: 'beverages', count: 8 },
    { query: 'orange juice', category: 'beverages', count: 8 },
    { query: 'coffee', category: 'beverages', count: 10 },
    { query: 'tea', category: 'beverages', count: 10 },
    { query: 'soda', category: 'beverages', count: 8 },
    { query: 'water', category: 'beverages', count: 6 },
    { query: 'bread', category: 'bakery', count: 12 },
    { query: 'cereal', category: 'pantry', count: 12 },
    { query: 'pasta', category: 'pantry', count: 10 },
    { query: 'rice', category: 'pantry', count: 8 },
    { query: 'flour', category: 'pantry', count: 6 },
    { query: 'chips', category: 'snacks', count: 10 },
    { query: 'chocolate', category: 'snacks', count: 12 },
    { query: 'cookies', category: 'snacks', count: 10 },
    { query: 'crackers', category: 'snacks', count: 6 },
    { query: 'chicken', category: 'meat', count: 8 },
    { query: 'eggs', category: 'meat', count: 6 },
    { query: 'salmon', category: 'meat', count: 6 },
    { query: 'ice cream', category: 'frozen', count: 10 },
    { query: 'frozen pizza', category: 'frozen', count: 6 },
    { query: 'ketchup', category: 'pantry', count: 6 },
    { query: 'olive oil', category: 'pantry', count: 6 },
    { query: 'peanut butter', category: 'pantry', count: 6 },
    { query: 'toothpaste', category: 'personal', count: 6 },
    { query: 'shampoo', category: 'personal', count: 6 },
    { query: 'soap', category: 'household', count: 6 },
    { query: 'detergent', category: 'household', count: 6 },
];

// Generate a realistic price based on category
function generatePrice(category) {
    const ranges = {
        dairy: [1.49, 6.99],
        produce: [0.49, 4.99],
        bakery: [1.99, 5.99],
        beverages: [0.99, 7.99],
        snacks: [1.99, 6.99],
        meat: [3.99, 14.99],
        frozen: [2.99, 8.99],
        pantry: [0.99, 8.99],
        household: [2.99, 12.99],
        personal: [1.99, 9.99],
        other: [0.99, 9.99],
    };
    const [min, max] = ranges[category] || ranges.other;
    return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

async function fetchFromOpenFoodFacts(query, pageSize = 20) {
    const url = `https://world.openfoodfacts.org/cgi/search.pl`;
    try {
        const response = await axios.get(url, {
            params: {
                search_terms: query,
                json: 1,
                page_size: pageSize,
                fields: 'product_name,brands,categories_tags,image_small_url,code,nutriscore_grade,labels_tags',
            },
            headers: {
                'User-Agent': 'ShoppingAssistant/1.0 (obaid@dev)',
            },
            timeout: 15000,
        });
        return response.data.products || [];
    } catch (err) {
        console.warn(`⚠️  Failed to fetch "${query}": ${err.message}`);
        return [];
    }
}

async function seed() {
    await connectDB();

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    const allProducts = [];
    const seenNames = new Set();

    for (const cat of SEARCH_CATEGORIES) {
        console.log(`📦 Fetching "${cat.query}" (target: ${cat.count})...`);
        const rawProducts = await fetchFromOpenFoodFacts(cat.query, cat.count + 10); // fetch extra to account for filtering

        let added = 0;
        for (const p of rawProducts) {
            if (added >= cat.count) break;

            const name = (p.product_name || '').trim().toLowerCase();
            if (!name || name.length < 2 || name.length > 80) continue;
            if (seenNames.has(name)) continue;

            seenNames.add(name);
            const brand = (p.brands || 'Generic').split(',')[0].trim();
            const isOrganic = (p.labels_tags || []).some(l =>
                l.toLowerCase().includes('organic') || l.toLowerCase().includes('bio')
            );

            allProducts.push({
                name,
                category: cat.category,
                brand: brand || 'Generic',
                price: generatePrice(cat.category),
                imageUrl: p.image_small_url || '',
                barcode: p.code || '',
                nutritionGrade: p.nutriscore_grade || '',
                isOrganic,
                tags: [cat.query, cat.category, ...(isOrganic ? ['organic'] : [])],
            });
            added++;
        }

        console.log(`   ✅ Got ${added} products for "${cat.query}"`);

        // Polite delay to avoid hammering the API
        await new Promise(r => setTimeout(r, 500));
    }

    if (allProducts.length > 0) {
        await Product.insertMany(allProducts);
        console.log(`\n🎉 Seeded ${allProducts.length} products into MongoDB!`);
    } else {
        console.log('\n⚠️  No products fetched. Check your internet connection.');
    }

    await mongoose.connection.close();
    console.log('🔒 Database connection closed');
}

seed().catch(err => {
    console.error('Seed error:', err);
    process.exit(1);
});
