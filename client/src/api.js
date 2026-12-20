const BASE = '/api/expenses';

async function request(url, options) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.details?.length ? ': ' + data.details.join('; ') : '';
    throw new Error((data.message || 'Request failed') + detail);
  }
  return data;
}

const qs = (filters) => {
  const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
  return p.toString() ? `?${p}` : '';
};

export const getExpenses = (f = {}) => request(BASE + qs(f));
export const getSummary = (f = {}) => request(`${BASE}/summary${qs(f)}`);
export const createExpense = (body) => request(BASE, { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) => request(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`${BASE}/${id}`, { method: 'DELETE' });
