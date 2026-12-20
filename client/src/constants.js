export const CATEGORIES = ['Food', 'Transport', 'Housing', 'Utilities', 'Health', 'Entertainment', 'Education', 'Other'];

export const CATEGORY_META = {
  Food: { icon: '🍔', color: '#f97316' },
  Transport: { icon: '🚌', color: '#0ea5e9' },
  Housing: { icon: '🏠', color: '#8b5cf6' },
  Utilities: { icon: '💡', color: '#eab308' },
  Health: { icon: '💊', color: '#ef4444' },
  Entertainment: { icon: '🎬', color: '#ec4899' },
  Education: { icon: '📚', color: '#10b981' },
  Other: { icon: '✨', color: '#64748b' },
};

export const money = (n) =>
  Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });