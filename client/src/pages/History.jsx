import { useEffect, useState } from 'react';
import { api } from '../api';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('uk-UA');
}

export default function History() {
  const [loans, setLoans] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    api.getLoans(filter || undefined).then(setLoans);
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Історія операцій</h1>
          <p className="muted">Повний журнал видачі та повернення книг.</p>
        </div>
        <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Усі записи</option>
          <option value="issued">Лише активні</option>
          <option value="returned">Лише повернуті</option>
        </select>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Книга</th>
            <th>Читач</th>
            <th>Видано</th>
            <th>Термін</th>
            <th>Повернуто</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((l) => (
            <tr key={l.id}>
              <td className="cell-strong">{l.bookTitle}</td>
              <td>{l.readerName}</td>
              <td>{formatDate(l.issueDate)}</td>
              <td>{formatDate(l.dueDate)}</td>
              <td>{formatDate(l.returnDate)}</td>
              <td>
                {l.status === 'returned' ? (
                  <span className="badge badge-gray">Повернуто</span>
                ) : l.isOverdue ? (
                  <span className="badge badge-red">Прострочено</span>
                ) : (
                  <span className="badge badge-green">У строку</span>
                )}
              </td>
            </tr>
          ))}
          {loans.length === 0 && (
            <tr>
              <td colSpan={6} className="muted" style={{ textAlign: 'center', padding: '24px' }}>
                Записів немає
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
