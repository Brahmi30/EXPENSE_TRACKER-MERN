import { CATEGORY_META, money } from '../constants';

export default function ExpenseList({ expenses, loading, removingId, onEdit, onDelete }) {
  if (loading && !expenses.length) return <p className="muted">Loading…</p>;
  if (!expenses.length)
    return (
      <div className="empty">
        <div className="empty-icon">🪙</div>
        <p>No expenses yet. Add your first one!</p>
      </div>
    );

  return (
    <ul className="list">
      {expenses.map((e, i) => {
        const meta = CATEGORY_META[e.category] || CATEGORY_META.Other;
        return (
          <li
            key={e._id}
            className={`item ${removingId === e._id ? 'removing' : ''}`}
            style={{ animationDelay: `${Math.min(i, 10) * 45}ms`, '--accent': meta.color }}
          >
            <div className="badge">{meta.icon}</div>
            <div className="info">
              <strong>{e.title}</strong>
              <small className="muted">
                {e.category} · {new Date(e.date).toLocaleDateString()}
                {e.note && ` · ${e.note}`}
              </small>
            </div>
            <div className="amount">{money(e.amount)}</div>
            <div className="actions">
              <button className="icon-btn" title="Edit" onClick={() => onEdit(e)}>✏️</button>
              <button className="icon-btn" title="Delete" onClick={() => onDelete(e._id)}>🗑️</button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}