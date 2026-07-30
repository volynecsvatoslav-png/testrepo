# Shopping List PWA with Real-Time Sync

A Progressive Web App (PWA) for managing shopping lists that can be shared with anyone using a real backend server with SQLite-like JSON storage.

## Features

- **Real-Time Sync**: All users with the same link see the same data instantly
- **Shopping List**: View and manage your shopping list items
- **Cart**: Move items to cart when you add them to your physical cart
- **Live Search**: Search for items or create new ones directly from the search box
- **Share via Link**: Share your shopping list with anyone using a unique key in the URL
- **PWA Support**: Install on your device and use offline
- **Responsive Design**: Works on mobile and desktop

## Quick Start with Tunnel (ngrok/tuna)

### Option 1: Using the start script

```bash
chmod +x start.sh
./start.sh
```

Then in another terminal:
```bash
ngrok http 3001
# or
tuna http 3001
```

### Option 2: Manual setup

#### 1. Start the backend server

```bash
npm run server
```

This starts a Node.js server on port 3001 with a JSON-based database.

#### 2. Create a tunnel

In a **second terminal**, create a tunnel to expose your local server:

```bash
# Using ngrok
ngrok http 3001

# OR using tuna
tuna http 3001
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io` or `https://xyz.tuna.me`)

#### 3. Configure the frontend

Create a `.env` file in the project root:

```
VITE_API_URL=https://your-tunnel-url.ngrok.io
```

#### 4. Start the frontend

In a **third terminal**:

```bash
npm run dev
```

#### 5. Share your list!

1. Open the app in your browser
2. Add items to your list
3. Click "🔗 Поделиться списком" to copy the shareable link
4. Send the link to anyone
5. **They will see YOUR list in real-time!** ✨

## How It Works

The app now uses a **real backend server** instead of local storage:

- Data is stored in `shopping-data.json` on your computer
- Each shopping list has a unique UUID key
- When someone opens your link, they connect to YOUR server via the tunnel
- All changes sync in real-time through the API

## Important Notes

⚠️ **Keep these running:**
- The backend server (`npm run server`) must stay running
- The tunnel (ngrok/tuna) must stay active
- Anyone with the link can view AND modify your list

💾 **Data persistence:**
- All data is saved to `shopping-data.json`
- Data persists across restarts
- Backup this file to save your lists

## API Endpoints

- `GET /api/generate-key` - Generate a new unique list key
- `GET /api/list/:key` - Get all items for a list
- `POST /api/list/:key/items` - Add a new item
- `PUT /api/list/:key/items/:itemId` - Update an item (e.g., move to cart)
- `DELETE /api/list/:key/items/:itemId` - Delete an item

## Technology Stack

- **Frontend**: React (Vite)
- **Backend**: Node.js with Express
- **Database**: JSON file (shopping-data.json)
- **PWA**: Service Worker for offline support
- **Styling**: CSS Variables

## Development

```bash
# Install dependencies
npm install

# Run backend server only
npm run server

# Run frontend only (requires .env with API URL)
npm run dev

# Build for production
npm run build
```
