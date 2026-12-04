import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../context/useApp';

const STYLES = {
  success:
    'border-emerald-500/40 bg-emerald-950/95 text-emerald-100 shadow-lg shadow-emerald-950/25',
  error:
    'border-rose-500/40 bg-rose-950/95 text-rose-100 shadow-lg shadow-rose-950/25',
  info:
    'border-sreang-yellow/40 bg-sreang-green-dark/95 text-white shadow-lg shadow-black/25',
};

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed right-4 top-20 z-[100] flex w-full max-w-sm flex-col gap-2.5 px-2 sm:px-0"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((toast) => {
        const type = toast.type || 'info';
        const Icon = ICONS[type] || Info;
        return (
          <div
            key={toast.id}
            role="status"
            className={`toast-slide-in pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm backdrop-blur-md ${
              STYLES[type] || STYLES.info
            }`}
          >
            <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <p className="flex-1 text-xs font-medium leading-relaxed sm:text-sm">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="cursor-pointer rounded-lg p-0.5 opacity-70 transition hover:opacity-100"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
