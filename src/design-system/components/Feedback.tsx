import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Info, Loader2, X, XCircle } from 'lucide-react';
import { cn } from '../cn';
import { motion, radius, tone as toneMap, type Tone, type } from '../tokens';

/* ------------------------------------------------------------------ Badge */

export const Badge: React.FC<{ tone?: Tone; dot?: boolean; className?: string; children: React.ReactNode }> = ({
  tone = 'neutral',
  dot,
  className,
  children,
}) => (
  <span
    className={cn(
      'inline-flex items-center gap-1.5 px-2.5 py-1 border text-[10px] font-bold whitespace-nowrap',
      radius.tiny,
      toneMap[tone].soft,
      className,
    )}
  >
    {dot && <span className={cn('w-1.5 h-1.5 rounded-full', toneMap[tone].dot)} />}
    {children}
  </span>
);

/** Document / process statuses used across OctoSuite, mapped to tones once. */
export const STATUS_TONE: Record<string, Tone> = {
  Active: 'success',
  Delivered: 'success',
  Processed: 'success',
  Success: 'success',
  Pending: 'warning',
  Processing: 'info',
  'In progress': 'info',
  Scheduled: 'info',
  Failed: 'danger',
  Error: 'danger',
  Rejected: 'danger',
  Inactive: 'neutral',
  Draft: 'neutral',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => (
  <Badge tone={STATUS_TONE[status] ?? 'neutral'} dot>
    {status}
  </Badge>
);

/* ------------------------------------------------------------ ProgressBar */

export interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: Tone;
  size?: 'xs' | 'sm' | 'md';
  label?: string;
  /** Text on the right of the label, e.g. "8,450 / 10,000". Defaults to the percentage. */
  valueLabel?: string;
  showValue?: boolean;
  /** Turn the bar amber at 80 % and red at 95 % (usage meters). */
  thresholds?: boolean;
  indeterminate?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  tone = 'brand',
  size = 'sm',
  label,
  valueLabel,
  showValue = true,
  thresholds,
  indeterminate,
  className,
}) => {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const effectiveTone: Tone = thresholds ? (pct >= 95 ? 'danger' : pct >= 80 ? 'warning' : tone) : tone;
  const height = { xs: 'h-1', sm: 'h-2', md: 'h-3' }[size];
  return (
    <div className={cn('w-full', className)}>
      {(label || showValue) && !indeterminate && (
        <div className="flex items-baseline justify-between mb-2">
          {label && <span className={type.label}>{label}</span>}
          {showValue && <span className="text-[10px] font-bold text-gray-400">{valueLabel ?? `${Math.round(pct)}%`}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        aria-label={label}
        className={cn('w-full bg-gray-200 dark:bg-brand-border-gray rounded-full overflow-hidden relative', height)}
      >
        {indeterminate ? (
          <div className={cn('absolute inset-y-0 w-1/3 rounded-full ds-progress-indeterminate', toneMap[tone].solid)} />
        ) : (
          <div className={cn('h-full rounded-full', motion.progress, toneMap[effectiveTone].solid)} style={{ width: `${pct}%` }} />
        )}
      </div>
    </div>
  );
};

/** Several values in one bar, e.g. delivery split per channel. */
export const SegmentedProgress: React.FC<{
  segments: { label: string; value: number; color: string }[];
  className?: string;
}> = ({ segments, className }) => {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className={cn('w-full', className)}>
      <div className="flex h-2 w-full rounded-full overflow-hidden bg-gray-200 dark:bg-brand-border-gray gap-px">
        {segments.map((s) => (
          <div key={s.label} title={`${s.label}: ${s.value}`} style={{ width: `${(s.value / total) * 100}%`, background: s.color }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
        {segments.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-600 dark:text-gray-400">
            <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
            {s.label}
            <span className="font-bold text-[#161616] dark:text-white">{Math.round((s.value / total) * 100)}%</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export const CircularProgress: React.FC<{ value: number; size?: number; stroke?: number; tone?: Tone; label?: string }> = ({
  value,
  size = 72,
  stroke = 6,
  tone = 'brand',
  label,
}) => {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  const strokeClass: Record<Tone, string> = {
    brand: 'stroke-brand-medium',
    success: 'stroke-[#198038]',
    warning: 'stroke-[#F1C21B]',
    danger: 'stroke-[#DA1E28]',
    info: 'stroke-[#0043CE]',
    neutral: 'stroke-gray-500',
  };
  return (
    <div className="inline-flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90" role="img" aria-label={`${label ?? 'Progress'} ${pct}%`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-gray-200 dark:stroke-[#333]" />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={c - (pct / 100) * c}
            className={cn(strokeClass[tone], motion.progress)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-black text-[#161616] dark:text-white">{pct}%</span>
      </div>
      {label && <span className={type.label}>{label}</span>}
    </div>
  );
};

/** Wizard steps (onboarding, channel setup). */
export const Steps: React.FC<{ steps: string[]; current: number }> = ({ steps, current }) => (
  <ol className="flex items-center w-full">
    {steps.map((s, i) => {
      const done = i < current;
      const active = i === current;
      return (
        <li key={s} className={cn('flex items-center', i < steps.length - 1 && 'flex-1')}>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2',
                done && 'bg-brand-dark border-brand-dark text-white dark:bg-brand-medium dark:border-brand-medium',
                active && 'border-brand-dark text-brand-dark dark:border-brand-light-green dark:text-brand-light-green',
                !done && !active && 'border-gray-200 text-gray-400 dark:border-brand-border-gray',
              )}
            >
              {done ? <Check size={14} strokeWidth={3} /> : i + 1}
            </span>
            <span className={cn('text-xs font-bold', active || done ? 'text-[#161616] dark:text-white' : 'text-gray-400')}>{s}</span>
          </div>
          {i < steps.length - 1 && (
            <span className={cn('flex-1 h-0.5 mx-3', done ? 'bg-brand-dark dark:bg-brand-medium' : 'bg-gray-200 dark:bg-brand-border-gray')} />
          )}
        </li>
      );
    })}
  </ol>
);

/* ---------------------------------------------------------------- Spinner */

export const Spinner: React.FC<{ size?: number; className?: string }> = ({ size = 20, className }) => (
  <Loader2 size={size} className={cn('animate-spin text-brand-dark dark:text-brand-light-green', className)} aria-label="Loading" />
);

/* --------------------------------------------------------------- Skeleton */

export const Skeleton: React.FC<{ className?: string; circle?: boolean }> = ({ className, circle }) => (
  <div className={cn('animate-pulse bg-gray-200 dark:bg-brand-hover-dark', circle ? 'rounded-full' : 'rounded', className)} />
);

/* ------------------------------------------------------------------ Alert */

const alertIcon: Record<Tone, React.ReactNode> = {
  neutral: <Info size={16} />,
  brand: <Info size={16} />,
  info: <Info size={16} />,
  success: <CheckCircle2 size={16} />,
  warning: <AlertTriangle size={16} />,
  danger: <XCircle size={16} />,
};

export const Alert: React.FC<{
  tone?: Tone;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  onDismiss?: () => void;
}> = ({ tone = 'info', title, children, action, onDismiss }) => (
  <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex gap-3 p-4 border', radius.standard, toneMap[tone].soft)}>
    <span className="mt-0.5 shrink-0">{alertIcon[tone]}</span>
    <div className="flex-1 min-w-0">
      {title && <p className="text-sm font-bold">{title}</p>}
      {children && <div className="text-xs font-medium mt-0.5 opacity-90">{children}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
    {onDismiss && (
      <button type="button" onClick={onDismiss} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100">
        <X size={14} />
      </button>
    )}
  </div>
);

/* ------------------------------------------------------------------ Toast */

/** Static toast look. In the app, toasts are fired via useToast() / the library Toaster. */
export const ToastCard: React.FC<{ tone?: 'success' | 'danger' | 'info' | 'warning'; title: string; message?: string }> = ({
  tone = 'success',
  title,
  message,
}) => (
  <div className={cn('flex items-start gap-3 w-80 p-4 border shadow-lg bg-white dark:bg-brand-card-dark border-gray-200 dark:border-brand-border-dark', radius.standard)}>
    <span className={cn('mt-0.5', toneMap[tone].text)}>{alertIcon[tone]}</span>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-bold text-[#161616] dark:text-white">{title}</p>
      {message && <p className={cn(type.caption, 'mt-0.5')}>{message}</p>}
    </div>
    <X size={14} className="text-gray-400 shrink-0" />
  </div>
);

/* ---------------------------------------------------------------- Tooltip */

export const Tooltip: React.FC<{ content: string; side?: 'top' | 'bottom'; children: React.ReactNode }> = ({ content, side = 'top', children }) => {
  const [open, setOpen] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          className={cn(
            'absolute left-1/2 -translate-x-1/2 z-40 px-2.5 py-1.5 rounded text-[11px] font-medium whitespace-nowrap pointer-events-none',
            'bg-[#161616] text-white dark:bg-white dark:text-[#161616] shadow-lg',
            side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2',
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
};

/* ----------------------------------------------------------------- Avatar */

export const Avatar: React.FC<{ name: string; src?: string; size?: 'sm' | 'md' | 'lg' }> = ({ name, src, size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const dim = { sm: 'w-7 h-7 text-[10px]', md: 'w-9 h-9 text-xs', lg: 'w-12 h-12 text-sm' }[size];
  return src ? (
    <img src={src} alt={name} className={cn('rounded-full object-cover', dim)} />
  ) : (
    <span
      aria-label={name}
      className={cn('rounded-full inline-flex items-center justify-center font-bold bg-brand-dark text-white dark:bg-brand-medium shrink-0', dim)}
    >
      {initials}
    </span>
  );
};
