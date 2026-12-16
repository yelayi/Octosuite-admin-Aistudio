import React, { useEffect } from 'react';
import { Modal } from './UI';
import { Check, AlertCircle } from './Icons';

interface BaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
  autoCloseMs?: number;
}

export const SuccessModal: React.FC<BaseModalProps> = ({
  isOpen,
  onClose,
  title = "Success!",
  message = "Action completed successfully.",
  autoCloseMs = 2500
}) => {
  useEffect(() => {
    if (isOpen && autoCloseMs > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose, autoCloseMs]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-sm"
      title={`${title} Modal`}
    >
      <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
        <div className="w-20 h-20 bg-green-50 dark:bg-green-500/10 rounded-full flex items-center justify-center text-green-500 dark:text-green-400 mb-2 transform transition-transform duration-500 scale-110 animate-in zoom-in-50">
          <Check size={40} strokeWidth={2.5} />
        </div>
        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white animate-in slide-in-from-bottom-2">{title}</h3>
        {message && (
          <p className="text-sm text-gray-500 max-w-[280px] animate-in slide-in-from-bottom-2 fade-in">
            {message}
          </p>
        )}
      </div>
    </Modal>
  );
};

export const ErrorModal: React.FC<BaseModalProps> = ({
  isOpen,
  onClose,
  title = "Error",
  message = "Something went wrong.",
  autoCloseMs = 3000
}) => {
  useEffect(() => {
    if (isOpen && autoCloseMs > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose, autoCloseMs]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="max-w-sm"
      title={`${title} Modal`}
    >
      <div className="flex flex-col items-center justify-center py-8 text-center space-y-4">
        <div className="w-20 h-20 bg-red-50 dark:bg-red-500/10 rounded-full flex items-center justify-center text-red-500 dark:text-red-400 mb-2 transform transition-transform duration-500 scale-110 animate-in zoom-in-50">
          <AlertCircle size={40} strokeWidth={2.5} />
        </div>
        <h3 className="text-xl font-extrabold text-gray-900 dark:text-white animate-in slide-in-from-bottom-2">{title}</h3>
        {message && (
          <p className="text-sm text-gray-500 max-w-[280px] animate-in slide-in-from-bottom-2 fade-in">
            {message}
          </p>
        )}
      </div>
    </Modal>
  );
};
