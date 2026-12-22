/**
 * Design-system components from the shared web component library
 * (web_component_library/design-system), for use in the admin's own pages.
 *
 *   import { Tabs, StatusBadge, IconButton } from '../wc/ds';
 *
 * The library is loaded once at startup (src/wc/core.ts). Each export renders the
 * library component; when the library is offline it renders a plain local fallback,
 * so the page still works. Props follow the library API (see the library's
 * src/design-system/README.md); only the props the admin uses are typed here.
 *
 * Button, Card, Input, Select, Modal, PageHeader and the table parts keep their
 * existing admin API and live in src/components/UI.tsx (they use the library too).
 */
import React from 'react';
import { getWcDesignSystem } from './core';

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

/** Renders design-system component `name`, or `Fallback` when the library is offline. */
function fromLibrary<P extends object>(name: string, Fallback: React.ComponentType<P>): React.FC<P> {
  const Component: React.FC<P> = (props) => {
    const Library = getWcDesignSystem()?.[name] as React.ComponentType<P> | undefined;
    return Library ? <Library {...props} /> : <Fallback {...props} />;
  };
  Component.displayName = `Library(${name})`;
  return Component;
}

const join = (...parts: unknown[]) => parts.filter(Boolean).join(' ');

/* --------------------------------------------------------------------- Tabs */

export interface TabItem<T extends string = string> {
  id: T;
  label: React.ReactNode;
  icon?: React.ReactNode;
  count?: number;
  disabled?: boolean;
  /** Extra class on this tab's button (e.g. a product-tour hook). */
  className?: string;
}

export interface TabsProps<T extends string = string> {
  items: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  variant?: 'underline' | 'enclosed' | 'segmented' | 'pill';
  fullWidth?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  'aria-label'?: string;
}

const LocalTabs = ({ items, value, onChange, className, ...rest }: TabsProps<any>) => (
  <div role="tablist" aria-label={rest['aria-label']} className={join('flex gap-1 border-b border-gray-200 dark:border-[#262626]', className)}>
    {items.map((item) => (
      <button
        key={item.id}
        type="button"
        role="tab"
        aria-selected={item.id === value}
        disabled={item.disabled}
        onClick={() => onChange(item.id)}
        className={join(
          'flex items-center gap-2 px-4 pb-3 text-sm font-medium border-b-2',
          item.className,
          item.id === value ? 'border-[#474D22] text-[#474D22] dark:text-white' : 'border-transparent text-gray-500',
        )}
      >
        {item.icon}
        {item.label}
        {item.count !== undefined && <span className="text-[10px]">{item.count}</span>}
      </button>
    ))}
  </div>
);

/** Tabs: `underline` (page sections), `enclosed` (card header), `segmented` (compact switch), `pill` (filters). */
export const Tabs = fromLibrary('Tabs', LocalTabs) as <T extends string = string>(props: TabsProps<T>) => React.ReactElement;

/* ------------------------------------------------------------------- Badges */

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  variant?: 'soft' | 'solid' | 'outline';
  dot?: boolean;
  size?: 'sm' | 'md';
}

const LocalBadge = ({ tone: _t, variant: _v, dot, size: _s, className, children, ...rest }: BadgeProps) => (
  <span className={join('inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold border border-gray-200', className)} {...rest}>
    {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

/** Small label with a tone (neutral, brand, success, warning, danger, info). */
export const Badge = fromLibrary('Badge', LocalBadge);

export interface StatusBadgeProps extends Omit<BadgeProps, 'tone'> {
  status: string;
  label?: React.ReactNode;
  toneMap?: Record<string, Tone>;
}

const LocalStatusBadge = ({ status, label, toneMap: _m, ...rest }: StatusBadgeProps) => (
  <LocalBadge {...rest}>{label ?? status}</LocalBadge>
);

/** Badge whose tone follows the status text (Active → success, Pending → warning, Failed → danger …). */
export const StatusBadge = fromLibrary('StatusBadge', LocalStatusBadge);

/* ------------------------------------------------------------------ Buttons */

type ButtonBase = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
};

export interface IconButtonProps extends ButtonBase {
  'aria-label': string;
  round?: boolean;
}

const LocalIconButton = ({ variant: _v, size: _s, loading: _l, round, className, type, ...rest }: IconButtonProps) => (
  <button
    type={type ?? 'button'}
    className={join('inline-flex items-center justify-center w-10 h-10 border border-gray-200 dark:border-[#262626]', round ? 'rounded-full' : 'rounded-[6px]', className)}
    {...rest}
  />
);

/** Icon-only button; `aria-label` is required. */
export const IconButton = fromLibrary('IconButton', LocalIconButton);

export interface DsButtonProps extends ButtonBase {
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

const LocalDsButton = ({ variant: _v, size: _s, loading: _l, leftIcon, rightIcon, fullWidth, className, type, children, ...rest }: DsButtonProps) => (
  <button
    type={type ?? 'button'}
    className={join('inline-flex items-center justify-center gap-2 h-10 px-5 rounded-[6px] text-sm font-semibold', fullWidth && 'w-full', className)}
    {...rest}
  >
    {leftIcon}
    {children}
    {rightIcon}
  </button>
);

/**
 * The library Button with its own API (default type "button", leftIcon/rightIcon, `link` variant).
 * The admin's `Button` in components/UI.tsx is the same component with the old defaults.
 */
export const DsButton = fromLibrary('Button', LocalDsButton);

/* ------------------------------------------------------------------- Inputs */

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  indeterminate?: boolean;
}

const LocalCheckbox = ({ label, description: _d, indeterminate: _i, className, ...rest }: CheckboxProps) => (
  <label className={join('inline-flex items-center gap-2 text-sm', className)}>
    <input type="checkbox" {...rest} />
    {label}
  </label>
);

export const Checkbox = fromLibrary('Checkbox', LocalCheckbox);

export interface DsInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  size?: 'sm' | 'md';
  leftIcon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerClassName?: string;
}

