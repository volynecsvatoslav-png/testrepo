from flask import Flask, request, jsonify, send_from_directory
import json
import os
import uuid
from datetime import datetime

app = Flask(__name__, static_folder='static', static_url_path='')

# Database file path
DB_PATH = os.path.join(os.path.dirname(__file__), 'shopping-data.json')

# Load data from file
def load_data():
    try:
        if os.path.exists(DB_PATH):
            with open(DB_PATH, 'r', encoding='utf-8') as f:
                return json.load(f)
    except Exception as error:
        print(f'Error loading data: {error}')
    return {'lists': {}}

# Save data to file
def save_data(data):
    try:
        with open(DB_PATH, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
    except Exception as error:
        print(f'Error saving data: {error}')

# Initialize database file if not exists
if not os.path.exists(DB_PATH):
    save_data({'lists': {}})

# Serve index.html for root route
@app.route('/')
def serve_index():
    return send_from_directory('templates', 'index.html')

# Serve static files
@app.route('/static/<path:path>')
def serve_static(path):
    return send_from_directory('static', path)

# API Routes

# Get shopping list by key
@app.route('/api/list/<key>', methods=['GET'])
def get_list(key):
    data = load_data()
    
    if key not in data['lists']:
        # Create new list if doesn't exist
        data['lists'][key] = []
        save_data(data)
    
    return jsonify(data['lists'][key])

# Add item to list
@app.route('/api/list/<key>/items', methods=['POST'])
def add_item(key):
    body = request.get_json()
    name = body.get('name')
    in_cart = body.get('inCart', False)
    
    if not name or not name.strip():
        return jsonify({'error': 'Item name is required'}), 400
    
    data = load_data()
    
    if key not in data['lists']:
        data['lists'][key] = []
    
    # Check if item already exists
    existing_item = next((item for item in data['lists'][key] 
                         if item['name'].lower() == name.lower().strip()), None)
    
    if existing_item:
        return jsonify({'error': 'Item already exists'}), 400
    
    new_item = {
        'id': str(uuid.uuid4()),
        'name': name.strip(),
        'inCart': in_cart,
        'createdAt': datetime.utcnow().isoformat() + 'Z'
    }
    
    data['lists'][key].append(new_item)
    save_data(data)
    
    return jsonify(new_item), 201

# Update item in list
@app.route('/api/list/<key>/items/<item_id>', methods=['PUT'])
def update_item(key, item_id):
    body = request.get_json()
    
    data = load_data()
    
    if key not in data['lists']:
        return jsonify({'error': 'List not found'}), 404
    
    item_index = next((i for i, item in enumerate(data['lists'][key]) 
                       if item['id'] == item_id), -1)
    
    if item_index == -1:
        return jsonify({'error': 'Item not found'}), 404
    
    # Update allowed fields
    if 'name' in body:
        data['lists'][key][item_index]['name'] = body['name']
    if 'inCart' in body:
        data['lists'][key][item_index]['inCart'] = body['inCart']
    
    save_data(data)
    return jsonify(data['lists'][key][item_index])

# Delete item from list
@app.route('/api/list/<key>/items/<item_id>', methods=['DELETE'])
def delete_item(key, item_id):
    data = load_data()
    
    if key not in data['lists']:
        return jsonify({'error': 'List not found'}), 404
    
    item_index = next((i for i, item in enumerate(data['lists'][key]) 
                       if item['id'] == item_id), -1)
    
    if item_index == -1:
        return jsonify({'error': 'Item not found'}), 404
    
    deleted_item = data['lists'][key].pop(item_index)
    save_data(data)
    
    return jsonify({'message': 'Item deleted', 'item': deleted_item})

# Generate new share key
@app.route('/api/generate-key', methods=['GET'])
def generate_key():
    new_key = str(uuid.uuid4())
    return jsonify({'key': new_key})

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 3001))
    app.run(host='0.0.0.0', port=port, debug=False)
