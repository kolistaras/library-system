import { useEffect, useState } from 'react';
import { api } from '../api';

const emptyForm = { title: '', author: '', isbn: '', genre: '', year: '', totalCopies: 1 };

export default function Books() {
  const [books, setBooks] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = (q) => {
    api.getBooks(q).then(setBooks).catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    load(value);
  };

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError('');
  };

  const openEdit = (book) => {
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      genre: book.genre,
      year: book.year || '',
      totalCopies: book.totalCopies,
    });
    setEditingId(book.id);
    setShowForm(true);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api.updateBook(editingId, form);
      } else {
        await api.createBook(form);
      }
      setShowForm(false);
      load(query);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цю книгу з каталогу?')) return;
    try {
      await api.deleteBook(id);
      load(query);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Облік книг</h1>
          <p className="muted">Каталог книжкового фонду бібліотеки.</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          + Додати книгу
        </button>
      </div>

      <input
        className="input search-input"
        placeholder="Пошук за назвою, автором або ISBN..."
        value={query}
        onChange={handleSearch}
      />

      {error && <div className="alert-error">{error}</div>}

      <table className="data-table">
        <thead>
          <tr>
            <th>Назва</th>
            <th>Автор</th>
            <th>ISBN</th>
            <th>Жанр</th>
            <th>Рік</th>
            <th>Наявно / Усього</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {books.map((b) => (
            <tr key={b.id}>
              <td className="cell-strong">{b.title}</td>
              <td>{b.author}</td>
              <td className="cell-muted">{b.isbn}</td>
              <td>{b.genre}</td>
              <td>{b.year || '—'}</td>
              <td>
                <span
                  className={`badge ${b.availableCopies === 0 ? 'badge-red' : 'badge-green'}`}
                >
                  {b.availableCopies} / {b.totalCopies}
                </span>
              </td>
              <td className="cell-actions">
                <button className="btn-link" onClick={() => openEdit(b)}>
                  Редагувати
                </button>
                <button className="btn-link btn-link-danger" onClick={() => handleDelete(b.id)}>
                  Видалити
                </button>
              </td>
            </tr>
          ))}
          {books.length === 0 && (
            <tr>
              <td colSpan={7} className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                Книг не знайдено
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>{editingId ? 'Редагування книги' : 'Нова книга'}</h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <label>
                Назва
                <input
                  className="input"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </label>
              <label>
                Автор
                <input
                  className="input"
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                />
              </label>
              <label>
                ISBN
                <input
                  className="input"
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                />
              </label>
              <label>
                Жанр
                <input
                  className="input"
                  value={form.genre}
                  onChange={(e) => setForm({ ...form, genre: e.target.value })}
                />
              </label>
              <label>
                Рік видання
                <input
                  className="input"
                  type="number"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                />
              </label>
              <label>
                Кількість екземплярів
                <input
                  className="input"
                  type="number"
                  min={1}
                  required
                  value={form.totalCopies}
                  onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
                />
              </label>

              {error && <div className="alert-error">{error}</div>}

              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>
                  Скасувати
                </button>
                <button type="submit" className="btn btn-primary">
                  Зберегти
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
