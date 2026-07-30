import { useState, useEffect } from 'react'
import './App.css'

// Database helper using IndexedDB
const DB_NAME = 'ShoppingListDB';
const DB_VERSION = 1;
const STORE_NAME = 'shoppingList';

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const getAllItems = async () => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const addItem = async (item) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(item);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const updateItem = async (item) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(item);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const deleteItem = async (id) => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

function App() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'cart'
  const [shareKey, setShareKey] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Load items on mount
  useEffect(() => {
    const loadItems = async () => {
      try {
        const loadedItems = await getAllItems();
        setItems(loadedItems);
      } catch (error) {
        console.error('Error loading items:', error);
        displayToast('Error loading items');
      } finally {
        setIsLoading(false);
      }
    };
    loadItems();

    // Generate or get share key from URL
    const urlParams = new URLSearchParams(window.location.search);
    const keyFromUrl = urlParams.get('key');
    if (keyFromUrl) {
      setShareKey(keyFromUrl);
    } else {
      const newKey = Math.random().toString(36).substring(2, 15);
      setShareKey(newKey);
      window.history.replaceState({}, '', `?key=${newKey}`);
    }
  }, []);

  // Display toast notification
  const displayToast = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Filter items based on search and tab
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'list') {
      return matchesSearch && !item.inCart;
    } else {
      return matchesSearch && item.inCart;
    }
  });

  // Add to cart
  const addToCart = async (item) => {
    const updatedItem = { ...item, inCart: true };
    await updateItem(updatedItem);
    setItems(items.map(i => i.id === item.id ? updatedItem : i));
    displayToast(`${item.name} добавлен в корзину!`);
  };

  // Remove from cart
  const removeFromCart = async (item) => {
    const updatedItem = { ...item, inCart: false };
    await updateItem(updatedItem);
    setItems(items.map(i => i.id === item.id ? updatedItem : i));
    displayToast(`${item.name} удалён из корзины`);
  };

  // Delete item completely
  const deleteItemCompletely = async (id) => {
    const itemToDelete = items.find(i => i.id === id);
    await deleteItem(id);
    setItems(items.filter(i => i.id !== id));
    if (itemToDelete) {
      displayToast(`${itemToDelete.name} удалён`);
    }
  };

  // Add new item
  const handleAddItem = async (itemName) => {
    if (!itemName.trim()) return;
    
    // Check if item already exists
    const existingItem = items.find(item => item.name.toLowerCase() === itemName.toLowerCase());
    if (existingItem) {
      displayToast('Этот товар уже существует!');
      return;
    }

    const newItem = {
      name: itemName.trim(),
      inCart: false,
      createdAt: new Date().toISOString()
    };
    
    const id = await addItem(newItem);
    setItems([...items, { ...newItem, id }]);
    setSearchTerm('');
    displayToast(`${itemName} добавлен в список!`);
  };

  // Share link
  const shareLink = `${window.location.origin}${window.location.pathname}?key=${shareKey}`;
  const copyShareLink = () => {
    navigator.clipboard.writeText(shareLink);
    displayToast('Ссылка скопирована в буфер обмена!');
  };

  if (isLoading) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Загрузка вашего списка покупок...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <h1>🛒 Список покупок</h1>
        <button className="share-btn" onClick={copyShareLink}>
          🔗 Поделиться списком
        </button>
      </header>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          📋 Список покупок ({items.filter(i => !i.inCart).length})
        </button>
        <button 
          className={`tab ${activeTab === 'cart' ? 'active' : ''}`}
          onClick={() => setActiveTab('cart')}
        >
          🛍️ Корзина ({items.filter(i => i.inCart).length})
        </button>
      </div>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder={activeTab === 'list' ? "Найти или добавить новый товар..." : "Найти в корзине..."}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {activeTab === 'list' && searchTerm && (
          <button 
            className="add-btn"
            onClick={() => handleAddItem(searchTerm)}
          >
            + Добавить
          </button>
        )}
      </div>

      <div className="items-list">
        {filteredItems.length === 0 ? (
          <p className="empty-message">
            {activeTab === 'list' 
              ? (searchTerm ? 'Нет совпадений. Введите название, чтобы добавить новый товар!' : 'Ваш список покупок пуст!')
              : 'Ваша корзина пуста!'}
          </p>
        ) : (
          filteredItems.map(item => (
            <div key={item.id} className="item">
              <span className="item-name">{item.name}</span>
              <div className="item-actions">
                {activeTab === 'list' ? (
                  <button className="action-btn add-to-cart" onClick={() => addToCart(item)}>
                    ➕
                  </button>
                ) : (
                  <>
                    <button className="action-btn remove-from-cart" onClick={() => removeFromCart(item)}>
                      ➖
                    </button>
                    <button className="action-btn delete" onClick={() => deleteItemCompletely(item.id)}>
                      🗑️
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="share-info">
        <small>Поделитесь этой ссылкой: {shareLink.substring(0, 50)}...</small>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          {toastMessage}
        </div>
      )}
    </div>
  )
}

export default App
