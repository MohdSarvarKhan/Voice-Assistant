/**
 * i18n.js — Centralized translation system
 */

const translations = {
    'en-US': {
        // Header
        appTitle: 'Shopping Assistant',
        appSubtitle: 'Voice-powered smart shopping',

        // Voice area
        tapMic: 'Tap the mic to start speaking',
        listening: 'Listening… speak now',
        typePlaceholder: 'Type a command (eg. Add milk)',
        send: 'Send',
        browserWarning: '⚠️ Your browser does not support the Web Speech API. Please use Chrome, Edge, or Safari for voice features.',

        // Shopping list
        shoppingList: 'Shopping List',
        clearChecked: 'Clear checked',
        clearAll: 'Clear all',
        loadingList: 'Loading your list…',
        emptyTitle: 'Your list is empty',
        emptyDesc: 'Use voice commands or type below to add items to your shopping list',

        // Toast messages
        commandNotUnderstood: 'Could not understand the command. Please try again.',
        added: (item, qty) => `Added "${item}" × ${qty}`,
        updatedQty: (item, qty) => `Updated "${item}" quantity to ${qty}`,
        removed: (item) => `Removed "${item}"`,
        notFound: (item) => `"${item}" not found in your list`,
        searchFound: (item, count) => `Found ${count} result(s) for "${item}"`,
        searchEmpty: (item) => `No products found for "${item}"`,
        searchFailed: 'Search failed. Please try again.',
        checked: (item) => `Checked "${item}"`,
        unchecked: (item) => `Unchecked "${item}"`,
        listEmpty: 'Your list is already empty',
        cleared: (count) => `Cleared ${count} item(s) from your list`,
        clearedShort: (count) => `Cleared ${count} item(s)`,
        noCheckedItems: 'No checked items to clear',
        clearedChecked: (count) => `Cleared ${count} checked item(s)`,
        languageChanged: (lang) => `Language set to ${lang}`,
        undone: (action) => `Undone: ${action}`,
        noUndo: 'Nothing to undo',

        // Suggestions
        frequentlyBought: 'Frequently Bought',
        inSeasonNow: 'In Season Now',
        alternativesAvailable: 'Alternatives Available',
        noSuggestions: 'No suggestions yet. Start adding items to build your history!',
        allSeasonalInList: 'All seasonal items are in your list!',
        insteadOf: (item) => `instead of ${item}`,
        bought: (count) => `bought ${count}×`,

        // Search results
        searchResults: 'Search Results',
        noProductsFound: 'No products found. Try a different search.',

        // Categories
        categories: {
            dairy: 'Dairy',
            produce: 'Produce',
            bakery: 'Bakery',
            beverages: 'Beverages',
            snacks: 'Snacks',
            meat: 'Meat & Seafood',
            frozen: 'Frozen',
            pantry: 'Pantry',
            household: 'Household',
            personal: 'Personal Care',
            other: 'Other',
        },

        // Price
        estimatedTotal: 'Estimated Total',
        priceUnavailable: 'Price not available',

        // Theme
        darkMode: 'Dark',
        lightMode: 'Light',

        // Undo
        undo: 'Undo',
    },
    'hi-IN': {
        // Header
        appTitle: 'शॉपिंग असिस्टेंट',
        appSubtitle: 'वॉइस से स्मार्ट शॉपिंग',

        // Voice area
        tapMic: 'बोलने के लिए माइक दबाएं...',
        listening: 'सुन रहा हूँ...',
        typePlaceholder: 'कमांड टाइप करें (eg. दूध डालो)',
        send: 'भेजें',
        browserWarning: '⚠️ आपका ब्राउज़र Web Speech API सपोर्ट नहीं करता। कृपया वॉइस के लिए Chrome, Edge, या Safari इस्तेमाल करें।',

        // Shopping list
        shoppingList: 'शॉपिंग लिस्ट',
        clearChecked: 'चेक किए हटाएं',
        clearAll: 'सब हटाएं',
        loadingList: 'लिस्ट लोड हो रही है…',
        emptyTitle: 'आपकी लिस्ट खाली है',
        emptyDesc: 'आइटम जोड़ने के लिए वॉइस कमांड बोलें या नीचे टाइप करें',

        // Toast messages
        commandNotUnderstood: 'कमांड समझ नहीं आई। कृपया दोबारा कोशिश करें।',
        added: (item, qty) => `"${item}" × ${qty} जोड़ा गया`,
        updatedQty: (item, qty) => `"${item}" की मात्रा ${qty} हो गई`,
        removed: (item) => `"${item}" हटा दिया गया`,
        notFound: (item) => `"${item}" आपकी लिस्ट में नहीं मिला`,
        searchFound: (item, count) => `"${item}" के ${count} नतीजे मिले`,
        searchEmpty: (item) => `"${item}" के लिए कोई प्रोडक्ट नहीं मिला`,
        searchFailed: 'खोज विफल रही। कृपया दोबारा कोशिश करें।',
        checked: (item) => `"${item}" पर टिक लगा दिया`,
        unchecked: (item) => `"${item}" से टिक हटा दिया`,
        listEmpty: 'आपकी लिस्ट पहले से खाली है',
        cleared: (count) => `लिस्ट से ${count} आइटम हटाए गए`,
        clearedShort: (count) => `${count} आइटम हटाए गए`,
        noCheckedItems: 'कोई चेक किया आइटम नहीं है',
        clearedChecked: (count) => `${count} चेक किए आइटम हटाए गए`,
        languageChanged: () => 'भाषा हिन्दी में बदली गई',
        undone: (action) => `पूर्ववत: ${action}`,
        noUndo: 'पूर्ववत करने के लिए कुछ नहीं है',

        // Suggestions
        frequentlyBought: 'अक्सर खरीदे जाने वाले',
        inSeasonNow: 'मौसम के फल-सब्जी',
        alternativesAvailable: 'विकल्प उपलब्ध हैं',
        noSuggestions: 'अभी तक कोई सुझाव नहीं। आइटम जोड़कर शुरू करें!',
        allSeasonalInList: 'सभी मौसमी आइटम आपकी लिस्ट में हैं!',
        insteadOf: (item) => `${item} की जगह`,
        bought: (count) => `${count}× खरीदा`,

        // Search results
        searchResults: 'खोज के नतीजे',
        noProductsFound: 'कोई प्रोडक्ट नहीं मिला। कुछ और खोजें।',

        // Categories
        categories: {
            dairy: 'डेयरी',
            produce: 'फल-सब्ज़ी',
            bakery: 'बेकरी',
            beverages: 'पेय पदार्थ',
            snacks: 'नाश्ता',
            meat: 'मांस-मछली',
            frozen: 'फ्रोज़न',
            pantry: 'राशन',
            household: 'घरेलू सामान',
            personal: 'व्यक्तिगत देखभाल',
            other: 'अन्य',
        },

        // Price
        estimatedTotal: 'अनुमानित कुल',
        priceUnavailable: 'कीमत उपलब्ध नहीं',

        // Theme
        darkMode: 'डार्क',
        lightMode: 'लाइट',

        // Undo
        undo: 'पूर्ववत',
    },
};

// Fallback to en-US for unsupported languages
export function t(language, key) {
    const lang = translations[language] || translations['en-US'];
    const fallback = translations['en-US'];
    return lang[key] ?? fallback[key] ?? key;
}

// Get category name by language
export function getCategoryName(language, categoryKey) {
    const lang = translations[language] || translations['en-US'];
    return lang.categories?.[categoryKey] ?? translations['en-US'].categories?.[categoryKey] ?? categoryKey;
}

export default translations;
