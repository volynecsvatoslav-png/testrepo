// API Configuration
const API_BASE_URL = '';

// State
let items = [];
let searchTerm = '';
let activeTab = 'list'; // 'list' or 'cart'
let shareKey = '';
let isLoading = true;
let showToast = false;
let toastMessage = '';

// Display toast notification
function displayToast(message) {
  toastMessage = message;
  showToast = true;
  render();
  setTimeout(() => {
    showToast = false;
    render();
  }, 3000);
}

// Load items from server
async function loadItems() {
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
    
    shareKey = keyFromUrl;
    
    // Fetch items from server
    const response = await fetch(`${API_BASE_URL}/api/list/${keyFromUrl}`);
    if (response.ok) {
      const loadedItems = await response.json();
      items = loadedItems;
    }
  } catch (error) {
    console.error('Error loading items:', error);
    displayToast('Error connecting to server. Make sure the server is running.');
  } finally {
    isLoading = false;
    render();
  }
}

// Filter items based on search and tab
function getFilteredItems() {
  return items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeTab === 'list') {
      return matchesSearch && !item.inCart;
    } else {
      return matchesSearch && item.inCart;
    }
  });
}

// Add to cart
async function addToCart(item) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inCart: true })
    });
    if (response.ok) {
      const updatedItem = { ...item, inCart: true };
      items = items.map(i => i.id === item.id ? updatedItem : i);
      displayToast(`${item.name} добавлен в корзину!`);
      render();
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    displayToast('Error updating item');
  }
}

// Remove from cart
async function removeFromCart(item) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inCart: false })
    });
    if (response.ok) {
      const updatedItem = { ...item, inCart: false };
      items = items.map(i => i.id === item.id ? updatedItem : i);
      displayToast(`${item.name} удалён из корзины`);
      render();
    }
  } catch (error) {
    console.error('Error removing from cart:', error);
    displayToast('Error updating item');
  }
}

// Delete item completely
async function deleteItemCompletely(id) {
  const itemToDelete = items.find(i => i.id === id);
  try {
    const response = await fetch(`${API_BASE_URL}/api/list/${shareKey}/items/${id}`, {
      method: 'DELETE'
    });
    if (response.ok) {
      items = items.filter(i => i.id !== id);
      if (itemToDelete) {
        displayToast(`${itemToDelete.name} удалён`);
      }
      render();
    }
  } catch (error) {
    console.error('Error deleting item:', error);
    displayToast('Error deleting item');
  }
}

// Add new item
async function handleAddItem(itemName) {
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
      items = [...items, newItem];
      searchTerm = '';
      displayToast(`${itemName} добавлен в список!`);
      render();
    } else if (response.status === 400) {
      const errorData = await response.json();
      displayToast(errorData.error || 'Ошибка добавления');
    }
  } catch (error) {
    console.error('Error adding item:', error);
    displayToast('Error adding item');
  }
}

// Share link
function getShareLink() {
  return `${window.location.origin}${window.location.pathname}?key=${shareKey}`;
}

function copyShareLink() {
  navigator.clipboard.writeText(getShareLink());
  displayToast('Ссылка скопирована в буфер обмена!');
}

// Render functions
function renderLoading() {
  return `
    <div class="app">
      <div class="loading-container">
        <div class="loading-spinner"></div>
        <p>Загрузка вашего списка покупок...</p>
      </div>
    </div>
  `;
}

function renderApp() {
  const filteredItems = getFilteredItems();
  const listCount = items.filter(i => !i.inCart).length;
  const cartCount = items.filter(i => i.inCart).length;
  const shareLink = getShareLink();

  return `
    <div class="app">
      <header class="header">
        <h1>🛒 Список покупок</h1>
        <button class="share-btn" onclick="copyShareLink()">
          🔗 Поделиться списком
        </button>
      </header>

      <div class="tabs">
        <button 
          class="tab ${activeTab === 'list' ? 'active' : ''}"
          onclick="setActiveTab('list')"
        >
          📋 Список покупок (${listCount})
        </button>
        <button 
          class="tab ${activeTab === 'cart' ? 'active' : ''}"
          onclick="setActiveTab('cart')"
        >
          🛍️ Корзина (${cartCount})
        </button>
      </div>

      <div class="search-container">
        <input
          type="text"
          class="search-input"
          placeholder="${activeTab === 'list' ? 'Найти или добавить новый товар...' : 'Найти в корзине...'}"
          value="${searchTerm}"
          oninput="handleSearchInput(this.value)"
        />
        ${activeTab === 'list' && searchTerm ? `
          <button 
            class="add-btn"
            onclick="handleAddItem('${searchTerm.replace(/'/g, "\\'")}')"
          >
            + Добавить
          </button>
        ` : ''}
      </div>

      <div class="items-list">
        ${filteredItems.length === 0 ? `
          <p class="empty-message">
            ${activeTab === 'list' 
              ? (searchTerm ? 'Нет совпадений. Введите название, чтобы добавить новый товар!' : 'Ваш список покупок пуст!')
              : 'Ваша корзина пуста!'}
          </p>
        ` : `
          ${filteredItems.map(item => `
            <div class="item">
              <span class="item-name">${escapeHtml(item.name)}</span>
              <div class="item-actions">
                ${activeTab === 'list' ? `
                  <button class="action-btn add-to-cart" onclick="addToCartById('${item.id}')">
                    ➕
                  </button>
                ` : `
                  <button class="action-btn remove-from-cart" onclick="removeFromCartById('${item.id}')">
                    ➖
                  </button>
                  <button class="action-btn delete" onclick="deleteItemById('${item.id}')">
                    🗑️
                  </button>
                `}
              </div>
            </div>
          `).join('')}
        `}
      </div>

      <div class="share-info">
        <small>Поделитесь этой ссылкой: ${shareLink.substring(0, 50)}...</small>
      </div>

      ${showToast ? `
        <div class="toast-notification">
          ${escapeHtml(toastMessage)}
        </div>
      ` : ''}
    </div>
  `;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function render() {
  const root = document.getElementById('root');
  if (isLoading) {
    root.innerHTML = renderLoading();
  } else {
    root.innerHTML = renderApp();
  }
}

// Event handlers (exposed to global scope for onclick attributes)
window.setActiveTab = function(tab) {
  activeTab = tab;
  render();
};

window.handleSearchInput = function(value) {
  searchTerm = value;
  render();
};

window.addToCartById = function(id) {
  const item = items.find(i => i.id === id);
  if (item) addToCart(item);
};

window.removeFromCartById = function(id) {
  const item = items.find(i => i.id === id);
  if (item) removeFromCart(item);
};

window.deleteItemById = function(id) {
  deleteItemCompletely(id);
};

window.handleAddItem = handleAddItem;
window.copyShareLink = copyShareLink;

// Initialize app
loadItems();
