import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastStackProps {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  const latestToasts = toasts.slice(-1);

  return (
    <div
      aria-live="polite"
      className="fixed top-16 left-1/2 -translate-x-1/2 z-[70] w-full max-w-[390px] px-4 pointer-events-none"
    >
      {latestToasts.map((toast) => {
        const isError = toast.type === 'error';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl shadow-lg border text-[12.5px] font-semibold transition-all ${
              isError
                ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                : 'bg-[#0F172A] border-[#1F3558] text-white'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {isError ? (
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#93C5FD] shrink-0" />
              )}
              <span className="truncate">{toast.text}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-75 hover:opacity-100 p-0.5 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
