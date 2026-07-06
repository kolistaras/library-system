const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../utils/storage');

const router = express.Router();

// GET /api/books - список усіх книг (з можливістю пошуку через ?q=)
router.get('/', (req, res) => {
  const db = readDb();
  const { q } = req.query;
  let books = db.books;

  if (q) {
    const query = q.toLowerCase();
    books = books.filter(
      (b) =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.isbn.toLowerCase().includes(query)
    );
  }

  res.json(books);
});

// GET /api/books/:id - деталі однієї книги
router.get('/:id', (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Книгу не знайдено' });
  res.json(book);
});

// POST /api/books - додавання нової книги
router.post('/', (req, res) => {
  const { title, author, isbn, genre, year, totalCopies } = req.body;

  if (!title || !author || !isbn || !totalCopies) {
    return res.status(400).json({
      error: 'Поля title, author, isbn та totalCopies є обовʼязковими',
    });
  }

  const db = readDb();

  const duplicate = db.books.find((b) => b.isbn === isbn);
  if (duplicate) {
    return res.status(409).json({ error: 'Книга з таким ISBN вже існує' });
  }

  const newBook = {
    id: uuidv4(),
    title,
    author,
    isbn,
    genre: genre || 'Без категорії',
    year: year || null,
    totalCopies: Number(totalCopies),
    availableCopies: Number(totalCopies),
    createdAt: new Date().toISOString(),
  };

  db.books.push(newBook);
  writeDb(db);

  res.status(201).json(newBook);
});

// PUT /api/books/:id - редагування книги
router.put('/:id', (req, res) => {
  const db = readDb();
  const index = db.books.findIndex((b) => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Книгу не знайдено' });

  const { title, author, isbn, genre, year, totalCopies } = req.body;
  const book = db.books[index];

  const issuedCount = book.totalCopies - book.availableCopies;
  const newTotal = totalCopies !== undefined ? Number(totalCopies) : book.totalCopies;

  if (newTotal < issuedCount) {
    return res.status(400).json({
      error: `Не можна встановити кількість екземплярів менше ніж ${issuedCount} (стільки зараз на руках у читачів)`,
    });
  }

  db.books[index] = {
    ...book,
    title: title ?? book.title,
    author: author ?? book.author,
    isbn: isbn ?? book.isbn,
    genre: genre ?? book.genre,
    year: year ?? book.year,
    totalCopies: newTotal,
    availableCopies: newTotal - issuedCount,
  };

  writeDb(db);
  res.json(db.books[index]);
});

// DELETE /api/books/:id - видалення книги
router.delete('/:id', (req, res) => {
  const db = readDb();
  const book = db.books.find((b) => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Книгу не знайдено' });

  const hasActiveLoans = db.loans.some(
    (l) => l.bookId === req.params.id && l.status === 'issued'
  );
  if (hasActiveLoans) {
    return res.status(400).json({
      error: 'Неможливо видалити книгу, яка зараз видана читачам',
    });
  }

  db.books = db.books.filter((b) => b.id !== req.params.id);
  writeDb(db);
  res.status(204).send();
});

module.exports = router;
