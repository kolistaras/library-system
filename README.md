# LibTrack — бібліотечна система обліку книг

Проста система обліку книг, читачів, видачі та повернення.
Бекенд: Node.js + Express, дані зберігаються локально у файлі `server/data/db.json` (без бази даних).
Фронтенд: React (Vite), звичайний CSS без UI-бібліотек.

## Структура проєкту

```
library-system/
├── server/                 # REST API
│   ├── data/db.json        # локальне сховище даних
│   ├── routes/              # books.js, readers.js, loans.js
│   ├── utils/storage.js     # читання/запис JSON-файлу
│   └── index.js             # точка входу сервера
└── client/                  # React-застосунок (Vite)
    └── src/
        ├── api.js           # звернення до REST API
        ├── components/      # Sidebar
        └── pages/           # Dashboard, Books, Readers, Loans, History
```

## Вимоги

- Node.js версії 18 або новіше (перевірити: `node -v`)
- npm (постачається разом з Node.js)

## Встановлення та запуск

Відкрийте два термінали — один для сервера, один для клієнта.

### 1. Сервер (REST API)

```bash
cd library-system/server
npm install
npm start
```

Сервер запуститься на `http://localhost:4000`.
Перевірити роботу: відкрити `http://localhost:4000/api/health` — має повернути `{"status":"ok"}`.

### 2. Клієнт (React)

```bash
cd library-system/client
npm install
npm run dev
```

Vite виведе адресу, зазвичай `http://localhost:5173`. Відкрийте її в браузері.

## Скидання даних

Щоб повернути демонстраційні дані (3 книги, 2 читачі), видаліть файл
`server/data/db.json` і перезапустіть сервер — файл буде відсутній,
тому перед першим запуском переконайтесь, що він на місці, або
збережіть копію оригінального файлу окремо (`db.example.json`), якщо
плануєте експериментувати з даними.

## Збірка клієнта для продакшену

```bash
cd library-system/client
npm run build
```

Готові статичні файли з'являться в `client/dist/` — їх можна розмістити
на будь-якому вебсервері. Не забудьте змінити адресу API в `src/api.js`
(`API_URL`), якщо сервер розгортається на іншому домені чи порту.

## Основні маршрути API

| Метод  | Маршрут                | Опис                                  |
|--------|-------------------------|----------------------------------------|
| GET    | /api/books              | список книг (підтримує `?q=пошук`)     |
| POST   | /api/books              | додати книгу                           |
| PUT    | /api/books/:id          | редагувати книгу                       |
| DELETE | /api/books/:id          | видалити книгу                         |
| GET    | /api/readers            | список читачів                         |
| POST   | /api/readers            | зареєструвати читача                   |
| DELETE | /api/readers/:id        | видалити читача                        |
| GET    | /api/loans              | історія видач (`?status=issued/returned`) |
| POST   | /api/loans              | видати книгу                           |
| POST   | /api/loans/:id/return   | повернути книгу                        |
| GET    | /api/stats              | зведена статистика                     |
