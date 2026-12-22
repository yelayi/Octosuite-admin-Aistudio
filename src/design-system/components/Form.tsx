import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Minus, Search, X } from 'lucide-react';
import { cn } from '../cn';
import { radius, tw, type } from '../tokens';

/* ------------------------------------------------------------------ Field */

export interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  htmlFor?: string;
  className?: string;
  children: React.ReactNode;
}

/** Label + control + hint/error. Wrap any input in it. */
export const Field: React.FC<FieldProps> = ({ label, hint, error, required, htmlFor, className, children }) => (
  <div className={cn('flex flex-col gap-1.5', className)}>
    {label && (
      <label htmlFor={htmlFor} className={cn(type.label, 'ml-1')}>
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p className="text-[11px] font-medium text-red-600 dark:text-red-400 ml-1">{error}</p>
    ) : hint ? (
      <p className={cn(type.caption, 'ml-1')}>{hint}</p>
    ) : null}
  </div>
);

/* ------------------------------------------------------------------ Input */

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  size?: 'sm' | 'md';
}

export const Input: React.FC<InputProps> = ({ label, hint, error, leftIcon, rightSlot, size = 'md', required, id, className, ...rest }) => {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={inputId}>
      <div className="relative">
        {leftIcon && <span className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center text-gray-400 pointer-events-none">{leftIcon}</span>}
        <input
          id={inputId}
          required={required}
          aria-invalid={!!error}
          className={cn(
            tw.field,
            radius.standard,
            size === 'md' ? 'h-11 px-4' : 'h-9 px-3 text-xs',
            leftIcon && (size === 'md' ? 'pl-10' : 'pl-9'),
            rightSlot && 'pr-10',
            error && tw.fieldError,
            className,
          )}
          {...rest}
        />
        {rightSlot && <span className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center text-gray-400">{rightSlot}</span>}
      </div>
    </Field>
  );
};

/** Toolbar search, as used above tables. */
export const SearchInput: React.FC<Omit<InputProps, 'leftIcon' | 'rightSlot'> & { onClear?: () => void }> = ({ onClear, value, ...rest }) => (
  <Input
    size="sm"
    leftIcon={<Search size={14} />}
    value={value}
    rightSlot={
      value && onClear ? (
        <button type="button" onClick={onClear} aria-label="Clear search" className="flex hover:text-gray-600 dark:hover:text-gray-200">
          <X size={14} />
        </button>
      ) : undefined
    }
    {...rest}
  />
);

/* --------------------------------------------------------------- Textarea */

export const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; error?: string }> = ({
  label,
  hint,
  error,
  required,
  id,
  className,
  ...rest
}) => {
  const autoId = useId();
  const textareaId = id ?? autoId;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={textareaId}>
      <textarea
        id={textareaId}
        required={required}
        className={cn(tw.field, radius.standard, 'min-h-[96px] px-4 py-3 resize-y', error && tw.fieldError, className)}
        {...rest}
      />
    </Field>
  );
};

