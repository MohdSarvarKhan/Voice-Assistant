/**
 * suggestions.js — Smart suggestion engine
 */

const SUBSTITUTES = {
    'milk': ['almond milk', 'oat milk', 'soy milk', 'coconut milk'],
    'butter': ['margarine', 'olive oil', 'coconut oil'],
    'sugar': ['honey', 'stevia', 'maple syrup', 'agave nectar'],
    'bread': ['tortillas', 'pita bread', 'naan', 'rice cakes'],
    'pasta': ['zucchini noodles', 'rice noodles', 'quinoa'],
    'rice': ['quinoa', 'couscous', 'cauliflower rice', 'barley'],
    'cheese': ['vegan cheese', 'nutritional yeast', 'cottage cheese'],
    'eggs': ['tofu', 'flax eggs', 'applesauce'],
    'chicken': ['tofu', 'tempeh', 'seitan', 'turkey'],
    'cream': ['coconut cream', 'cashew cream', 'yogurt'],
    'yogurt': ['coconut yogurt', 'almond yogurt', 'kefir'],
    'flour': ['almond flour', 'coconut flour', 'oat flour'],
    'soda': ['sparkling water', 'kombucha', 'lemonade'],
    'coffee': ['green tea', 'matcha', 'decaf coffee'],
    'chips': ['popcorn', 'veggie chips', 'rice cakes', 'nuts'],
    'ice cream': ['frozen yogurt', 'sorbet', 'banana ice cream'],
    'chocolate': ['carob', 'dark chocolate', 'cacao nibs'],
    'oil': ['olive oil', 'coconut oil', 'avocado oil'],
    'cereal': ['oatmeal', 'granola', 'muesli'],
};

const SEASONAL_ITEMS = {
    0: ['oranges', 'lemons', 'grapes', 'carrots', 'spinach'],
    1: ['strawberries', 'chocolate', 'oranges', 'lemons', 'broccoli'],
    2: ['lettuce', 'spinach', 'peas', 'mangoes'],
    3: ['strawberries', 'asparagus', 'peas', 'spring onions'],
    4: ['watermelon', 'mangoes', 'cherries', 'apricots'],
    5: ['watermelon', 'peaches', 'blueberries', 'corn', 'tomatoes'],
    6: ['watermelon', 'berries', 'peaches', 'plums', 'corn'],
    7: ['peaches', 'corn', 'tomatoes', 'peppers', 'grapes'],
    8: ['apples', 'grapes', 'figs', 'sweet potatoes'],
    9: ['apples', 'pumpkins', 'cranberries', 'sweet potatoes'],
    10: ['cranberries', 'pomegranates', 'pears', 'sweet potatoes'],
    11: ['oranges', 'pomegranates', 'pears', 'cranberries'],
};

export function getSubstitutes(itemName) {
    const lower = itemName.toLowerCase();
    if (SUBSTITUTES[lower]) return SUBSTITUTES[lower];
    for (const [key, subs] of Object.entries(SUBSTITUTES)) {
        if (lower.includes(key) || key.includes(lower)) return subs;
    }
    return [];
}

export function getSeasonalSuggestions(currentItemNames) {
    const month = new Date().getMonth();
    const seasonal = SEASONAL_ITEMS[month] || [];
    const currentSet = new Set(currentItemNames.map(n => n.toLowerCase()));
    return seasonal.filter(item => !currentSet.has(item.toLowerCase()));
}

export function getFrequentSuggestions(history, currentItemNames, limit = 8) {
    const currentSet = new Set(currentItemNames.map(n => n.toLowerCase()));
    return Object.entries(history)
        .filter(([name]) => !currentSet.has(name))
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([name, count]) => ({ name, count }));
}

export const SUPPORTED_LANGUAGES = [
    { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
    { code: 'en-GB', name: 'English (UK)', flag: '🇬🇧' },
    { code: 'es-ES', name: 'Español', flag: '🇪🇸' },
    { code: 'fr-FR', name: 'Français', flag: '🇫🇷' },
    { code: 'de-DE', name: 'Deutsch', flag: '🇩🇪' },
    { code: 'hi-IN', name: 'हिन्दी', flag: '🇮🇳' },
    { code: 'ja-JP', name: '日本語', flag: '🇯🇵' },
    { code: 'ko-KR', name: '한국어', flag: '🇰🇷' },
    { code: 'zh-CN', name: '中文', flag: '🇨🇳' },
    { code: 'pt-BR', name: 'Português', flag: '🇧🇷' },
    { code: 'ar-SA', name: 'العربية', flag: '🇸🇦' },
    { code: 'it-IT', name: 'Italiano', flag: '🇮🇹' },
];

export const CATEGORIES = {
    dairy: { name: 'Dairy', icon: '🥛', color: '#60a5fa' },
    produce: { name: 'Produce', icon: '🥬', color: '#34d399' },
    bakery: { name: 'Bakery', icon: '🍞', color: '#fbbf24' },
    beverages: { name: 'Beverages', icon: '🥤', color: '#f472b6' },
    snacks: { name: 'Snacks', icon: '🍿', color: '#fb923c' },
    meat: { name: 'Meat & Seafood', icon: '🥩', color: '#f87171' },
    frozen: { name: 'Frozen', icon: '🧊', color: '#93c5fd' },
    pantry: { name: 'Pantry', icon: '🥫', color: '#a78bfa' },
    household: { name: 'Household', icon: '🏠', color: '#6ee7b7' },
    personal: { name: 'Personal Care', icon: '🧴', color: '#c084fc' },
    other: { name: 'Other', icon: '📦', color: '#94a3b8' },
};