const LocalDsInput = ({ label, hint: _h, error, size: _s, leftIcon, rightSlot, containerClassName, className, ...rest }: DsInputProps) => (
  <label className={join('flex flex-col gap-1.5', containerClassName)}>
    {label && <span className="text-[10px] font-bold text-gray-500">{label}</span>}
    <span className="relative flex items-center">
      {leftIcon && <span className="absolute left-3 text-gray-400">{leftIcon}</span>}
      <input
        className={join('w-full h-10 px-3 border border-gray-200 dark:border-[#333] rounded-[6px] text-sm bg-white dark:bg-[#161616]', leftIcon && 'pl-9', className)}
        {...rest}
      />
      {rightSlot && <span className="absolute right-3">{rightSlot}</span>}
    </span>
    {error && <span className="text-[10px] text-red-600">{error}</span>}
  </label>
);

/** The library Input with its own API (label, hint, error, leftIcon, size). */
export const DsInput = fromLibrary('Input', LocalDsInput);

export interface SearchInputProps extends Omit<DsInputProps, 'leftIcon' | 'rightSlot' | 'type'> {
  onClear?: () => void;
}

const LocalSearchInput = ({ onClear: _c, ...rest }: SearchInputProps) => <LocalDsInput type="search" {...rest} />;

/** Toolbar search field (small, search icon, optional clear button). */
export const SearchInput = fromLibrary('SearchInput', LocalSearchInput);

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  containerClassName?: string;
}

const LocalTextarea = ({ label, hint: _h, error, containerClassName, className, ...rest }: TextareaProps) => (
  <label className={join('flex flex-col gap-1.5', containerClassName)}>
    {label && <span className="text-[10px] font-bold text-gray-500">{label}</span>}
    <textarea className={join('w-full p-3 border border-gray-200 dark:border-[#333] rounded-[6px] text-sm bg-white dark:bg-[#161616]', className)} {...rest} />
    {error && <span className="text-[10px] text-red-600">{error}</span>}
  </label>
);

export const Textarea = fromLibrary('Textarea', LocalTextarea);

export interface DsSelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  label?: React.ReactNode;
  error?: React.ReactNode;
  options?: (string | { label: React.ReactNode; value: string | number })[];
  placeholder?: string;
  size?: 'sm' | 'md';
  containerClassName?: string;
}

const LocalDsSelect = ({ label, error, options, placeholder, size: _s, containerClassName, className, children, ...rest }: DsSelectProps) => (
  <label className={join('flex flex-col gap-1.5', containerClassName)}>
    {label && <span className="text-[10px] font-bold text-gray-500">{label}</span>}
    <select className={join('w-full h-10 px-3 border border-gray-200 dark:border-[#333] rounded-[6px] text-sm bg-white dark:bg-[#161616]', className)} {...rest}>
      {placeholder && <option value="">{placeholder}</option>}
      {options
        ? options.map((o) =>
            typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={String(o.value)} value={o.value}>{o.label}</option>,
          )
        : children}
    </select>
    {error && <span className="text-[10px] text-red-600">{error}</span>}
  </label>
);

/** The library native Select with its own API (options, placeholder, size). */
export const DsSelect = fromLibrary('Select', LocalDsSelect);

