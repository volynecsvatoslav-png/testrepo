#!/bin/bash

echo "🛒 Запуск Списка покупок с синхронизацией"
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  Файл .env не найден!"
    echo "Создайте файл .env с содержимым:"
    echo "VITE_API_URL=http://localhost:3001"
    echo ""
    echo "Или для использования с туннелем (ngrok/tuna):"
    echo "VITE_API_URL=https://ваш-туннель-url.ngrok.io"
    echo ""
fi

# Start server in background
echo "📦 Запуск сервера базы данных..."
node server.js &
SERVER_PID=$!
sleep 2

# Check if server started successfully
if ps -p $SERVER_PID > /dev/null; then
    echo "✅ Сервер запущен на порту 3001"
else
    echo "❌ Ошибка запуска сервера"
    exit 1
fi

echo ""
echo "🌐 Теперь в другом терминале запустите туннель:"
echo "   ngrok http 3001"
echo "   или"
echo "   tuna http 3001"
echo ""
echo "📱 Затем обновите .env файл с URL туннеля и запустите:"
echo "   npm run dev"
echo ""
echo "💾 Данные сохраняются в файле: shopping-data.json"
echo ""
echo "Чтобы остановить сервер, нажмите Ctrl+C"
echo ""

# Wait for interrupt
trap "kill $SERVER_PID 2>/dev/null; exit" INT TERM EXIT

wait $SERVER_PID
