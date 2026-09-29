import React, { createContext, useCallback, useState } from 'react';
import { Check, X, AlertTriangle } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

export interface ToastContextType {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType, title?: string) => void;
  removeToast: (id: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
}

export const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info', title?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message, title }]);

    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, [removeToast]);

  const success = useCallback((message: string, title?: string) => showToast(message, 'success', title), [showToast]);
  const error = useCallback((message: string, title?: string) => showToast(message, 'error', title), [showToast]);
  const info = useCallback((message: string, title?: string) => showToast(message, 'info', title), [showToast]);
  const warning = useCallback((message: string, title?: string) => showToast(message, 'warning', title), [showToast]);

  return (
    <ToastContext.Provider value={{ toasts, showToast, removeToast, success, error, info, warning }}>
      {children}
      {/* Toast Render Container - Bottom Right & Compact Pill Size */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-auto pointer-events-none">
        {toasts.map((t) => {
          let border = 'border-blue-600';
          let textColor = 'text-blue-700';
          let icon = (
            <div className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs font-serif font-black text-xs">
              i
            </div>
          );

          if (t.type === 'success') {
            border = 'border-emerald-500';
            textColor = 'text-emerald-600';
            icon = (
              <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              </div>
            );
          } else if (t.type === 'error') {
            border = 'border-rose-500';
            textColor = 'text-rose-600';
            icon = (
              <div className="w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs font-bold text-xs leading-none">
                !
              </div>
            );
          } else if (t.type === 'warning') {
            border = 'border-amber-400';
            textColor = 'text-amber-600';
            icon = (
              <div className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                <AlertTriangle className="w-3 h-3 stroke-[2.5]" />
              </div>
            );
          }

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center justify-between gap-2.5 px-3 py-1.5 rounded-full border-1.5 bg-white shadow-md transition-all duration-300 transform translate-y-0 opacity-100 ${border}`}
              role="alert"
            >
              <div className="flex items-center gap-2 min-w-0">
                {icon}
                <div className="flex flex-col min-w-0">
                  {t.title && (
                    <span className={`text-[11px] font-bold leading-tight ${textColor}`}>
                      {t.title}
                    </span>
                  )}
                  <span className={`text-xs font-medium leading-snug break-words ${textColor}`}>
                    {t.message}
                  </span>
                </div>
              </div>

              <button
                onClick={() => removeToast(t.id)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors focus:outline-none shrink-0 cursor-pointer"
                aria-label="Close notification"
              >
                <X className="w-3.5 h-3.5 stroke-[2]" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};
