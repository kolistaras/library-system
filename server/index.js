const express = require('express');
const cors = require('cors');
const { readDb } = require('./utils/storage');

const booksRouter = require('./routes/books');
const readersRouter = require('./routes/readers');
const loansRouter = require('./routes/loans');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

// Просте логування запитів для зручності налагодження під час розробки
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

app.use('/api/books', booksRouter);
app.use('/api/readers', readersRouter);
app.use('/api/loans', loansRouter);

// GET /api/stats - загальна статистика для головної панелі
app.get('/api/stats', (req, res) => {
  const db = readDb();
  const issuedLoans = db.loans.filter((l) => l.status === 'issued');
  const overdueLoans = issuedLoans.filter((l) => new Date(l.dueDate) < new Date());
  const totalCopies = db.books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = db.books.reduce((sum, b) => sum + b.availableCopies, 0);

  res.json({
    totalBooks: db.books.length,
    totalCopies,
    availableCopies,
    totalReaders: db.readers.length,
    issuedCount: issuedLoans.length,
    overdueCount: overdueLoans.length,
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Обробка неіснуючих маршрутів
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не знайдено' });
});

// Централізований обробник помилок
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => {
  console.log(`Library API запущено на порту ${PORT}`);
});
