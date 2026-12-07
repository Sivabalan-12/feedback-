import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastContext, type ToastItem } from './toastContext';

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#E5EAF2] bg-white p-4 shadow-lg"
          >
            {toast.type === 'success' && (
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#16A34A]"
                aria-hidden="true"
              />
            )}
            {toast.type === 'error' && (
              <AlertCircle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
                aria-hidden="true"
              />
            )}
            {toast.type === 'info' && (
              <Info
                className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]"
                aria-hidden="true"
              />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-[#101828]">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#667085]">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[#667085] hover:bg-[#F5F8FF] hover:text-[#101828]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
