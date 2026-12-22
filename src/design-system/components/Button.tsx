import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../cn';
import { radius, tw } from '../tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md' | 'lg';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-brand-dark text-white hover:bg-[#3A3F1C] dark:bg-brand-medium dark:hover:bg-brand-dark',
  secondary: 'bg-[#393939] text-white hover:bg-[#4C4C4C] dark:bg-brand-secondary-dark dark:hover:bg-brand-secondary-hover-dark',
  outline:
    'bg-white text-[#161616] border border-gray-200 hover:bg-gray-50 hover:border-gray-300 dark:bg-transparent dark:text-white dark:border-brand-border-gray dark:hover:bg-brand-hover-dark',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 hover:text-[#161616] dark:text-gray-400 dark:hover:bg-brand-hover-dark dark:hover:text-white',
  danger: 'bg-[#DA1E28] text-white hover:bg-[#B81922]',
  link: 'bg-transparent text-brand-dark hover:underline underline-offset-4 dark:text-brand-light-green px-0 h-auto',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-4 text-xs gap-1.5',
  md: 'h-10 px-5 text-sm gap-2',
  lg: 'h-12 px-8 text-base gap-2',
};

const iconSizes: Record<ButtonSize, string> = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' };

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading,
  leftIcon,
  rightIcon,
  fullWidth,
  disabled,
  className,
  children,
  ...rest
}) => (
  <button
    type="button"
    disabled={disabled || loading}
    className={cn(
      'inline-flex items-center justify-center font-bold whitespace-nowrap transition-colors',
      'disabled:opacity-50 disabled:cursor-not-allowed',
      radius.standard,
      tw.focusRing,
      sizes[size],
      variants[variant],
      fullWidth && 'w-full',
      className,
    )}
    {...rest}
  >
    {loading ? <Loader2 size={size === 'sm' ? 14 : 16} className="animate-spin" /> : leftIcon}
    {children}
    {!loading && rightIcon}
  </button>
);

export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Round icon buttons are used for "back" in page headers. */
  round?: boolean;
  'aria-label': string;
}

export const IconButton: React.FC<IconButtonProps> = ({ variant = 'ghost', size = 'md', round, className, children, ...rest }) => (
  <button
    type="button"
    className={cn(
      'inline-flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
      round ? radius.full : radius.standard,
      tw.focusRing,
      iconSizes[size],
      variants[variant],
      className,
    )}
    {...rest}
  >
    {children}
  </button>
);

/** Buttons joined into one control, e.g. view switches (Day / Week / Month). */
export const ButtonGroup: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div
    className={cn(
      'inline-flex [&>button]:rounded-none [&>button:first-child]:rounded-l-[6px] [&>button:last-child]:rounded-r-[6px] [&>button+button]:-ml-px',
      className,
    )}
  >
    {children}
  </div>
);