export interface SwitchProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  checked: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  size?: 'sm' | 'md';
  layout?: 'inline' | 'field';
}

const LocalSwitch = ({ checked, onCheckedChange, label, description: _d, size: _s, layout: _l, className, ...rest }: SwitchProps) => (
  <span className={join('inline-flex items-center gap-3', className)}>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange?.(!checked)}
      className={join('relative w-11 h-6 rounded-full', checked ? 'bg-[#474D22]' : 'bg-gray-200 dark:bg-[#333]')}
      {...rest}
    >
      <span className={join('absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform', checked && 'translate-x-5')} />
    </button>
    {label && <span className="text-xs font-bold">{label}</span>}
  </span>
);

export const Switch = fromLibrary('Switch', LocalSwitch);

/* ----------------------------------------------------------------- Feedback */

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: Tone;
  title?: React.ReactNode;
  icon?: React.ReactNode | false;
  action?: React.ReactNode;
  onDismiss?: () => void;
}

const LocalAlert = ({ tone: _t, title, icon: _i, action, onDismiss: _d, className, children, ...rest }: AlertProps) => (
  <div role="status" className={join('p-4 border border-gray-200 rounded-[6px] text-sm', className)} {...rest}>
    {title && <p className="font-bold">{title}</p>}
    {children}
    {action}
  </div>
);

export const Alert = fromLibrary('Alert', LocalAlert);

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: Tone;
  size?: 'xs' | 'sm' | 'md';
  label?: React.ReactNode;
  valueLabel?: React.ReactNode;
  showValue?: boolean;
  thresholds?: boolean | { warnAt?: number; dangerAt?: number };
  className?: string;
}

const LocalProgressBar = ({ value, max = 100, className }: ProgressBarProps) => (
  <div className={join('h-2 w-full rounded-full bg-gray-100 dark:bg-[#262626] overflow-hidden', className)}>
    <div className="h-full bg-[#474D22]" style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
  </div>
);

export const ProgressBar = fromLibrary('ProgressBar', LocalProgressBar);

export interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  label?: string;
  className?: string;
}

const LocalSpinner = ({ className }: SpinnerProps) => (
  <span className={join('inline-block w-5 h-5 border-2 border-gray-300 border-t-[#474D22] rounded-full animate-spin', className)} />
);

export const Spinner = fromLibrary('Spinner', LocalSpinner);

export interface AvatarProps {
  name?: string;
  src?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const LocalAvatar = ({ name = '', className }: AvatarProps) => (
  <span className={join('inline-flex items-center justify-center w-9 h-9 rounded-full bg-gray-100 text-xs font-bold', className)}>
    {name
      .split(/\s+/)
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()}
  </span>
);

export const Avatar = fromLibrary('Avatar', LocalAvatar);

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  side?: 'top' | 'bottom';
}

const LocalTooltip = ({ content, children }: TooltipProps) => (
  <span title={typeof content === 'string' ? content : undefined}>{children}</span>
);

export const Tooltip = fromLibrary('Tooltip', LocalTooltip);

/* ------------------------------------------------------------------- Layout */

export interface PanelProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  accent?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  bodyClassName?: string;
}

const LocalPanel = ({ title, description, actions, footer, accent: _a, padding: _p, bodyClassName, className, children, ...rest }: PanelProps) => (
  <section className={join('bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] rounded-[6px]', className)} {...rest}>
    {(title || actions) && (
      <header className="flex items-center justify-between gap-4 px-6 py-4 border-b border-gray-200 dark:border-[#262626]">
        <div>
          {title && <h3 className="text-sm font-bold">{title}</h3>}
          {description && <p className="text-xs text-gray-500">{description}</p>}
        </div>
        {actions}
      </header>
    )}
    <div className={join('p-6', bodyClassName)}>{children}</div>
    {footer && <footer className="px-6 py-4 border-t border-gray-200 dark:border-[#262626]">{footer}</footer>}
  </section>
);

/** Card with a header (title, description, actions), body and optional footer. */
export const Panel = fromLibrary('Panel', LocalPanel);

