import React from 'react';
import { Modal, Button } from './UI';
import { Plus, Eye, ArrowRightLeft } from './Icons';

export interface ConfiguredBillerItem {
  id: string;
  name: string;
  status: string;
  isActive?: boolean;
}

interface ConfiguredBillersModalProps {
  isOpen: boolean;
  onClose: () => void;
  billers: ConfiguredBillerItem[];
  currentBillerName: string;
  onView: (biller: ConfiguredBillerItem) => void;
  onSwitch: (biller: ConfiguredBillerItem) => void;
  onAddNew: () => void;
}

export const ConfiguredBillersModal: React.FC<ConfiguredBillersModalProps> = ({
  isOpen,
  onClose,
  billers,
  currentBillerName,
  onView,
  onSwitch,
  onAddNew,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Configured Billers"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4 py-2">
        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 pb-2 border-b border-gray-100 dark:border-[#262626]">
          <span className="font-bold uppercase tracking-wider text-[10px]">CONFIGURED BILLERS</span>
          <span className="px-2 py-0.5 bg-[#474D22]/10 text-[#474D22] dark:text-[#B4C23E] font-bold rounded text-[10px]">
            {billers.length}
          </span>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-[#222] max-h-80 overflow-y-auto custom-scrollbar">
          {billers.map((biller) => {
            const isCurrent = biller.name.toLowerCase() === currentBillerName.toLowerCase();
            return (
              <div key={biller.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-bold text-[#161616] dark:text-white truncate">
                    {biller.name}
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    {isCurrent ? 'Active (Editing)' : biller.status}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onView(biller)}
                    className="text-xs px-3 py-1.5 h-8"
                  >
                    View
                  </Button>
                  {!isCurrent && (
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => onSwitch(biller)}
                      className="text-xs px-3 py-1.5 h-8 bg-[#474D22] hover:bg-[#3a3f1c] text-white"
                    >
                      Switch
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-gray-100 dark:border-[#262626]">
          <button
            type="button"
            onClick={onAddNew}
            className="w-full h-11 bg-[#474D22] hover:bg-[#3a3f1c] text-white font-bold text-xs rounded flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Plus size={16} />
            Add New Biller Configuration
          </button>
        </div>
      </div>
    </Modal>
  );
};
