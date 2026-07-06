const NAV_ITEMS = [
  { key: 'dashboard', label: 'Панель керування', icon: '🏠' },
  { key: 'books', label: 'Книги', icon: '📚' },
  { key: 'readers', label: 'Читачі', icon: '🧑‍🤝‍🧑' },
  { key: 'loans', label: 'Видача книг', icon: '📖' },
  { key: 'history', label: 'Історія операцій', icon: '🕘' },
];

export default function Sidebar({ active, onSelect }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="sidebar-logo-icon">📗</span>
        <span>LibTrack</span>
      </div>
      <nav>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={`nav-item ${active === item.key ? 'active' : ''}`}
            onClick={() => onSelect(item.key)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">Бібліотечна система обліку</div>
    </aside>
  );
}
