import { useStore } from '../store';

export function ToastStack() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((item) => (
        <button key={item.id} type="button" className="toast" onClick={() => dismissToast(item.id)}>
          {item.text}
        </button>
      ))}
    </div>
  );
}
