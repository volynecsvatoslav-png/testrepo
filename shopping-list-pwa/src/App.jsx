import { useState, useEffect } from 'react'
import './App.css'

// API Configuration - change this to your server URL when running with tunnel
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' or 'cart'
  const [shareKey, setShareKey] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Load items from server on mount
  useEffect(() => {
    const loadItems = async () => {
      try {
        // Get key from URL
        const urlParams = new URLSearchParams(window.location.search);
        let keyFromUrl = urlParams.get('key');
        
        if (!keyFromUrl) {
          // Generate new key if none exists
          const response = await fetch(`${API_BASE_URL}/api/generate-key`);
          const data = await response.json();
          keyFromUrl = data.key;
          window.history.replaceState({}, '', `?key=${keyFromUrl}`);
        }
        
        setShareKey(keyFromUrl);
        
        // Fetch items from server
        const response = await fetch(`${API_BASE_URL}/api/list/${keyFromUrl}`);
        if (response.ok) {
          const loadedItems = await response.json();
          setItems(loadedItems);
        }
      } catch (error) {
        console.error('Error loading items:', error);
        displayToast('Error connecting to server. Make sure the server is running.');
      } finally {
        setIsLoading(false);
      }
    };
    loadItems();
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
    try {
      const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inCart: true })
      });
      if (response.ok) {
        setItems(items.map(i => i.id === item.id ? updatedItem : i));
        displayToast(`${item.name} добавлен в корзину!`);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      displayToast('Error updating item');
    }
  };

  // Remove from cart
  const removeFromCart = async (item) => {
    const updatedItem = { ...item, inCart: false };
    try {
      const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inCart: false })
      });
      if (response.ok) {
        setItems(items.map(i => i.id === item.id ? updatedItem : i));
        displayToast(`${item.name} удалён из корзины`);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      displayToast('Error updating item');
    }
  };

  // Delete item completely
  const deleteItemCompletely = async (id) => {
    const itemToDelete = items.find(i => i.id === id);
    try {
      const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        setItems(items.filter(i => i.id !== id));
        if (itemToDelete) {
          displayToast(`${itemToDelete.name} удалён`);
        }
      }
    } catch (error) {
      console.error('Error deleting item:', error);
      displayToast('Error deleting item');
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

    try {
      const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: itemName.trim(), inCart: false })
      });
      
      if (response.ok) {
        const newItem = await response.json();
        setItems([...items, newItem]);
        setSearchTerm('');
        displayToast(`${itemName} добавлен в список!`);
      } else if (response.status === 400) {
        const errorData = await response.json();
        displayToast(errorData.error || 'Ошибка добавления');
      }
    } catch (error) {
      console.error('Error adding item:', error);
      displayToast('Error adding item');
    }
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
