import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useUI } from '@/context/UIContext';
import { cn } from '@/utils';

const config = {
  success: { icon: CheckCircle2, color: 'text-safe', border: 'border-safe/40', bg: 'bg-safe/10' },
  error: { icon: AlertCircle, color: 'text-critical', border: 'border-critical/40', bg: 'bg-critical/10' },
  warning: { icon: AlertTriangle, color: 'text-warning', border: 'border-warning/40', bg: 'bg-warning/10' },
  info: { icon: Info, color: 'text-info', border: 'border-info/40', bg: 'bg-info/10' },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useUI();
  if (toasts.length === 0) return null;
  return (
    <div
      className="fixed bottom-4 right-4 z-[9999] flex w-full max-w-sm flex-col gap-2"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const c = config[t.type];
        const Icon = c.icon;
        return (
          <div
            key={t.id}
            className={cn(
              'flex items-start gap-3 rounded-lg border p-4 shadow-lg backdrop-blur-md',
              'bg-slate-850/95',
              c.border
            )}
            role="alert"
          >
            <Icon className={cn('mt-0.5 h-5 w-5 flex-shrink-0', c.color)} aria-hidden="true" />
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-100">{t.title}</p>
              {t.message && <p className="mt-0.5 text-xs text-slate-400">{t.message}</p>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-500 hover:text-slate-300"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
