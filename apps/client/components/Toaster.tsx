'use client';

import { useEffect, useState } from 'react';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error' | 'info';
}

let toastQueue: ((t: Omit<Toast, 'id'>) => void) | null = null;
export function toast(message: string, type: Toast['type'] = 'info') {
  toastQueue?.({ message, type });
}

export function Toaster() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  let counter = 0;

  useEffect(() => {
    toastQueue = (t) => {
      const id = ++counter;
      setToasts(prev => [...prev, { ...t, id }]);
      setTimeout(() => setToasts(prev => prev.filter(x => x.id !== id)), 4000);
    };
    return () => { toastQueue = null; };
  }, []);

  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  const colors = {
    success: 'border-emerald-700/60 bg-emerald-950/80 text-emerald-200',
    error:   'border-red-700/60 bg-red-950/80 text-red-200',
    info:    'border-indigo-700/60 bg-indigo-950/80 text-indigo-200',
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`
            animate-fade-in-up border rounded-lg px-4 py-3 text-sm font-medium
            shadow-xl backdrop-blur-md pointer-events-auto
            flex items-center gap-2 max-w-sm
            ${colors[t.type]}
          `}
        >
          <span>{icons[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
