import React from 'react';
import { Modal, Button } from './UI';
import { AlertCircle, HelpCircle } from './Icons';

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmText = "Delete",
  cancelText = "Cancel",
  destructive = true
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>{cancelText}</Button>
          <Button 
            className={destructive ? "bg-red-600 hover:bg-red-700 text-white border-transparent shadow-lg" : "bg-brand-medium hover:bg-brand-dark text-white border-transparent shadow-lg"} 
            onClick={onConfirm}
          >
            {confirmText}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${destructive ? 'bg-red-50 dark:bg-red-500/10 text-red-500 dark:text-red-400' : 'bg-brand-light/30 dark:bg-brand-dark/30 text-brand-medium dark:text-brand-light'}`}>
          {destructive ? <AlertCircle size={32} strokeWidth={1.5} /> : <HelpCircle size={32} strokeWidth={1.5} />}
        </div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h3>
        <p className="text-sm text-gray-500 max-w-[280px]">
          {message}
        </p>
      </div>
    </Modal>
  );
};

