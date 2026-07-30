# Shopping List PWA

A Progressive Web App (PWA) for managing shopping lists that can be shared with anyone who has the link.

## Features

- **Shopping List**: View and manage your shopping list items
- **Cart**: Move items to cart when you add them to your physical cart
- **Live Search**: Search for items or create new ones directly from the search box
- **Share via Link**: Share your shopping list with anyone using a unique key in the URL
- **PWA Support**: Install on your device and use offline
- **Responsive Design**: Works on mobile and desktop

## Getting Started

### Development

```bash
cd shopping-list-pwa
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

## Usage

1. Open the app in your browser
2. Add items to your shopping list by typing in the search box and clicking "+ Add"
3. Click the ➕ button to add an item to your cart
4. Switch to the "Cart" tab to see items in your cart
5. Click ➖ to remove an item from cart (back to shopping list)
6. Click 🗑️ to delete an item completely
7. Click "🔗 Share List" to copy the shareable link

## Sharing

The app generates a unique key for each shopping list. Share the URL with anyone, and they'll see the same shopping list (stored locally in their browser).

## Technology Stack

- React (Vite)
- IndexedDB for local storage
- Service Worker for PWA functionality
- CSS Variables for theming

## PWA Features

- Offline support
- Installable on home screen
- Fast loading with cached assets
