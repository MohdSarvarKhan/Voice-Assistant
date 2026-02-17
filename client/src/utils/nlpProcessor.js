/**
 * nlpProcessor.js — Parse voice transcripts into structured commands
 */

// Hindi number words → digits
const HINDI_NUMBERS = {
    'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पाँच': 5, 'पांच': 5,
    'छह': 6, 'छ:': 6, 'सात': 7, 'आठ': 8, 'नौ': 9, 'दस': 10,
    'ग्यारह': 11, 'बारह': 12,
};

// Unit aliases → normalized unit
const UNIT_MAP = {
    'kg': 'kg', 'kgs': 'kg', 'kilo': 'kg', 'kilos': 'kg', 'kilogram': 'kg', 'kilograms': 'kg',
    'g': 'g', 'gm': 'g', 'gms': 'g', 'gram': 'g', 'grams': 'g',
    'l': 'L', 'ltr': 'L', 'liter': 'L', 'liters': 'L', 'litre': 'L', 'litres': 'L',
    'ml': 'ml', 'milliliter': 'ml', 'milliliters': 'ml',
    'lb': 'lb', 'lbs': 'lb', 'pound': 'lb', 'pounds': 'lb',
    'oz': 'oz', 'ounce': 'oz', 'ounces': 'oz',
    'dozen': 'dozen', 'dozens': 'dozen', 'doz': 'dozen',
    'pack': 'pack', 'packs': 'pack', 'packet': 'pack', 'packets': 'pack',
    'bottle': 'bottle', 'bottles': 'bottle',
    'can': 'can', 'cans': 'can',
    'box': 'box', 'boxes': 'box',
    'bag': 'bag', 'bags': 'bag',
    'piece': 'pc', 'pieces': 'pc', 'pcs': 'pc',
    'किलो': 'kg', 'किलोग्राम': 'kg',
    'ग्राम': 'g',
    'लीटर': 'L', 'लिटर': 'L',
    'पैकेट': 'pack', 'पैक': 'pack',
    'बोतल': 'bottle',
    'डब्बा': 'box', 'डिब्बा': 'box',
    'दर्जन': 'dozen',
    'टुकड़ा': 'pc', 'टुकड़े': 'pc',
    'थैला': 'bag', 'थैली': 'bag',
};

const UNIT_PATTERN = Object.keys(UNIT_MAP).sort((a, b) => b.length - a.length).join('|');

// --- CLEAR ---
const CLEAR_PATTERNS = [
    /(?:साफ़|साफ|खाली|हटाओ|मिटाओ)(?:.*?\s)(?:लिस्ट|सब|सूची)/i,
    /(?:लिस्ट|सब|सूची)\s+(?:साफ़|साफ|खाली|हटाओ|मिटाओ)(?:\s+करो)?/i,
    /(?:सब|सारा|पूरा)\s+(?:हटाओ|मिटाओ|साफ़|साफ)/i,
    /\b(?:clear|empty|reset|delete)\b.*(?:list|all|everything|cart)/i,
    /\b(?:remove|delete)\b.*\b(?:all|everything)\b/i,
];

