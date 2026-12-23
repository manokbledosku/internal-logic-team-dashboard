import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none">
      {toasts.map((toast) => {
        let icon = <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />;
        let borderClass = 'border-emerald-500/20';

        if (toast.type === 'error') {
          icon = <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />;
          borderClass = 'border-rose-500/20';
        } else if (toast.type === 'info') {
          icon = <Info className="w-4 h-4 text-blue-500 shrink-0" />;
          borderClass = 'border-blue-500/20';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-white dark:bg-neutral-900 border ${borderClass} shadow-lg text-xs font-medium text-neutral-800 dark:text-neutral-200 transition-all`}
          >
            {icon}
            <span className="flex-1">{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};
