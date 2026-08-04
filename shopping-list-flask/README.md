# Список покупок на Flask + JS + CSS

Приложение "Список покупок" с возможностью совместного использования по ссылке.

## Стек технологий

- **Backend**: Python Flask
- **Frontend**: Vanilla JavaScript
- **Styles**: CSS3
- **Data Storage**: JSON file

## Установка и запуск

1. Установите зависимости:
```bash
pip install -r requirements.txt
```

2. Запустите сервер:
```bash
python app.py
```

3. Откройте в браузере: `http://localhost:3001`

## Функционал

- Создание списка покупок с уникальным ключом
- Добавление товаров в список
- Перемещение товаров в корзину
- Удаление товаров
- Совместный доступ по ссылке
- Поиск по списку
- Адаптивный дизайн
- Тёмная тема (автоматически)

## Структура проекта

```
shopping-list-flask/
├── app.py                 # Flask backend
├── requirements.txt       # Python зависимости
├── shopping-data.json     # База данных (JSON)
├── templates/
│   └── index.html        # HTML шаблон
└── static/
    ├── css/
    │   ├── index.css     # Основные стили
    │   └── app.css       # Стили приложения
    ├── js/
    │   └── app.js        # Логика приложения
    ├── favicon.svg       # Иконка
    ├── icons.svg         # SVG иконки
    ├── manifest.json     # PWA манифест
    └── sw.js             # Service Worker
```

## API Endpoints

- `GET /api/list/<key>` - Получить список по ключу
- `POST /api/list/<key>/items` - Добавить товар
- `PUT /api/list/<key>/items/<id>` - Обновить товар
- `DELETE /api/list/<key>/items/<id>` - Удалить товар
- `GET /api/generate-key` - Сгенерировать новый ключ
