import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import Readers from './pages/Readers';
import Loans from './pages/Loans';
import History from './pages/History';

export default function App() {
  const [page, setPage] = useState('dashboard');

  const renderPage = () => {
    switch (page) {
      case 'books':
        return <Books />;
      case 'readers':
        return <Readers />;
      case 'loans':
        return <Loans />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar active={page} onSelect={setPage} />
      <main className="content">{renderPage()}</main>
    </div>
  );
}
