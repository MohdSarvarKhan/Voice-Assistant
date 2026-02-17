# Voice Command Shopping Assistant

A full-stack, voice-powered shopping list application with bilingual support (English & Hindi). Built with the MERN stack (MongoDB, Express, React 19, Node.js) and the Web Speech API.

## Features

### Voice Commands
Speak naturally in English or Hindi to manage your list:

| Action | English | Hindi |
|--------|---------|-------|
| Add item | "Add milk", "Get 2 kg rice" | "दूध डालो", "2 किलो चावल जोड़ो" |
| Remove item | "Remove bread" | "ब्रेड हटाओ" |
| Clear list | "Clear all" | "लिस्ट खाली करो" |
| Check item | "Got milk" | "दूध हो गया" |
| Search | "Find cheese under $5" | "पनीर ढूंढो" |

### Core Capabilities
- **Bilingual NLP** — Regex-based command parser handles English and Hindi (Devanagari), including reversed word order (`item verb` in Hindi vs `verb item` in English)
- **Smart Categorization** — Items are auto-categorized into 11 categories (dairy, produce, bakery, beverages, snacks, meat, frozen, pantry, household, personal care, other) using keyword matching in both languages
- **Quantity Units** — Supports kg, g, L, ml, lb, oz, dozen, pack, bottle, can, box, bag, pc, and Hindi equivalents (किलो, ग्राम, लीटर, पैकेट, etc.)
- **Hindi Number Words** — Recognizes एक through बारह (1–12)
- **Undo/Redo** — Stack-based undo (up to 20 actions) with backend `restore` endpoint
- **Text-to-Speech** — Speaks back confirmations in the current language
- **Dark/Light Theme** — Toggle between themes, persisted to localStorage
- **Swipe to Delete** — Swipe left on mobile to remove items
- **Smart Suggestions** — Frequently bought items, seasonal produce, and substitutes panel
- **Product Search** — Search a product database with price filtering
- **Estimated Total** — Running price estimate displayed at the bottom of the list
- **Internationalization** — Centralized `i18n.js` translation system (easily extendable to new languages)
- **Error Boundary** — Catches React crashes with a recovery UI
- **Input Sanitization** — All backend inputs are stripped of HTML tags and control characters
- **PWA Ready** — Manifest and service worker for offline-capable installable app

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite 7, CSS custom properties |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Voice | Web Speech API (recognition + synthesis) |
| HTTP | Axios |
| Styling | Glassmorphism dark design system |

---

## Project Structure

```
Voice-Command-Shopping-Assistant/
├── client/                          # React frontend
│   ├── public/
│   │   ├── manifest.json            # PWA manifest
│   │   └── sw.js                    # Service worker (offline caching)
│   ├── src/
│   │   ├── api/
│   │   │   └── apiClient.js         # Axios wrapper for all API calls
│   │   ├── components/
│   │   │   ├── CategoryGroup.jsx    # Collapsible category section
│   │   │   ├── ErrorBoundary.jsx    # React error boundary
│   │   │   ├── Header.jsx           # App header (theme toggle, undo, language)
│   │   │   ├── SearchResults.jsx    # Product search overlay
│   │   │   ├── ShoppingItem.jsx     # Single item (swipe, check, quantity)
│   │   │   ├── ShoppingList.jsx     # Main list with category grouping
│   │   │   ├── SuggestionPanel.jsx  # Suggestion cards (frequent/seasonal)
│   │   │   ├── Toast.jsx            # Toast notification system
│   │   │   └── VoiceArea.jsx        # Mic button, transcript, manual input
│   │   ├── hooks/
│   │   │   ├── useShoppingList.js   # CRUD operations + state management
│   │   │   ├── useSpeechRecognition.js  # Web Speech API wrapper
│   │   │   ├── useSwipe.js          # Touch swipe gesture detection
│   │   │   ├── useTextToSpeech.js   # SpeechSynthesis wrapper
│   │   │   ├── useTheme.js          # Dark/light theme with localStorage
│   │   │   └── useUndo.js           # Undo stack (max 20 actions)
│   │   ├── utils/
│   │   │   ├── i18n.js              # Centralized translations (en-US, hi-IN)
│   │   │   ├── nlpProcessor.js      # Voice command NLP parser
│   │   │   └── suggestions.js       # Categories, seasonal items, substitutes
│   │   ├── App.jsx                  # Root component + command orchestration
│   │   ├── App.css                  # Full design system (dark + light themes)
│   │   └── main.jsx                 # React entry point
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Express backend
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── shoppingListController.js  # List CRUD + sanitization + restore
│   │   └── productController.js       # Product search + categories
│   ├── models/
│   │   ├── ShoppingList.js          # Shopping list + purchase history schema
│   │   └── Product.js               # Product catalog schema
│   ├── routes/
│   │   ├── shoppingList.js          # /api/list routes
│   │   └── products.js              # /api/products routes
│   ├── scripts/
│   │   └── seedProducts.js          # Seed product database
│   ├── server.js                    # Express app entry point
│   └── package.json
│
└── README.md
```

---

## Prerequisites

- **Node.js** >= 18
- **MongoDB** >= 6 (running locally or a MongoDB Atlas URI)
- **Chrome, Edge, or Safari** (for Web Speech API support)

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd Voice-Command-Shopping-Assistant
```

### 2. Set up the backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/shopping_assistant
```

Seed the product database (optional, for product search):

```bash
npm run seed
```

Start the server:

```bash
npm start
```

The API will be available at `http://localhost:5000`.

### 3. Set up the frontend

