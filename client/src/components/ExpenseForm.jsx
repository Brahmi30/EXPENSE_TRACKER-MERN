import { useState } from 'react';
import { CATEGORIES, CATEGORY_META } from '../constants';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title || '',
    amount: initial?.amount ?? '',
    category: initial?.category || 'Food',
    date: initial?.date ? initial.date.slice(0, 10) : today(),
    note: initial?.note || '',
  });
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // Client-side checks give instant feedback; the server remains the source of truth.
  const validate = () => {
    const errs = [];
    if (form.title.trim().length < 2) errs.push('Title must be at least 2 characters');
    if (!(Number(form.amount) > 0)) errs.push('Amount must be greater than 0');
    if (!form.date) errs.push('Date is required');
    return errs;
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (errs.length) return;
    setSaving(true);
    try {
      await onSave({ ...form, amount: Number(form.amount) });
      if (!initial) setForm({ ...form, title: '', amount: '', note: '' });
    } catch (err) {
      setErrors([err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card sticky" onSubmit={submit} noValidate>
      <h2>{initial ? '✏️ Edit expense' : '➕ Add expense'}</h2>
      {errors.length > 0 && (
        <ul key={errors.join()} className="alert" role="alert">
          {errors.map((m) => <li key={m}>{m}</li>)}
        </ul>
      )}
      <label>Title<input value={form.title} onChange={set('title')} maxLength={100} placeholder="e.g. Groceries" /></label>
      <label>Amount<input type="number" step="0.01" min="0" value={form.amount} onChange={set('amount')} /></label>
      <label>Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_META[c].icon} {c}</option>)}
        </select>
      </label>
      <label>Date<input type="date" value={form.date} onChange={set('date')} /></label>
      <label>Note<textarea value={form.note} onChange={set('note')} maxLength={300} rows={2} /></label>
      <div className="row">
        <button type="submit" disabled={saving}>{saving ? 'Saving…' : initial ? 'Update' : 'Add expense'}</button>
        {initial && <button type="button" className="secondary" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}