export interface StatCardProps {
  label: React.ReactNode;
  value: React.ReactNode;
  delta?: number;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const LocalStatCard = ({ label, value, hint, icon, className }: StatCardProps) => (
  <div className={join('p-5 bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#262626] rounded-[6px]', className)}>
    <div className="flex items-center justify-between text-[10px] font-bold text-gray-500">
      {label}
      {icon}
    </div>
    <p className="mt-2 text-2xl font-bold">{value}</p>
    {hint && <p className="text-xs text-gray-500">{hint}</p>}
  </div>
);

export const StatCard = fromLibrary('StatCard', LocalStatCard);

/* -------------------------------------------------------------------- Modal */

export interface ConfirmDialogProps {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  confirmLabel?: React.ReactNode;
  cancelLabel?: React.ReactNode;
  tone?: 'warning' | 'danger' | 'info';
  loading?: boolean;
  icon?: React.ReactNode;
}

const LocalConfirmDialog = ({ open, onConfirm, onCancel, title, description, confirmLabel = 'Confirm', cancelLabel = 'Cancel' }: ConfirmDialogProps) =>
  open ? (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div role="dialog" aria-modal className="w-full max-w-sm p-6 bg-white dark:bg-[#111111] rounded-[6px]">
        <h2 className="text-lg font-bold">{title}</h2>
        {description && <p className="mt-2 text-sm text-gray-500">{description}</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onCancel} className="h-10 px-5 border border-gray-200 rounded-[6px]">
            {cancelLabel}
          </button>
          <button type="button" onClick={onConfirm} className="h-10 px-5 bg-[#474D22] text-white rounded-[6px]">
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  ) : null;

export const ConfirmDialog = fromLibrary('ConfirmDialog', LocalConfirmDialog);

/* -------------------------------------------------------------------- Table */

export interface EmptyStateProps {
  size?: 'compact' | 'full';
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

const LocalEmptyState = ({ title, description, icon, action, className }: EmptyStateProps) => (
  <div className={join('flex flex-col items-center justify-center py-16 text-center', className)}>
    {icon}
    <p className="mt-3 text-lg font-bold">{title}</p>
    {description && <p className="text-xs text-gray-500">{description}</p>}
    {action && <div className="mt-8">{action}</div>}
  </div>
);

export const EmptyState = fromLibrary('EmptyState', LocalEmptyState);

export interface StackedCellProps {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  initials?: string;
  onPrimaryClick?: (e: React.MouseEvent) => void;
}

const LocalStackedCell = ({ primary, secondary, initials }: StackedCellProps) => (
  <div className="flex items-center gap-3">
    {initials && <span className="w-9 h-9 flex items-center justify-center rounded bg-gray-100 text-xs font-bold">{initials}</span>}
    <div>
      <p className="text-sm font-bold">{primary}</p>
      {secondary && <p className="text-[11px] text-gray-500">{secondary}</p>}
    </div>
  </div>
);

/** Table cell with a bold first line, a small second line and optional initials. */
export const StackedCell = fromLibrary('StackedCell', LocalStackedCell);

/* --------------------------------------------------------------- FileUpload */

export interface FileUploadProps {
  onFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  buttonLabel?: React.ReactNode;
  variant?: 'compact' | 'dropzone';
  id?: string;
  className?: string;
}

const LocalFileUpload = ({ onFiles, accept, multiple, disabled, label, error, id, className }: FileUploadProps) => (
  <label className={join('flex flex-col gap-1.5', className)}>
    {label && <span className="text-[10px] font-bold text-gray-500">{label}</span>}
    <input
      id={id}
      type="file"
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      onChange={(e) => onFiles(Array.from(e.target.files ?? []))}
      className="block w-full text-xs"
    />
    {error && <span className="text-[10px] text-red-600">{error}</span>}
  </label>
);

/** File picker: `compact` (one form row) or `dropzone` (tall drop area). */
export const FileUpload = fromLibrary('FileUpload', LocalFileUpload);

/* --------------------------------------------------------------------- Menu */

export interface MenuItem {
  id: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
  selected?: boolean;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}

export interface MenuProps {
  trigger: React.ReactElement;
  items: MenuItem[];
  onSelect: (id: string, item: MenuItem) => void;
  align?: 'start' | 'end';
  widthClassName?: string;
  className?: string;
  'aria-label'?: string;
}

const LocalMenu = ({ trigger, items, onSelect, className }: MenuProps) => {
  const [open, setOpen] = React.useState(false);
  return (
    <div className={join('relative inline-block', className)}>
      {React.cloneElement(trigger as React.ReactElement<any>, { onClick: () => setOpen((o) => !o), 'aria-expanded': open })}
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-2 w-48 z-[100] p-1 bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-lg shadow-lg">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                onSelect(item.id, item);
              }}
              className="w-full px-3 py-2 text-left text-xs font-bold rounded-md hover:bg-gray-50 dark:hover:bg-[#262626]"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** Dropdown menu of actions or choices (`selected` marks the current choice). */
export const Menu = fromLibrary('Menu', LocalMenu);