```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

Vite automatically proxies `/api` requests to the backend on port 5000.

### 4. Build for production

```bash
cd client
npm run build
```

The built files go to `client/dist/`. The Express server serves them automatically when `NODE_ENV=production`.

---

## API Reference

### Shopping List — `/api/list`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/list` | Get the full shopping list |
| `POST` | `/api/list/items` | Add an item (body: `{ name, quantity?, category?, unit? }`) |
| `PATCH` | `/api/list/items/:id` | Update item (body: `{ quantity?, checked? }`) |
| `DELETE` | `/api/list/items/:id` | Remove item by ID |
| `DELETE` | `/api/list/items/name/:name` | Remove item by name (fuzzy match) |
| `DELETE` | `/api/list` | Clear all items |
| `DELETE` | `/api/list/checked` | Clear checked items only |
| `POST` | `/api/list/restore` | Restore a removed item (body: `{ item }`) — used for undo |
| `GET` | `/api/list/history` | Get purchase history (item → count map) |

### Products — `/api/products`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | Get all products |
| `GET` | `/api/products/search?q=milk&maxPrice=5` | Search products by name/brand with optional price filter |
| `GET` | `/api/products/categories` | Get all product categories |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Returns `{ status: 'ok', timestamp }` |

---

## NLP Command Parser

The NLP processor (`client/src/utils/nlpProcessor.js`) parses voice transcripts into structured commands using regex pattern matching.

### How it works

1. Input transcript is matched against pattern groups in priority order: **CLEAR → REMOVE → SEARCH → CHECK → UNCHECK → ADD**
2. Each pattern group contains multiple regex objects with named capture group indices
3. Hindi patterns handle reversed word order (`item verb` vs `verb item`)
4. Extracted items are cleaned: articles removed, trailing prepositions stripped, unit words separated
5. Falls back to `ADD` intent if no other pattern matches

### Supported intents

| Intent | Returns |
|--------|---------|
| `ADD` | `{ intent, item, quantity, unit, raw }` |
| `REMOVE` | `{ intent, item, raw }` |
| `CLEAR` | `{ intent, raw }` |
| `CHECK` | `{ intent, item, raw }` |
| `UNCHECK` | `{ intent, item, raw }` |
| `SEARCH` | `{ intent, item, priceMax?, raw }` |

### Example parses

```
"Add 2 kg rice"           → { intent: 'ADD', item: 'rice', quantity: 2, unit: 'kg' }
"दो किलो चावल डालो"        → { intent: 'ADD', item: 'चावल', quantity: 2, unit: 'kg' }
"Remove bread"            → { intent: 'REMOVE', item: 'bread' }
"ब्रेड हटाओ"               → { intent: 'REMOVE', item: 'ब्रेड' }
"Clear list"              → { intent: 'CLEAR' }
"Find cheese under $5"    → { intent: 'SEARCH', item: 'cheese', priceMax: 5 }
"Got milk"                → { intent: 'CHECK', item: 'milk' }
```

---

## Internationalization (i18n)

All UI strings are centralized in `client/src/utils/i18n.js`.

### Adding a new language

1. Add a new key to the `translations` object (e.g., `'es-ES'`)
2. Copy all keys from `en-US` and translate them
3. Add the language to `SUPPORTED_LANGUAGES` in `client/src/utils/suggestions.js`
4. Add NLP patterns for the new language in `nlpProcessor.js`
5. Add category keywords in `server/controllers/shoppingListController.js`

### Using translations

```jsx
import { t, getCategoryName } from '../utils/i18n';

// Simple string
t(language, 'shoppingList')        // → "Shopping List" or "शॉपिंग लिस्ट"

// Function (parameterized)
t(language, 'added')('milk', 2)    // → 'Added "milk" × 2' or '"milk" × 2 जोड़ा गया'

// Category name
getCategoryName(language, 'dairy') // → "Dairy" or "डेयरी"
```

---

## Theme System

The app uses CSS custom properties with a `data-theme` attribute on the root element.

- **Dark theme** (default): Variables defined in `:root`
- **Light theme**: Variables overridden in `[data-theme="light"]`
- Theme preference persisted in `localStorage`

### Key CSS variables

| Variable | Dark | Light |
|----------|------|-------|
| `--bg-primary` | `#0a0e1a` | `#f0f2f5` |
| `--bg-glass` | `rgba(255,255,255,0.04)` | `rgba(255,255,255,0.7)` |
| `--text-primary` | `#f1f5f9` | `#1e293b` |
| `--accent-primary` | `#6366f1` | `#6366f1` |

---

## Data Models

### ShoppingList

```
{
  items: [{
    name: String (required, lowercase),
    quantity: Number (default: 1, min: 1),
    unit: String (nullable — "kg", "L", "pack", etc.),
    category: String (auto-detected — "dairy", "produce", etc.),
    checked: Boolean (default: false),
    addedAt: Date
  }],
  purchaseHistory: Map<String, Number>  // item name → purchase count
}
```

### Product

```
{
  name: String (indexed, text search),
  category: String (indexed),
  brand: String (default: "Generic"),
  price: Number,
  barcode: String,
  nutritionGrade: String (a–e),
  isOrganic: Boolean,
  tags: [String]
}
```

---

## Security

- **Input sanitization**: All user inputs are stripped of HTML tags, control characters, and limited to 200 characters on the backend
- **Quantity bounds**: Clamped to 1–9999 to prevent abuse
- **No raw user input in HTML**: React's JSX escaping prevents XSS on the frontend
- **Error boundary**: Catches and contains React rendering errors

---

## Browser Support

| Feature | Chrome | Edge | Safari | Firefox |
|---------|--------|------|--------|---------|
| Voice Recognition | Yes | Yes | Yes | No |
| Text-to-Speech | Yes | Yes | Yes | Yes |
| All other features | Yes | Yes | Yes | Yes |

Firefox does not support the Web Speech Recognition API. The app degrades gracefully — the manual text input and all other features still work.


