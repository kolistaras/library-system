import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="muted">Завантаження статистики...</p>;

  const cards = [
    { label: 'Книг у каталозі', value: stats.totalBooks, tone: 'indigo' },
    { label: 'Усього екземплярів', value: stats.totalCopies, tone: 'blue' },
    { label: 'Доступно зараз', value: stats.availableCopies, tone: 'green' },
    { label: 'Зареєстровано читачів', value: stats.totalReaders, tone: 'purple' },
    { label: 'Видано на руки', value: stats.issuedCount, tone: 'orange' },
    { label: 'Прострочено', value: stats.overdueCount, tone: 'red' },
  ];

  return (
    <div>
      <h1>Панель керування</h1>
      <p className="muted">
        Загальний огляд стану бібліотечного фонду та поточних видач.
      </p>

      <div className="stats-grid">
        {cards.map((c) => (
          <div className={`stat-card tone-${c.tone}`} key={c.label}>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {stats.overdueCount > 0 && (
        <div className="alert-banner">
          Увага: {stats.overdueCount} книг(и) не повернуто вчасно. Перевірте
          розділ «Видача книг».
        </div>
      )}
    </div>
  );
}
