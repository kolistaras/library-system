const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { readDb, writeDb } = require('../utils/storage');

const router = express.Router();

function generateCardNumber(db) {
  const lastNumber = db.readers.length + 1;
  return `CH-${String(lastNumber).padStart(4, '0')}`;
}

// GET /api/readers - список читачів
router.get('/', (req, res) => {
  const db = readDb();
  const { q } = req.query;
  let readers = db.readers;

  if (q) {
    const query = q.toLowerCase();
    readers = readers.filter(
      (r) =>
        r.fullName.toLowerCase().includes(query) ||
        r.cardNumber.toLowerCase().includes(query)
    );
  }

  res.json(readers);
});

// GET /api/readers/:id
router.get('/:id', (req, res) => {
  const db = readDb();
  const reader = db.readers.find((r) => r.id === req.params.id);
  if (!reader) return res.status(404).json({ error: 'Читача не знайдено' });
  res.json(reader);
});

// POST /api/readers - реєстрація нового читача
router.post('/', (req, res) => {
  const { fullName, phone, email } = req.body;

  if (!fullName || !phone) {
    return res.status(400).json({ error: "Поля fullName та phone обов'язкові" });
  }

  const db = readDb();

  const newReader = {
    id: uuidv4(),
    fullName,
    phone,
    email: email || '',
    cardNumber: generateCardNumber(db),
    createdAt: new Date().toISOString(),
  };

  db.readers.push(newReader);
  writeDb(db);

  res.status(201).json(newReader);
});

// PUT /api/readers/:id
router.put('/:id', (req, res) => {
  const db = readDb();
  const index = db.readers.findIndex((r) => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Читача не знайдено' });

  const { fullName, phone, email } = req.body;
  db.readers[index] = {
    ...db.readers[index],
    fullName: fullName ?? db.readers[index].fullName,
    phone: phone ?? db.readers[index].phone,
    email: email ?? db.readers[index].email,
  };

  writeDb(db);
  res.json(db.readers[index]);
});

// DELETE /api/readers/:id
router.delete('/:id', (req, res) => {
  const db = readDb();
  const reader = db.readers.find((r) => r.id === req.params.id);
  if (!reader) return res.status(404).json({ error: 'Читача не знайдено' });

  const hasActiveLoans = db.loans.some(
    (l) => l.readerId === req.params.id && l.status === 'issued'
  );
  if (hasActiveLoans) {
    return res.status(400).json({
      error: 'Неможливо видалити читача, у якого є невиданні книги',
    });
  }

  db.readers = db.readers.filter((r) => r.id !== req.params.id);
  writeDb(db);
  res.status(204).send();
});

module.exports = router;
