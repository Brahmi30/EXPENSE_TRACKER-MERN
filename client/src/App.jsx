import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Filters from './components/Filters.jsx';
import Summary from './components/Summary.jsx';
import Toast from './components/Toast.jsx';

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ total: 0, count: 0, byCategory: [] });
  const [filters, setFilters] = useState({ category: '', from: '', to: '', q: '' });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingId, setRemovingId] = useState(null);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');  const toastTimer = useRef();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const notify = (msg, type = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [list, sum] = await Promise.all([api.getExpenses(filters), api.getSummary(filters)]);
      setExpenses(list);
      setSummary(sum);
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (data) => {
    if (editing) await api.updateExpense(editing._id, data);
    else await api.createExpense(data);
    notify(editing ? 'Expense updated' : 'Expense added');
    setEditing(null);
    await load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      setRemovingId(id); // plays the fade-out animation
      await new Promise((r) => setTimeout(r, 350));
      await api.deleteExpense(id);
      if (editing?._id === id) setEditing(null);
      notify('Expense deleted', 'delete');
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <>
      <div className="blobs" aria-hidden="true"><i /><i /><i /></div>
      <main className="container">
        <header className="top">
          <h1><span className="wallet">💸</span> Expense Tracker</h1>
          <button className="icon-btn theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} title="Toggle theme">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </header>
        {error && <div className="alert" role="alert">{error}</div>}
        <Summary summary={summary} />
        <div className="grid">
          <ExpenseForm key={editing?._id || 'new'} initial={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          <section className="card">
            <Filters filters={filters} onChange={setFilters} />
            <ExpenseList expenses={expenses} loading={loading} removingId={removingId} onEdit={setEditing} onDelete={handleDelete} />
          </section>
        </div>
      </main>
      <Toast toast={toast} />
    </>
  );
}