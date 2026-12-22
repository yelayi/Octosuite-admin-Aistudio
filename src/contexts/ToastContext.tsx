import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Check, X, AlertCircle } from '../components/Icons';
import { SuccessModal, ErrorModal } from '../components/StatusModals';
import { getWcToast } from '../wc/hooks';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextProps {
  showToast: (message: string, type: ToastType) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  showSuccessModal: (title: string, message?: string) => void;
  showErrorModal: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextProps | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  const [successModalState, setSuccessModalState] = useState<{isOpen: boolean, title: string, message?: string}>({
    isOpen: false, title: ''
  });
  
  const [errorModalState, setErrorModalState] = useState<{isOpen: boolean, title: string, message?: string}>({
    isOpen: false, title: ''
  });

  const showToast = useCallback((message: string, type: ToastType) => {
    // Use the shared library's toasts when available (rendered by its <Toaster />, see wc/WcProviders).
    const wcToast = getWcToast() as any;
    const libraryShow = wcToast?.[type];
    if (libraryShow) {
      libraryShow(message);
      return;
    }

    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const success = useCallback((message: string) => showToast(message, 'success'), [showToast]);
  const error = useCallback((message: string) => showToast(message, 'error'), [showToast]);

  const showSuccessModal = useCallback((title: string, message?: string) => {
    setSuccessModalState({ isOpen: true, title, message });
  }, []);

  const showErrorModal = useCallback((title: string, message?: string) => {
    setErrorModalState({ isOpen: true, title, message });
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, success, error, showSuccessModal, showErrorModal }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-in fade-in slide-in-from-bottom-4 duration-300 min-w-[280px] max-w-sm ${
              toast.type === 'success' ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-500/10 dark:border-green-500/20 dark:text-green-400' :
              toast.type === 'error' ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-400' :
              'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-500/10 dark:border-blue-500/20 dark:text-blue-400'
            }`}
          >
            {toast.type === 'success' && <Check size={18} />}
            {toast.type === 'error' && <AlertCircle size={18} />}
            {toast.type === 'info' && <AlertCircle size={18} />}
            <span className="text-sm font-medium">{toast.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="ml-auto text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>

      <SuccessModal
        isOpen={successModalState.isOpen}
        onClose={() => setSuccessModalState(prev => ({ ...prev, isOpen: false }))}
        title={successModalState.title}
        message={successModalState.message}
      />

      <ErrorModal
        isOpen={errorModalState.isOpen}
        onClose={() => setErrorModalState(prev => ({ ...prev, isOpen: false }))}
        title={errorModalState.title}
        message={errorModalState.message}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
