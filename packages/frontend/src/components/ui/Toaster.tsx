import { useEffect, useState } from 'react';
import {
    Toast,
    ToastClose,
    ToastDescription,
    ToastProvider,
    ToastTitle,
    ToastViewport,
} from './Toast';

type ToastType = {
  id: string;
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success';
};

let toastCount = 0;
const listeners: Array<(toast: ToastType) => void> = [];
const toasts: ToastType[] = [];

function addToast(toast: Omit<ToastType, 'id'>) {
  const id = String(toastCount++);
  const newToast = { ...toast, id };
  toasts.push(newToast);
  listeners.forEach((listener) => listener(newToast));
  return id;
}

export function toast(props: Omit<ToastType, 'id'>) {
  return addToast(props);
}

toast.success = (title: string, description?: string) => {
  return addToast({ title, description, variant: 'success' });
};

toast.error = (title: string, description?: string) => {
  return addToast({ title, description, variant: 'destructive' });
};

export function Toaster() {
  const [activeToasts, setActiveToasts] = useState<ToastType[]>([]);

  useEffect(() => {
    const listener = (toast: ToastType) => {
      setActiveToasts((prev) => [...prev, toast]);
      
      // Auto dismiss after 5 seconds
      setTimeout(() => {
        setActiveToasts((prev) => prev.filter((t) => t.id !== toast.id));
      }, 5000);
    };
    
    listeners.push(listener);
    return () => {
      const index = listeners.indexOf(listener);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return (
    <ToastProvider>
      {activeToasts.map((toast) => (
        <Toast key={toast.id} variant={toast.variant}>
          <div className="grid gap-1">
            {toast.title && <ToastTitle>{toast.title}</ToastTitle>}
            {toast.description && <ToastDescription>{toast.description}</ToastDescription>}
          </div>
          <ToastClose />
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}
