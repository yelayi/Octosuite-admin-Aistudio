import React, { useState } from 'react';
import { Modal, Button } from './UI';
import { Plus, Search } from './Icons';

interface ChooseEBillSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigureNew: () => void;
  onConnectExisting: () => void;
}

export const ChooseEBillSetupModal: React.FC<ChooseEBillSetupModalProps> = ({
  isOpen,
  onClose,
  onConfigureNew,
  onConnectExisting,
}) => {
  const [selectedOption, setSelectedOption] = useState<'new' | 'existing'>('new');

  if (!isOpen) return null;

  const handleContinue = () => {
    onClose();
    if (selectedOption === 'new') {
      onConfigureNew();
    } else {
      onConnectExisting();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="text-gray-400 hover:text-white"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleContinue}
            className="bg-[#474D22] hover:bg-[#3a3f1c] text-white px-6"
          >
            Continue →
          </Button>
        </>
      }
    >
      <div className="py-6 px-2 text-center space-y-6">
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-[#161616] dark:text-white">
            Choose eBill Setup Option
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Select whether you would like to configure a new eBill profile or connect to an existing one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {/* Configure New Card */}
          <div
            onClick={() => setSelectedOption('new')}
            className={`p-6 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
              selectedOption === 'new'
                ? 'border-[#474D22] dark:border-[#B4C23E] bg-[#1c1c16]'
                : 'border-gray-200 dark:border-[#262626] bg-white dark:bg-[#111111] hover:border-gray-300 dark:hover:border-[#333]'
            }`}
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-[#474D22]/10 dark:bg-[#B4C23E]/10 flex items-center justify-center text-[#474D22] dark:text-[#B4C23E]">
                <Plus size={20} strokeWidth={2.5} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#161616] dark:text-white">
                  Configure New
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Set up a new eBill biller profile and configure your financial interface from scratch.
                </p>
              </div>
            </div>
            <div className="pt-4 flex items-center">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                selectedOption === 'new' ? 'border-[#474D22] dark:border-[#B4C23E]' : 'border-gray-300 dark:border-gray-600'
              }`}>
                {selectedOption === 'new' && <div className="w-2 h-2 rounded-full bg-[#474D22] dark:bg-[#B4C23E]" />}
              </div>
            </div>
          </div>

          {/* Connect to Existing One Card */}
          <div
            onClick={() => setSelectedOption('existing')}
            className={`p-6 rounded-xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
              selectedOption === 'existing'
                ? 'border-[#474D22] dark:border-[#B4C23E] bg-[#1c1c16]'
                : 'border-gray-200 dark:border-[#262626] bg-white dark:bg-[#111111] hover:border-gray-300 dark:hover:border-[#333]'
            }`}
          >
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full bg-[#474D22]/10 dark:bg-[#B4C23E]/10 flex items-center justify-center text-[#474D22] dark:text-[#B4C23E]">
                <Search size={20} strokeWidth={2.5} />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#161616] dark:text-white">
                  Connect to Existing One
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Search the eBill network and connect to an existing registered biller or account.
                </p>
              </div>
            </div>
            <div className="pt-4 flex items-center">
              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                selectedOption === 'existing' ? 'border-[#474D22] dark:border-[#B4C23E]' : 'border-gray-300 dark:border-gray-600'
              }`}>
                {selectedOption === 'existing' && <div className="w-2 h-2 rounded-full bg-[#474D22] dark:bg-[#B4C23E]" />}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
