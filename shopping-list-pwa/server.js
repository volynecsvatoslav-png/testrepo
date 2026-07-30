import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database file path
const DB_PATH = path.join(__dirname, 'shopping-data.json');

// Load data from file
const loadData = () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading data:', error);
  }
  return { lists: {} };
};

// Save data to file
const saveData = (data) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf8');
  } catch (error) {
    console.error('Error saving data:', error);
  }
};

// Initialize database file if not exists
if (!fs.existsSync(DB_PATH)) {
  saveData({ lists: {} });
}

// API Routes

// Get shopping list by key
app.get('/api/list/:key', (req, res) => {
  const { key } = req.params;
  const data = loadData();
  
  if (!data.lists[key]) {
    // Create new list if doesn't exist
    data.lists[key] = [];
    saveData(data);
  }
  
  res.json(data.lists[key]);
});

// Add item to list
app.post('/api/list/:key/items', (req, res) => {
  const { key } = req.params;
  const { name, inCart = false } = req.body;
  
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Item name is required' });
  }
  
  const data = loadData();
  
  if (!data.lists[key]) {
    data.lists[key] = [];
  }
  
  // Check if item already exists
  const existingItem = data.lists[key].find(item => 
    item.name.toLowerCase() === name.toLowerCase().trim()
  );
  
  if (existingItem) {
    return res.status(400).json({ error: 'Item already exists' });
  }
  
  const newItem = {
    id: uuidv4(),
    name: name.trim(),
    inCart,
    createdAt: new Date().toISOString()
  };
  
  data.lists[key].push(newItem);
  saveData(data);
  
  res.status(201).json(newItem);
});

// Update item in list
app.put('/api/list/:key/items/:itemId', (req, res) => {
  const { key, itemId } = req.params;
  const updates = req.body;
  
  const data = loadData();
  
  if (!data.lists[key]) {
    return res.status(404).json({ error: 'List not found' });
  }
  
  const itemIndex = data.lists[key].findIndex(item => item.id === itemId);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  
  // Update allowed fields
  if (updates.name !== undefined) {
    data.lists[key][itemIndex].name = updates.name;
  }
  if (updates.inCart !== undefined) {
    data.lists[key][itemIndex].inCart = updates.inCart;
  }
  
  saveData(data);
  res.json(data.lists[key][itemIndex]);
});

// Delete item from list
app.delete('/api/list/:key/items/:itemId', (req, res) => {
  const { key, itemId } = req.params;
  
  const data = loadData();
  
  if (!data.lists[key]) {
    return res.status(404).json({ error: 'List not found' });
  }
  
  const itemIndex = data.lists[key].findIndex(item => item.id === itemId);
  
  if (itemIndex === -1) {
    return res.status(404).json({ error: 'Item not found' });
  }
  
  const deletedItem = data.lists[key].splice(itemIndex, 1)[0];
  saveData(data);
  
  res.json({ message: 'Item deleted', item: deletedItem });
});

// Generate new share key
app.get('/api/generate-key', (req, res) => {
  const newKey = uuidv4();
  res.json({ key: newKey });
});

app.listen(PORT, () => {
  console.log(`🛒 Shopping List Server running on port ${PORT}`);
  console.log(`📦 Data stored in: ${DB_PATH}`);
});
