/**
 * OctoSuite Design System — tokens
 *
 * Every value here is taken from what the admin and the WC library already
 * use (src/components/UI.tsx, constants/theme.ts, the library's
 * theme/defaultTheme.ts and index.css). Nothing new was invented: this file
 * gives the existing style one name per value.
 *
 * Two ways to use a token:
 *   1. The raw value (hex / px) for charts, canvas, inline styles.
 *   2. The Tailwind class recipe (`tw.*`) for components. The class names
 *      (`brand-dark`, `brand-card-dark`…) exist in BOTH the admin's Tailwind
 *      config and the WC library's Tailwind v4 theme, so a component moves
 *      between the two projects unchanged.
 */

export const color = {
  brand: {
    primary: '#474D22', // brand-dark      — primary actions, active state (themeable: --color-primary)
    primaryHover: '#3A3F1C',
    accent: '#717C26', // brand-medium    — progress, links, dark-mode primary
    accentLight: '#B5BF50', // brand-light-green
    teal: '#57B5AB', // brand-bright
    cream: '#FCFCEB', // brand-secondary — app background (light), themeable: --color-secondary
  },
  light: {
    canvas: '#F5F7FA', // page background inside the shell
    surface: '#FFFFFF', // cards, panels, sidebar
    subtle: '#F9FAFB', // table header
    muted: '#F4F4F4',
    border: '#E5E7EB', // gray-200
    divider: '#F3F4F6', // gray-100
    text: '#161616',
    textMuted: '#6B7280', // gray-500
  },
  dark: {
    canvas: '#050505', // brand-surface-dark
    sidebar: '#0A0A0A', // brand-black
    surface: '#111111', // brand-card-dark
    field: '#161616', // brand-text — inputs, table header
    hover: '#1A1A1A', // brand-hover-dark
    border: '#262626', // brand-border-dark
    borderStrong: '#333333', // brand-border-gray — input borders
    secondary: '#393939', // brand-secondary-dark — secondary button
    text: '#FFFFFF',
    textMuted: '#9CA3AF', // gray-400
  },
  status: {
    success: '#198038',
    danger: '#DA1E28',
    info: '#0043CE',
    warning: '#F1C21B',
  },
  channel: {
    edi: '#474D22',
    ebill: '#474D22',
    email: '#005D5D',
    print: '#8A3800',
  },
} as const;

export const font = {
  family: "'Inter', sans-serif",
  base: '14px',
} as const;

/** Type scale: the combinations that appear most often in the codebase. */
export const type = {
  display: 'text-3xl font-light tracking-tight text-[#161616] dark:text-white', // page titles (PageHeader)
  kpi: 'text-3xl font-black text-[#161616] dark:text-white', // big numbers on dashboard cards
  h1: 'text-2xl font-bold text-[#161616] dark:text-white',
  h2: 'text-xl font-bold text-[#161616] dark:text-white',
  h3: 'text-lg font-bold text-[#161616] dark:text-white',
  title: 'text-sm font-bold text-[#161616] dark:text-white', // card / panel titles
  body: 'text-sm font-medium text-gray-700 dark:text-gray-300',
  bodySmall: 'text-xs font-medium text-gray-600 dark:text-gray-400',
  caption: 'text-[11px] font-medium text-gray-500 dark:text-gray-400',
  label: 'text-[10px] font-bold tracking-[0.05em] text-gray-500 dark:text-gray-400', // form labels, table headers, badges — the most used style (300+ uses)
  overline: 'text-[10px] font-black text-gray-400 dark:text-gray-500',
  mono: 'font-mono text-xs text-gray-600 dark:text-gray-400',
} as const;

export const radius = {
  tiny: 'rounded-[3px]', // badges, checkboxes
  standard: 'rounded-[6px]', // cards, inputs, buttons
  modal: 'rounded-lg',
  full: 'rounded-full',
  /** library default (defaultTheme.borderRadius) */
  library: '4px',
} as const;

/** OctoSuite is a flat UI: elevation comes from borders, not shadows. */
export const elevation = {
  flat: 'shadow-none',
  raised: 'shadow-sm', // active segmented tab, dropdown menu
  overlay: 'shadow-2xl', // modal, popover
} as const;

export const space = {
  pagePadding: 'p-6 md:p-8',
  cardPadding: 'p-6',
  stack: 'space-y-6',
  gridGap: 'gap-6',
} as const;

export const motion = {
  base: 'transition-all duration-300 ease-out',
  colors: 'transition-colors duration-200',
  progress: 'transition-all duration-1000',
} as const;

export const size = {
  control: { sm: 'h-8', md: 'h-10', lg: 'h-12', input: 'h-11' },
  topbar: 'h-12',
  sidebar: { expanded: 'w-[17rem]', collapsed: 'w-[3.5rem]', item: 'h-10' },
} as const;

/** Reusable class recipes shared by several components. */
export const tw = {
  surface: 'bg-white dark:bg-brand-card-dark border border-gray-200 dark:border-brand-border-dark',
  field:
    'w-full bg-white dark:bg-brand-text border border-gray-200 dark:border-brand-border-gray text-sm text-[#161616] dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-600 outline-none ' +
    'focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/10 dark:focus:border-brand-medium dark:focus:ring-brand-medium/20 ' +
    'disabled:bg-gray-50 disabled:text-gray-400 dark:disabled:bg-brand-hover-dark dark:disabled:text-gray-600 disabled:cursor-not-allowed transition-colors',
  fieldError: 'border-red-500 dark:border-red-500 focus:border-red-500 focus:ring-red-500/10',
  focusRing: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-dark/30 dark:focus-visible:ring-brand-medium/40',
  hoverRow: 'hover:bg-gray-50 dark:hover:bg-brand-hover-dark',
} as const;

export type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'info';

/** Status palette used by badges, alerts and progress bars. */
export const tone: Record<Tone, { soft: string; solid: string; text: string; dot: string }> = {
  neutral: {
    soft: 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-white/5 dark:text-gray-300 dark:border-brand-border-dark',
    solid: 'bg-gray-500',
    text: 'text-gray-600 dark:text-gray-400',
    dot: 'bg-gray-400',
  },
  brand: {
    soft: 'bg-brand-secondary text-brand-dark border-brand-dark/20 dark:bg-brand-medium/15 dark:text-brand-light-green dark:border-brand-medium/30',
    solid: 'bg-brand-medium',
    text: 'text-brand-dark dark:text-brand-light-green',
    dot: 'bg-brand-medium',
  },
  success: {
    soft: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/40',
    solid: 'bg-[#198038]',
    text: 'text-green-700 dark:text-green-400',
    dot: 'bg-green-500',
  },
  warning: {
    soft: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/40',
    solid: 'bg-[#F1C21B]',
    text: 'text-amber-700 dark:text-amber-400',
    dot: 'bg-amber-500',
  },
  danger: {
    soft: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/40',
    solid: 'bg-[#DA1E28]',
    text: 'text-red-700 dark:text-red-400',
    dot: 'bg-red-500',
  },
  info: {
    soft: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/40',
    solid: 'bg-[#0043CE]',
    text: 'text-blue-700 dark:text-blue-400',
    dot: 'bg-blue-500',
  },
};
