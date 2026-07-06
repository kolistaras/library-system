import { useEffect, useState } from 'react';
import { api } from '../api';

const emptyForm = { fullName: '', phone: '', email: '' };

export default function Readers() {
  const [readers, setReaders] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = (q) => {
    api.getReaders(q).then(setReaders).catch((e) => setError(e.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e) => {
    setQuery(e.target.value);
    load(e.target.value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.createReader(form);
      setForm(emptyForm);
      setShowForm(false);
      load(query);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Видалити цього читача?')) return;
    try {
      await api.deleteReader(id);
      load(query);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Читачі</h1>
          <p className="muted">Список зареєстрованих читачів бібліотеки.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          + Зареєструвати читача
        </button>
      </div>

      <input
        className="input search-input"
        placeholder="Пошук за ПІБ або номером картки..."
        value={query}
        onChange={handleSearch}
      />

      {error && <div className="alert-error">{error}</div>}

      <table className="data-table">
        <thead>
          <tr>
            <th>№ картки</th>
            <th>ПІБ</th>
            <th>Телефон</th>
            <th>Email</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {readers.map((r) => (
            <tr key={r.id}>
              <td className="cell-muted">{r.cardNumber}</td>
              <td className="cell-strong">{r.fullName}</td>
              <td>{r.phone}</td>
              <td>{r.email || '—'}</td>
              <td className="cell-actions">
                <button className="btn-link btn-link-danger" onClick={() => handleDelete(r.id)}>
                  Видалити
                </button>
              </td>
            </tr>
          ))}
          {readers.length === 0 && (
            <tr>
              <td colSpan={5} className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                Читачів не знайдено
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Новий читач</h2>
            <form onSubmit={handleSubmit} className="form-grid">
              <label>
                ПІБ
                <input
                  className="input"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                />
              </label>
              <label>
                Телефон
                <input
                  className="input"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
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
