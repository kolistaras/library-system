const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data', 'db.json');

// Просте синхронне читання/запис JSON-файлу.
// Для навчального проєкту такого підходу достатньо: обсяг даних
// невеликий, а конкурентний доступ до файлу не є критичним.

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
}

module.exports = { readDb, writeDb };
