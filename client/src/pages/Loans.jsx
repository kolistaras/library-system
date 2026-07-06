import { useEffect, useState } from 'react';
import { api } from '../api';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('uk-UA');
}

export default function Loans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [readers, setReaders] = useState([]);
  const [bookId, setBookId] = useState('');
  const [readerId, setReaderId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const load = () => {
    api.getLoans('issued').then(setLoans);
    api.getBooks().then(setBooks);
    api.getReaders().then(setReaders);
  };

  useEffect(() => {
    load();
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!bookId || !readerId) {
      setError('Оберіть книгу та читача');
      return;
    }
    try {
      await api.issueLoan({ bookId, readerId });
      setMessage('Книгу успішно видано');
      setBookId('');
      setReaderId('');
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReturn = async (id) => {
    try {
      await api.returnLoan(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h1>Видача книг</h1>
      <p className="muted">Оформлення видачі книги читачеві та реєстрація повернення.</p>

      <div className="panel">
        <h2>Видати книгу</h2>
        <form onSubmit={handleIssue} className="form-row">
          <select className="input" value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Оберіть книгу...</option>
            {books
              .filter((b) => b.availableCopies > 0)
              .map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title} — {b.author} (доступно: {b.availableCopies})
                </option>
              ))}
          </select>

          <select className="input" value={readerId} onChange={(e) => setReaderId(e.target.value)}>
            <option value="">Оберіть читача...</option>
            {readers.map((r) => (
              <option key={r.id} value={r.id}>
                {r.fullName} ({r.cardNumber})
              </option>
            ))}
          </select>

          <button type="submit" className="btn btn-primary">
            Видати
          </button>
        </form>
        {error && <div className="alert-error">{error}</div>}
        {message && <div className="alert-success">{message}</div>}
      </div>

      <h2 className="section-title">Активні видачі ({loans.length})</h2>
      <table className="data-table">
        <thead>
          <tr>
            <th>Книга</th>
            <th>Читач</th>
            <th>Дата видачі</th>
            <th>Повернути до</th>
            <th>Статус</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loans.map((l) => (
            <tr key={l.id}>
              <td className="cell-strong">{l.bookTitle}</td>
              <td>{l.readerName}</td>
              <td>{formatDate(l.issueDate)}</td>
              <td>{formatDate(l.dueDate)}</td>
              <td>
                {l.isOverdue ? (
                  <span className="badge badge-red">Прострочено</span>
                ) : (
                  <span className="badge badge-green">У строку</span>
                )}
              </td>
              <td className="cell-actions">
                <button className="btn btn-secondary" onClick={() => handleReturn(l.id)}>
                  Повернути
                </button>
              </td>
            </tr>
          ))}
          {loans.length === 0 && (
            <tr>
              <td colSpan={6} className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                Активних видач немає
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
