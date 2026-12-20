export default function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div key={toast.id} className={`toast ${toast.type}`} role="status">
      {toast.type === 'success' ? '✅' : '🗑️'} {toast.msg}
    </div>
  );
}