/* ----------------------------------------------------------------- Select */

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectProps {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/** Custom dropdown (same look as CustomSelect in UI.tsx). */
export const Select: React.FC<SelectProps> = ({ label, hint, error, options, value, onChange, placeholder = 'Select…', disabled, className }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <Field label={label} hint={hint} error={error} className={className}>
      <div ref={ref} className="relative">
        <button
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
          className={cn(
            tw.field,
            radius.standard,
            'h-11 px-4 flex items-center justify-between text-left',
            open && 'border-brand-dark ring-2 ring-brand-dark/10 dark:border-brand-medium',
            error && tw.fieldError,
          )}
        >
          <span className={cn('truncate', !selected && 'text-gray-400 dark:text-gray-600')}>{selected?.label ?? placeholder}</span>
          <ChevronDown size={16} className={cn('text-gray-400 shrink-0 transition-transform', open && 'rotate-180')} />
        </button>
        {open && (
          <ul
            role="listbox"
            className={cn(
              'absolute z-30 mt-1 w-full max-h-64 overflow-auto custom-scrollbar py-1 shadow-lg',
              radius.standard,
              tw.surface,
            )}
          >
            {options.map((o) => {
              const isSelected = o.value === value;
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={o.disabled}
                    onClick={() => {
                      onChange?.(o.value);
                      setOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-sm disabled:opacity-40',
                      isSelected
                        ? 'bg-brand-secondary text-brand-dark font-bold dark:bg-brand-hover-dark dark:text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-brand-hover-dark',
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{o.label}</span>
                      {o.description && <span className={cn(type.caption, 'block truncate font-normal')}>{o.description}</span>}
                    </span>
                    {isSelected && <Check size={14} className="shrink-0" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Field>
  );
};

/* --------------------------------------------------------------- Checkbox */

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
  indeterminate?: boolean;
}

export const Checkbox: React.FC<CheckboxProps> = ({ label, description, indeterminate, checked, disabled, className, ...rest }) => {
  const on = !!checked || !!indeterminate;
  return (
    <label className={cn('inline-flex items-start gap-3 select-none', disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer', className)}>
      <span className="relative mt-0.5 shrink-0">
        <input type="checkbox" className="peer sr-only" checked={!!checked} disabled={disabled} {...rest} />
        <span
          className={cn(
            'flex w-4 h-4 items-center justify-center border rounded-[3px] transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-dark/30',
            on
              ? 'bg-brand-dark border-brand-dark dark:bg-brand-medium dark:border-brand-medium text-white'
              : 'bg-white border-gray-300 dark:bg-[#1B1B1B] dark:border-[#3E3E3E]',
          )}
        >
          {indeterminate ? <Minus size={12} strokeWidth={3} /> : checked ? <Check size={12} strokeWidth={3} /> : null}
        </span>
      </span>
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span className="text-sm font-medium text-[#161616] dark:text-white">{label}</span>}
          {description && <span className={type.caption}>{description}</span>}
        </span>
      )}
    </label>
  );
};

/* ------------------------------------------------------------------ Radio */

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: string;
}

export const Radio: React.FC<RadioProps> = ({ label, description, checked, disabled, className, ...rest }) => (
  <label className={cn('inline-flex items-start gap-3 select-none', disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer', className)}>
    <span className="relative mt-0.5 shrink-0">
      <input type="radio" className="peer sr-only" checked={!!checked} disabled={disabled} {...rest} />
      <span
        className={cn(
          'flex w-4 h-4 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand-dark/30',
          checked ? 'border-brand-dark dark:border-brand-medium' : 'border-gray-300 bg-white dark:border-[#3E3E3E] dark:bg-[#1B1B1B]',
        )}
      >
        {checked && <span className="w-2 h-2 rounded-full bg-brand-dark dark:bg-brand-medium" />}
      </span>
    </span>
    {(label || description) && (
      <span className="flex flex-col">
        {label && <span className="text-sm font-medium text-[#161616] dark:text-white">{label}</span>}
        {description && <span className={type.caption}>{description}</span>}
      </span>
    )}
  </label>
);

/* ----------------------------------------------------------------- Toggle */

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
}

export const Toggle: React.FC<ToggleProps> = ({ checked, onChange, label, description, disabled, size = 'md' }) => {
  const track = size === 'md' ? 'w-11 h-6' : 'w-8 h-[18px]';
  const knob = size === 'md' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  const shift = size === 'md' ? 'translate-x-5' : 'translate-x-3.5';
  return (
    <label className={cn('inline-flex items-center gap-3 select-none', disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex shrink-0 items-center rounded-full p-0.5 transition-colors',
          tw.focusRing,
          track,
          checked ? 'bg-brand-dark dark:bg-brand-medium' : 'bg-gray-200 dark:bg-brand-border-gray',
        )}
      >
        <span className={cn('rounded-full bg-white shadow-sm transition-transform', knob, checked ? shift : 'translate-x-0')} />
      </button>
      {(label || description) && (
        <span className="flex flex-col">
          {label && <span className="text-sm font-medium text-[#161616] dark:text-white">{label}</span>}
          {description && <span className={type.caption}>{description}</span>}
        </span>
      )}
    </label>
  );
};

/* ---------------------------------------------------------- SelectionCard */

/** Big clickable card for choosing one option (channel, plan, ...). */
export const SelectionCard: React.FC<{
  selected: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  title: string;
  description?: string;
}> = ({ selected, onClick, icon, title, description }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={selected}
    className={cn(
      'relative w-full text-left p-5 border transition-colors',
      radius.standard,
      tw.focusRing,
      selected
        ? 'border-brand-dark bg-brand-secondary/60 dark:border-brand-medium dark:bg-brand-medium/10'
        : 'border-gray-200 bg-white hover:border-gray-300 dark:border-brand-border-dark dark:bg-brand-card-dark dark:hover:border-brand-border-gray',
    )}
  >
    {selected && (
      <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-dark dark:bg-brand-medium text-white flex items-center justify-center">
        <Check size={12} strokeWidth={3} />
      </span>
    )}
    {icon && <span className="mb-3 flex text-brand-dark dark:text-brand-light-green">{icon}</span>}
    <span className="block text-sm font-bold text-[#161616] dark:text-white">{title}</span>
    {description && <span className={cn(type.caption, 'block mt-1')}>{description}</span>}
  </button>
);
