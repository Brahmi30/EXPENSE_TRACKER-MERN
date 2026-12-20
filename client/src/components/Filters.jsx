import { CATEGORIES, CATEGORY_META } from '../constants';

export default function Filters({ filters, onChange }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  return (
    <div className="filters">
      <input placeholder="🔍 Search title…" value={filters.q} onChange={set('q')} />
      <select value={filters.category} onChange={set('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_META[c].icon} {c}</option>)}
      </select>
      <input type="date" value={filters.from} onChange={set('from')} aria-label="From date" />
      <input type="date" value={filters.to} onChange={set('to')} aria-label="To date" />
      <button className="secondary" onClick={() => onChange({ category: '', from: '', to: '', q: '' })}>Clear</button>
    </div>
  );
}