// --- REMOVE ---
const REMOVE_PATTERNS = [
    { re: /\b(?:remove|delete|take off|drop|scratch|cancel)\b\s+(.+?)(?:\s+from.*)?$/i, item: 1 },
    { re: /\b(?:I\s+)?(?:don'?t\s+(?:need|want)|no\s+more)\s+(.+)/i, item: 1 },
    { re: /(.+?)\s+(?:हटाओ|निकालो|हटा\s*दो|नहीं\s+चाहिए|निकाल\s*दो)(?:\s|$)/i, item: 1 },
];

// --- SEARCH ---
const SEARCH_PATTERNS = [
    { re: /\b(?:find|search|look\s+for|show\s+me)\b\s+(.+?)\s+(?:under|below|less\s+than|cheaper\s+than|max|maximum)\s+\$?(\d+(?:\.\d+)?)/i, item: 1, price: 2 },
    { re: /\b(?:find|search|look\s+for|show\s+me|where\s+is|locate)\b\s+(.+)/i, item: 1 },
    { re: /(.+?)\s+(?:ढूंढो|खोजो|दिखाओ|कहाँ\s+है|ढूंढ|खोज)(?:\s|$)/i, item: 1 },
];

// --- CHECK ---
const CHECK_PATTERNS = [
    { re: /\b(?:check|tick|done|got|bought)\b\s+(.+)/i, item: 1 },
    { re: /(.+?)\s+(?:हो\s*गया|ले\s*लिया|खरीद\s*लिया|टिक|मिल\s*गया)(?:\s|$)/i, item: 1 },
];

// --- UNCHECK ---
const UNCHECK_PATTERNS = [
    { re: /\b(?:uncheck|untick|undo)\b\s+(.+)/i, item: 1 },
    { re: /(.+?)\s+(?:काटो\s+मत|वापस)(?:\s|$)/i, item: 1 },
];

// --- ADD ---
const ADD_PATTERNS = [
    // Hindi: [hindi-number] [unit] [item] [verb]
    { re: new RegExp(`(एक|दो|तीन|चार|पाँच|पांच|छह|सात|आठ|नौ|दस)\\s+(?:${UNIT_PATTERN})\\s+(.+?)\\s+(?:जोड़ो|डालो|चाहिए|और|लेना|खरीदो|दे\\s*दो|ला\\s*दो|लाओ)(?:\\s|$)`, 'i'), item: 2, qty: 1, hindiQty: true, unitInPattern: true },
    // Hindi: [hindi-number] [item] [verb]
    { re: /(एक|दो|तीन|चार|पाँच|पांच|छह|सात|आठ|नौ|दस)\s+(.+?)\s+(?:जोड़ो|डालो|चाहिए|और|लेना|खरीदो|दे\s*दो|ला\s*दो|लाओ)(?:\s|$)/i, item: 2, qty: 1, hindiQty: true },
    // Hindi: [digit] [unit] [item] [verb]
    { re: new RegExp(`(\\d+)\\s+(?:${UNIT_PATTERN})\\s+(.+?)\\s+(?:जोड़ो|डालो|चाहिए|और|लेना|खरीदो|दे\\s*दो|ला\\s*दो|लाओ)(?:\\s|$)`, 'i'), item: 2, qty: 1, unitInPattern: true },
    // Hindi: [digit] [item] [verb]
    { re: /(\d+)\s+(.+?)\s+(?:जोड़ो|डालो|चाहिए|और|लेना|खरीदो|दे\s*दो|ला\s*दो|लाओ)(?:\s|$)/i, item: 2, qty: 1 },
    // Hindi: मुझे [item] चाहिए
    { re: /मुझे\s+(.+?)(?:\s+चाहिए|\s+दो|\s+दे\s*दो|\s+ला\s*दो)(?:\s|$)/i, item: 1 },
    // Hindi: [item] [verb]
    { re: /(.+?)\s+(?:जोड़ो|डालो|चाहिए|और\s+लाओ|लेना\s+है|खरीदो|दे\s*दो|ला\s*दो|लाओ)(?:\s|$)/i, item: 1 },
    // English: add [qty] [unit] [of] [item]
    { re: new RegExp(`\\b(?:add|put|get|grab|pick\\s+up|include)\\b\\s+(\\d+)\\s+(?:${UNIT_PATTERN})\\s+(?:of\\s+)?(.+)`, 'i'), item: 2, qty: 1, unitInPattern: true },
    // English: add [qty] [item]
    { re: /\b(?:add|put|get|grab|pick\s+up|include)\b\s+(\d+)\s+(.+)/i, item: 2, qty: 1 },
    // English: add [item]
    { re: /\b(?:add|put|get|grab|pick\s+up|include)\b\s+(.+)/i, item: 1 },
    // English: I need/want
    { re: /\bI\s+(?:need|want|would\s+like)\s+(\d+)\s+(.+)/i, item: 2, qty: 1 },
    { re: /\bI\s+(?:need|want|would\s+like)\s+(.+)/i, item: 1 },
    // English: buy/purchase
    { re: /\b(?:buy|purchase|order)\b\s+(\d+)\s+(.+)/i, item: 2, qty: 1 },
    { re: /\b(?:buy|purchase|order)\b\s+(.+)/i, item: 1 },
    // Bare: [digit] [item]
    { re: /^(\d+)\s+(.+)/i, item: 2, qty: 1 },
];

function extractUnit(text) {
    const unitRe = new RegExp(`\\b(${UNIT_PATTERN})\\b`, 'i');
    const m = text.match(unitRe);
    if (m) return UNIT_MAP[m[1].toLowerCase()] || null;
    return null;
}

function cleanItem(raw) {
    let s = raw.trim().toLowerCase();
    s = s.replace(/\s+to\s+(?:my\s+)?(?:list|cart|shopping\s*list)\.?$/i, '');
    s = s.replace(/^(?:a|an|the|some|any|more)\s+/i, '');
    // Remove unit words from item name
    const unitRe = new RegExp(`^(?:${UNIT_PATTERN})\\s+(?:of\\s+)?`, 'i');
    s = s.replace(unitRe, '');
    s = s.replace(new RegExp(`\\s+(?:${UNIT_PATTERN})$`, 'i'), '');
    // Hindi particles
    s = s.replace(/\s+(?:को|का|की|वाला|वाली|में|से|पर)$/i, '');
    s = s.replace(/^(?:एक|कुछ|थोड़ा|थोड़े|थोड़ी)\s+/i, '');
    s = s.replace(/[.!?,;।]+$/, '');
    return s.trim();
}

export function parseCommand(transcript) {
    const text = transcript.trim();
    if (!text) return null;
    console.log('[NLP] Processing:', text);

    // CLEAR
    for (const re of CLEAR_PATTERNS) {
        if (re.test(text)) return { intent: 'CLEAR', raw: text };
    }

    // REMOVE
    for (const { re, item: itemGroup } of REMOVE_PATTERNS) {
        const m = text.match(re);
        if (m) {
            const raw_item = m[itemGroup].trim().toLowerCase()
                .replace(/\bfrom\s+(?:my\s+)?(?:list|cart|shopping\s+list)\b/i, '').trim();
            return { intent: 'REMOVE', item: cleanItem(raw_item), raw: text };
        }
    }

    // SEARCH
    for (const pattern of SEARCH_PATTERNS) {
        const m = text.match(pattern.re);
        if (m) {
            const result = { intent: 'SEARCH', item: cleanItem(m[pattern.item]), raw: text };
            if (pattern.price && m[pattern.price]) result.priceMax = parseFloat(m[pattern.price]);
            return result;
        }
    }

    // CHECK
    for (const { re, item: itemGroup } of CHECK_PATTERNS) {
        const m = text.match(re);
        if (m) return { intent: 'CHECK', item: cleanItem(m[itemGroup]), raw: text };
    }

    // UNCHECK
    for (const { re, item: itemGroup } of UNCHECK_PATTERNS) {
        const m = text.match(re);
        if (m) return { intent: 'UNCHECK', item: cleanItem(m[itemGroup]), raw: text };
    }

    // ADD
    for (const pattern of ADD_PATTERNS) {
        const m = text.match(pattern.re);
        if (m) {
            const item = cleanItem(m[pattern.item]);
            let qty = 1;
            if (pattern.qty && m[pattern.qty]) {
                qty = pattern.hindiQty
                    ? (HINDI_NUMBERS[m[pattern.qty]] || 1)
                    : (parseInt(m[pattern.qty], 10) || 1);
            }
            const unit = pattern.unitInPattern ? extractUnit(text) : extractUnit(m[pattern.item]);
            return { intent: 'ADD', item, quantity: qty, unit: unit || null, raw: text };
        }
    }

    // Fallback
    const unit = extractUnit(text);
    return { intent: 'ADD', item: cleanItem(text), quantity: 1, unit: unit || null, raw: text };
}
