import React from 'react';
import { cn } from '../cn';
import { tw } from '../tokens';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
}

export interface TabsProps {
  items: TabItem[];
  value: string;
  onChange: (id: string) => void;
  /**
   * underline — page-level sections (Company detail, Settings)
   * segmented — compact switches inside a card (Day / Week / Month, Table / Chart)
   * pill      — filters above lists
   */
  variant?: 'underline' | 'segmented' | 'pill';
  fullWidth?: boolean;
  className?: string;
}

const Count: React.FC<{ value: number; active: boolean }> = ({ value, active }) => (
  <span
    className={cn(
      'ml-2 px-1.5 min-w-[18px] h-[18px] inline-flex items-center justify-center rounded-full text-[10px] font-bold',
      active ? 'bg-brand-dark text-white dark:bg-brand-medium' : 'bg-gray-100 text-gray-500 dark:bg-brand-hover-dark dark:text-gray-400',
    )}
  >
    {value}
  </span>
);

export const Tabs: React.FC<TabsProps> = ({ items, value, onChange, variant = 'underline', fullWidth, className }) => {
  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const enabled = items.filter((i) => !i.disabled);
    const pos = enabled.findIndex((i) => i.id === items[index].id);
    const next = enabled[(pos + (e.key === 'ArrowRight' ? 1 : enabled.length - 1)) % enabled.length];
    onChange(next.id);
  };

  if (variant === 'segmented') {
    return (
      <div role="tablist" className={cn('inline-flex bg-[#F5F7FA] dark:bg-brand-border-dark p-1 rounded-md', fullWidth && 'flex w-full', className)}>
        {items.map((item, i) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              disabled={item.disabled}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={() => onChange(item.id)}
              className={cn(
                'h-8 px-6 inline-flex items-center justify-center gap-2 text-[10px] font-bold rounded transition-all disabled:opacity-40',
                tw.focusRing,
                fullWidth && 'flex-1',
                active
                  ? 'bg-white dark:bg-brand-text text-[#161616] dark:text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-[#161616] dark:hover:text-white',
              )}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'pill') {
    return (
      <div role="tablist" className={cn('flex flex-wrap gap-2', className)}>
        {items.map((item, i) => {
          const active = item.id === value;
          return (
            <button
              key={item.id}
              role="tab"
              aria-selected={active}
              disabled={item.disabled}
              tabIndex={active ? 0 : -1}
              onKeyDown={(e) => onKeyDown(e, i)}
              onClick={() => onChange(item.id)}
              className={cn(
                'h-8 px-4 inline-flex items-center gap-2 rounded-full border text-xs font-bold transition-colors disabled:opacity-40',
                tw.focusRing,
                active
                  ? 'bg-brand-dark border-brand-dark text-white dark:bg-brand-medium dark:border-brand-medium'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 dark:bg-transparent dark:border-brand-border-gray dark:text-gray-300 dark:hover:bg-brand-hover-dark',
              )}
            >
              {item.icon}
              {item.label}
              {item.count !== undefined && <span className="opacity-70">{item.count}</span>}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div role="tablist" className={cn('flex gap-6 border-b border-gray-200 dark:border-brand-border-dark overflow-x-auto custom-scrollbar', className)}>
      {items.map((item, i) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            role="tab"
            aria-selected={active}
            disabled={item.disabled}
            tabIndex={active ? 0 : -1}
            onKeyDown={(e) => onKeyDown(e, i)}
            onClick={() => onChange(item.id)}
            className={cn(
              '-mb-px pb-3 pt-1 inline-flex items-center gap-2 border-b-2 text-xs font-bold whitespace-nowrap transition-colors disabled:opacity-40',
              tw.focusRing,
              active
                ? 'border-brand-medium text-brand-medium dark:text-brand-light-green dark:border-brand-light-green'
                : 'border-transparent text-gray-500 hover:text-[#161616] hover:border-gray-300 dark:text-gray-400 dark:hover:text-white dark:hover:border-brand-border-gray',
            )}
          >
            {item.icon}
            {item.label}
            {item.count !== undefined && <Count value={item.count} active={active} />}
          </button>
        );
      })}
    </div>
  );
};
