import React, { useEffect } from 'react';
import { ArrowLeft, ChevronRight, TrendingDown, TrendingUp, X } from 'lucide-react';
import { cn } from '../cn';
import { radius, tw, type } from '../tokens';
import { IconButton } from './Button';

/* ------------------------------------------------------------ Card / Panel */

export interface PanelProps {
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  /** Olive top border used on highlighted cards (plans, summary). */
  accent?: boolean;
  /** Remove body padding — for tables inside a panel. */
  flush?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ title, description, actions, footer, accent, flush, className, children }) => (
  <section className={cn(tw.surface, radius.standard, 'overflow-hidden', accent && 'border-t-4 border-t-brand-medium dark:border-t-brand-medium', className)}>
    {(title || actions) && (
      <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100 dark:border-brand-border-dark">
        <div className="min-w-0">
          {title && <h3 className={type.title}>{title}</h3>}
          {description && <p className={cn(type.caption, 'mt-0.5')}>{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </header>
    )}
    <div className={flush ? '' : 'p-6'}>{children}</div>
    {footer && (
      <footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-brand-border-dark bg-gray-50/60 dark:bg-brand-text">
        {footer}
      </footer>
    )}
  </section>
);

/** Plain bordered box without a header. */
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }> = ({ interactive, className, ...rest }) => (
  <div
    className={cn(
      tw.surface,
      radius.standard,
      'p-6',
      interactive && 'cursor-pointer hover:border-gray-300 dark:hover:border-brand-border-gray transition-colors',
      className,
    )}
    {...rest}
  />
);

/* -------------------------------------------------------------- StatCard */

export const StatCard: React.FC<{
  label: string;
  value: string;
  delta?: number;
  hint?: string;
  icon?: React.ReactNode;
}> = ({ label, value, delta, hint, icon }) => (
  <Card className="flex flex-col gap-3">
    <div className="flex items-center justify-between">
      <span className={type.label}>{label}</span>
      {icon && <span className="text-gray-400">{icon}</span>}
    </div>
    <span className={type.kpi}>{value}</span>
    {(delta !== undefined || hint) && (
      <div className="flex items-center gap-2">
        {delta !== undefined && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-[11px] font-bold',
              delta >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-600 dark:text-red-400',
            )}
          >
            {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {delta >= 0 ? '+' : ''}
            {delta}%
          </span>
        )}
        {hint && <span className={type.caption}>{hint}</span>}
      </div>
    )}
  </Card>
);

/* ----------------------------------------------------------- Breadcrumbs */

export interface Crumb {
  label: string;
  onClick?: () => void;
}

export const Breadcrumbs: React.FC<{ items: Crumb[] }> = ({ items }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex items-center flex-wrap gap-1.5 text-[10px] font-bold text-gray-400">
      {items.map((c, i) => {
        const last = i === items.length - 1;
        return (
          <li key={i} className="inline-flex items-center gap-1.5">
            {c.onClick && !last ? (
              <button type="button" onClick={c.onClick} className="hover:text-brand-dark dark:hover:text-white transition-colors">
                {c.label}
              </button>
            ) : (
              <span aria-current={last ? 'page' : undefined} className={last ? 'text-gray-600 dark:text-gray-300' : ''}>
                {c.label}
              </span>
            )}
            {!last && <ChevronRight size={10} />}
          </li>
        );
      })}
    </ol>
  </nav>
);

/* ------------------------------------------------------------ PageHeader */

export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  breadcrumbs?: Crumb[];
  onBack?: () => void;
  actions?: React.ReactNode;
}> = ({ title, subtitle, breadcrumbs, onBack, actions }) => (
  <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
    <div className="flex items-start gap-4 min-w-0">
      {onBack && (
        <IconButton aria-label="Back" variant="outline" round onClick={onBack} className="mt-1 shrink-0">
          <ArrowLeft size={16} />
        </IconButton>
      )}
      <div className="min-w-0 space-y-2">
        {breadcrumbs && <Breadcrumbs items={breadcrumbs} />}
        <h1 className={type.display}>{title}</h1>
        {subtitle && <p className={type.bodySmall}>{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
  </header>
);

/* --------------------------------------------------------------- Divider */

export const Divider: React.FC<{ label?: string; className?: string }> = ({ label, className }) =>
  label ? (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="flex-1 h-px bg-gray-200 dark:bg-brand-border-dark" />
      <span className={type.overline}>{label}</span>
      <span className="flex-1 h-px bg-gray-200 dark:bg-brand-border-dark" />
    </div>
  ) : (
    <hr className={cn('border-0 h-px bg-gray-200 dark:bg-brand-border-dark', className)} />
  );

/* ----------------------------------------------------------------- Modal */

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  children?: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, description, footer, size = 'md', children }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 dark:bg-black/70 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'relative w-full bg-white dark:bg-brand-card-dark border border-gray-200 dark:border-brand-border-dark shadow-2xl',
          radius.modal,
          { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-2xl' }[size],
        )}
      >
        <header className="flex items-start justify-between gap-4 px-6 py-4 border-b border-gray-100 dark:border-brand-border-dark">
          <div>
            <h2 className="text-base font-bold text-[#161616] dark:text-white">{title}</h2>
            {description && <p className={cn(type.caption, 'mt-0.5')}>{description}</p>}
          </div>
          <IconButton aria-label="Close" size="sm" onClick={onClose}>
            <X size={16} />
          </IconButton>
        </header>
        <div className="px-6 py-5">{children}</div>
        {footer && (
          <footer className="flex justify-end gap-3 px-6 py-4 border-t border-gray-100 dark:border-brand-border-dark bg-gray-50/60 dark:bg-brand-text rounded-b-lg">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
};
