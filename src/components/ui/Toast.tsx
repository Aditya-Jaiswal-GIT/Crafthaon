import React, { useState, useEffect, createContext, useContext } from 'react';
import { X, CheckCircle2, AlertCircle, Info, LucideIcon } from 'lucide-react';
import anime from 'animejs';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  addToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <div className="fixed bottom-8 right-8 z-[200] flex flex-col gap-4 pointer-events-none w-full max-w-sm">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

const ToastItem: React.FC<{ toast: Toast; onClose: () => void }> = ({ toast, onClose }) => {
  const toastRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    anime({
      targets: toastRef.current,
      translateX: [300, 0],
      opacity: [0, 1],
      duration: 500,
      easing: 'spring(1, 80, 12, 0)'
    });
  }, []);

  const handleClose = () => {
    anime({
      targets: toastRef.current,
      translateX: [0, 300],
      opacity: [1, 0],
      duration: 300,
      easing: 'easeInQuad',
      complete: onClose
    });
  };

  const Icon: LucideIcon = {
    success: CheckCircle2,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  }[toast.type];

  const colors = {
    success: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
    error: 'bg-red-500/10 text-red-600 border-red-500/20',
    warning: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
    info: 'bg-md-primary/10 text-md-primary border-md-primary/20',
  }[toast.type];

  return (
    <div 
      ref={toastRef}
      className={`pointer-events-auto flex items-center gap-4 p-5 rounded-[24px] border backdrop-blur-xl shadow-2xl bg-white/80 ${colors}`}
    >
      <div className={`p-2 rounded-xl ${colors.split(' ')[0]} ${colors.split(' ')[1]}`}>
        <Icon size={18} />
      </div>
      <div className="flex-1 text-sm font-black uppercase tracking-widest leading-relaxed">
        {toast.message}
      </div>
      <button 
        onClick={handleClose}
        className="p-1 rounded-lg hover:bg-black/5 transition-colors opacity-40 hover:opacity-100"
      >
        <X size={16} />
      </button>
    </div>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
};
