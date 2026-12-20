import { CATEGORY_META, money } from '../constants';
import useCountUp from '../hooks/useCountUp';

export default function Summary({ summary }) {
  const total = useCountUp(summary.total);
  const count = useCountUp(summary.count, 500);
  const max = Math.max(1, ...summary.byCategory.map((c) => c.total));

  return (
    <section className="card hero">
      <div className="totals">
        <div className="stat">
          <span className="muted">Total spent</span>
          <strong className="big">{money(total)}</strong>
        </div>
        <div className="stat">
          <span className="muted">Entries</span>
          <strong className="big">{Math.round(count)}</strong>
        </div>
      </div>
      {summary.byCategory.length === 0 && <p className="muted">Your spending breakdown will show up here 📊</p>}
      {summary.byCategory.map((c, i) => {
        const meta = CATEGORY_META[c.category] || CATEGORY_META.Other;
        return (
          <div className="bar-row" key={c.category} style={{ animationDelay: `${i * 60}ms` }}>
            <span>{meta.icon} {c.category}</span>
            <div className="bar">
              <div style={{ width: `${(c.total / max) * 100}%`, background: meta.color }} />
            </div>
            <span className="num">{money(c.total)}</span>
          </div>
        );
      })}
    </section>
  );
}