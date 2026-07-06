const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../utils/storage');

const router = express.Router();

const LOAN_PERIOD_DAYS = 14;

function enrich(loan, db) {
  const book = db.books.find((b) => b.id === loan.bookId);
  const reader = db.readers.find((r) => r.id === loan.readerId);
  const isOverdue =
    loan.status === 'issued' && new Date(loan.dueDate) < new Date();

  return {
    ...loan,
    bookTitle: book ? book.title : '(книгу видалено)',
    bookAuthor: book ? book.author : '',
    readerName: reader ? reader.fullName : '(читача видалено)',
    readerCard: reader ? reader.cardNumber : '',
    isOverdue,
  };
}

// GET /api/loans - історія видач, з фільтром ?status=issued|returned
router.get('/', (req, res) => {
  const db = readDb();
  const { status } = req.query;

  let loans = db.loans;
  if (status) {
    loans = loans.filter((l) => l.status === status);
  }

  const enriched = loans
    .map((l) => enrich(l, db))
    .sort((a, b) => new Date(b.issueDate) - new Date(a.issueDate));

  res.json(enriched);
});

// POST /api/loans - видача книги читачеві
router.post('/', (req, res) => {
  const { bookId, readerId } = req.body;

  if (!bookId || !readerId) {
    return res.status(400).json({ error: "Поля bookId та readerId обов'язкові" });
  }

  const db = readDb();
  const book = db.books.find((b) => b.id === bookId);
  const reader = db.readers.find((r) => r.id === readerId);

  if (!book) return res.status(404).json({ error: 'Книгу не знайдено' });
  if (!reader) return res.status(404).json({ error: 'Читача не знайдено' });

  if (book.availableCopies < 1) {
    return res.status(400).json({ error: 'Немає вільних екземплярів цієї книги' });
  }

  const issueDate = new Date();
  const dueDate = new Date(issueDate);
  dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);

  const newLoan = {
    id: uuidv4(),
    bookId,
    readerId,
    issueDate: issueDate.toISOString(),
    dueDate: dueDate.toISOString(),
    returnDate: null,
    status: 'issued',
  };

  book.availableCopies -= 1;
  db.loans.push(newLoan);
  writeDb(db);

  res.status(201).json(enrich(newLoan, db));
});

// POST /api/loans/:id/return - повернення книги
router.post('/:id/return', (req, res) => {
  const db = readDb();
  const loan = db.loans.find((l) => l.id === req.params.id);

  if (!loan) return res.status(404).json({ error: 'Запис про видачу не знайдено' });
  if (loan.status === 'returned') {
    return res.status(400).json({ error: 'Ця книга вже повернута' });
  }

  loan.status = 'returned';
  loan.returnDate = new Date().toISOString();

  const book = db.books.find((b) => b.id === loan.bookId);
  if (book) {
    book.availableCopies = Math.min(book.availableCopies + 1, book.totalCopies);
  }

  writeDb(db);
  res.json(enrich(loan, db));
});

// DELETE /api/loans/:id - видалити запис історії (лише для повернутих)
router.delete('/:id', (req, res) => {
  const db = readDb();
  const loan = db.loans.find((l) => l.id === req.params.id);

  if (!loan) return res.status(404).json({ error: 'Запис не знайдено' });
  if (loan.status === 'issued') {
    return res.status(400).json({ error: 'Не можна видалити активну видачу, спочатку поверніть книгу' });
  }

  db.loans = db.loans.filter((l) => l.id !== req.params.id);
  writeDb(db);
  res.status(204).send();
});

module.exports = router;
