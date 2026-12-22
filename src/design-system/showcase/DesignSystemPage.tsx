import React, { useEffect, useState } from 'react';
import {
  Activity, Bell, Building, CheckCircle2, Copy, CreditCard, Download, FileText, Filter, LayoutDashboard, Mail, Moon,
  Palette, Plus, Printer, Send, Settings, Sun, Trash2, Truck, Type, Users, Zap,
} from 'lucide-react';
import {
  Alert, Avatar, Badge, Breadcrumbs, Button, ButtonGroup, Card, Checkbox, CircularProgress, DataTable, Divider,
  EmptyState, IconButton, Input, Modal, PageHeader, Pagination, Panel, ProgressBar, Radio, SearchInput, Select,
  SegmentedProgress, SelectionCard, Sidebar, Skeleton, Spinner, StatCard, StatusBadge, Steps, Table, Tabs, Tbody, Td,
  Textarea, Th, Thead, ToastCard, Toggle, Tooltip, Tr, color, type, tone, cn, type Column, type NavSection, type Tone,
} from '../index';

/* ---------------------------------------------------------------- helpers */

const Section: React.FC<{ id: string; title: string; description: string; children: React.ReactNode }> = ({ id, title, description, children }) => (
  <section id={id} className="scroll-mt-6 space-y-5">
    <div>
      <h2 className={type.h2}>{title}</h2>
      <p className={cn(type.bodySmall, 'mt-1 max-w-2xl')}>{description}</p>
    </div>
    {children}
  </section>
);

/** A labelled demo box with the class recipe underneath. */
const Specimen: React.FC<{ title: string; code?: string; className?: string; children: React.ReactNode }> = ({ title, code, className, children }) => (
  <div className="bg-white dark:bg-brand-card-dark border border-gray-200 dark:border-brand-border-dark rounded-[6px] overflow-hidden">
    <div className="px-5 py-3 border-b border-gray-100 dark:border-brand-border-dark">
      <span className={type.label}>{title}</span>
    </div>
    <div className={cn('p-6', className)}>{children}</div>
    {code && (
      <pre className="px-5 py-3 border-t border-gray-100 dark:border-brand-border-dark bg-[#F9FAFB] dark:bg-brand-text text-[11px] leading-relaxed text-gray-600 dark:text-gray-400 overflow-x-auto custom-scrollbar">
        <code>{code}</code>
      </pre>
    )}
  </div>
);

const Swatch: React.FC<{ name: string; value: string; token?: string; dark?: boolean }> = ({ name, value, token, dark }) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard?.writeText(value).catch(() => undefined);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="text-left group flex flex-col self-start"
    >
      <span
        className={cn('block h-16 rounded-[6px] border', dark ? 'border-white/10' : 'border-black/5')}
        style={{ background: value }}
      />
      <span className="flex items-center justify-between mt-2">
        <span className="text-xs font-bold text-[#161616] dark:text-white">{name}</span>
        {copied ? <CheckCircle2 size={12} className="text-green-600" /> : <Copy size={12} className="text-gray-300 opacity-0 group-hover:opacity-100" />}
      </span>
      <span className="block font-mono text-[10px] text-gray-500 dark:text-gray-400">{value}</span>
      {token && <span className="block font-mono text-[10px] text-gray-400 dark:text-gray-500">{token}</span>}
    </button>
  );
};

/* ------------------------------------------------------------ sample data */

interface InvoiceRow {
  id: string;
  number: string;
  company: string;
  channel: 'eBill' | 'Email' | 'Print' | 'EDI';
  amount: number;
  date: string;
  status: string;
}

const COMPANIES = ['Müller Logistik GmbH', 'Alpine Retail AG', 'Nordwind Energie', 'Helvetia Foods', 'Rhein Medical', 'Lumen Systems'];
const CHANNELS: InvoiceRow['channel'][] = ['eBill', 'Email', 'Print', 'EDI'];
const STATUSES = ['Delivered', 'Pending', 'Processing', 'Failed', 'Delivered', 'Delivered'];
const INVOICES: InvoiceRow[] = Array.from({ length: 34 }, (_, i) => ({
  id: `inv-${i + 1}`,
  number: `INV-2026-${String(1040 + i).padStart(5, '0')}`,
  company: COMPANIES[i % COMPANIES.length],
  channel: CHANNELS[(i * 7) % CHANNELS.length],
  amount: Math.round(((i * 7919) % 9000) + 120 + ((i * 37) % 100) / 100),
  date: `2026-12-${String(16 - (i % 15)).padStart(2, '0')}`,
  status: STATUSES[(i * 5) % STATUSES.length],
}));

const channelIcon: Record<InvoiceRow['channel'], React.ReactNode> = {
  eBill: <Zap size={14} />,
  Email: <Mail size={14} />,
  Print: <Printer size={14} />,
  EDI: <Send size={14} />,
};

const invoiceColumns: Column<InvoiceRow>[] = [
  { key: 'number', header: 'Invoice no.', sortable: true, render: (r) => <span className="font-bold">{r.number}</span> },
  { key: 'company', header: 'Company', sortable: true },
  {
    key: 'channel',
    header: 'Channel',
    sortable: true,
    render: (r) => (
      <span className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-300">
        {channelIcon[r.channel]}
        {r.channel}
      </span>
    ),
  },
  { key: 'date', header: 'Date', sortable: true, render: (r) => <span className="text-gray-500 dark:text-gray-400">{r.date}</span> },
  {
    key: 'amount',
    header: 'Amount',
    sortable: true,
    align: 'right',
    render: (r) => <span className="tabular-nums">CHF {r.amount.toLocaleString('de-CH', { minimumFractionDigits: 2 })}</span>,
  },
  { key: 'status', header: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
];

/** Product navigation used for the sidebar demo (three levels). */
const APP_NAV: NavSection[] = [
  {
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
      {
        id: 'debtors',
        label: 'Debtors',
        icon: <FileText size={20} />,
        children: [
          { id: 'debtors-invoice', label: 'Invoice', badge: 12 },
          { id: 'debtors-orders', label: 'Orders' },
          { id: 'debtors-delivery', label: 'Delivery notes' },
          { id: 'debtors-credit', label: 'Credit notes' },
        ],
      },
      {
        id: 'creditors',
        label: 'Creditors',
        icon: <Truck size={20} />,
        children: [
          { id: 'creditors-invoice', label: 'Invoice' },
          { id: 'creditors-orders', label: 'Orders' },
        ],
      },
      { id: 'logs', label: 'Logs', icon: <Activity size={20} /> },
      { id: 'companies', label: 'Companies', icon: <Building size={20} /> },
    ],
  },
  {
    title: 'Settings',
    items: [
      {
        id: 'settings',
        label: 'Configuration',
        icon: <Settings size={20} />,
        children: [
          { id: 'settings-org', label: 'Organization' },
          {
            id: 'settings-channels',
            label: 'Channels',
            children: [
              { id: 'ch-ebill', label: 'eBill' },
              { id: 'ch-email', label: 'Email' },
              { id: 'ch-print', label: 'Print' },
              { id: 'ch-edi', label: 'EDI', badge: 'New' },
            ],
          },
          { id: 'settings-users', label: 'Users' },
        ],
      },
      { id: 'plans', label: 'Plan & billing', icon: <CreditCard size={20} /> },
    ],
  },
];

/** Navigation of this showcase page itself (also uses the nested Sidebar). */
const DOC_NAV: NavSection[] = [
  {
    items: [
      { id: 'grp-foundations', label: 'Foundations', icon: <Palette size={18} />, children: [
        { id: 'colors', label: 'Colours' },
        { id: 'typography', label: 'Typography' },
        { id: 'shape', label: 'Radius, spacing, elevation' },
      ] },
    ],
  },
  {
    title: 'Components',
    items: [
      { id: 'grp-actions', label: 'Actions & forms', icon: <Type size={18} />, children: [
        { id: 'buttons', label: 'Buttons' },
        { id: 'inputs', label: 'Input fields' },
        { id: 'selection', label: 'Selection controls' },
      ] },
      { id: 'grp-nav', label: 'Navigation', icon: <LayoutDashboard size={18} />, children: [
        { id: 'tabs', label: 'Tabs' },
        { id: 'sidebar', label: 'Sidebar (nested)' },
        { id: 'header', label: 'Page header & breadcrumbs' },
      ] },
      { id: 'grp-data', label: 'Data display', icon: <FileText size={18} />, children: [
        { id: 'panels', label: 'Panels & cards' },
        { id: 'badges', label: 'Badges & status' },
        { id: 'tables', label: 'Tables' },
      ] },
      { id: 'grp-feedback', label: 'Feedback', icon: <Bell size={18} />, children: [
        { id: 'progress', label: 'Progress' },
        { id: 'alerts', label: 'Alerts & toasts' },
        { id: 'loading', label: 'Loading & tooltips' },
        { id: 'modal', label: 'Modal' },
      ] },
    ],
  },
];

/* ------------------------------------------------------------------- page */

const useDarkMode = () => {
  // The saved preference wins: index.html starts with class="dark" and this page has no topbar.
  const [dark, setDark] = useState(() => {
    try {
      const saved = localStorage.getItem('theme');
      if (saved) return saved === 'dark';
    } catch {
      /* storage unavailable */
    }
    return document.documentElement.classList.contains('dark');
  });
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    try {
      localStorage.setItem('theme', dark ? 'dark' : 'light');
    } catch {
      /* storage unavailable */
    }
  }, [dark]);
  return [dark, setDark] as const;
};

const DesignSystemPage: React.FC = () => {
  const [dark, setDark] = useDarkMode();
  const [docActive, setDocActive] = useState('colors');

  // demo state
  const [tab1, setTab1] = useState('overview');
  const [tab2, setTab2] = useState('month');
  const [tab3, setTab3] = useState('all');
  const [appActive, setAppActive] = useState('ch-email');
  const [collapsed, setCollapsed] = useState(false);
  const [search, setSearch] = useState('');
  const [selectValue, setSelectValue] = useState('ebill');
  const [checks, setChecks] = useState({ a: true, b: false });
  const [radio, setRadio] = useState('daily');
  const [toggles, setToggles] = useState({ a: true, b: false });
  const [card, setCard] = useState('ebill');
  const [selected, setSelected] = useState<string[]>([]);
  const [tableLoading, setTableLoading] = useState(false);
  const [page, setPage] = useState(3);
  const [pageSize, setPageSize] = useState(10);
  const [modalOpen, setModalOpen] = useState(false);
  const [usage, setUsage] = useState(84.5);

  const filteredInvoices = INVOICES.filter(
    (r) => (tab3 === 'all' || r.status.toLowerCase() === tab3) && (r.number + r.company).toLowerCase().includes(search.toLowerCase()),
  );

  // Scroll-spy: highlight the section currently at the top of the content area.
  useEffect(() => {
    const root = document.getElementById('ds-main');
    if (!root) return;
    const ids = DOC_NAV.flatMap((s) => s.items.flatMap((i) => (i.children ?? [i]).map((c) => c.id)));
    const onScroll = () => {
      const top = root.getBoundingClientRect().top + 120;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= top) current = id;
      }
      setDocActive(current);
    };
    root.addEventListener('scroll', onScroll, { passive: true });
    return () => root.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = (id: string) => {
    setDocActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex h-screen bg-[#F5F7FA] dark:bg-brand-surface-dark font-sans overflow-hidden">
      <Sidebar
        sections={DOC_NAV}
        activeId={docActive}
        onSelect={goTo}
        header={
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-[6px] bg-brand-dark dark:bg-brand-medium text-white flex items-center justify-center text-[10px] font-black">OS</span>
            <span className="text-xs font-bold">OctoSuite Design System</span>
          </div>
        }
        footer={<span className="text-[10px] font-bold text-gray-500">v0.1 · sample</span>}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-12 shrink-0 flex items-center justify-between px-6 bg-white dark:bg-brand-black border-b border-gray-200 dark:border-brand-border-dark">
          <Breadcrumbs items={[{ label: 'OctoSuite', onClick: () => (window.location.href = '/dashboard') }, { label: 'Design system' }]} />
          <div className="flex items-center gap-3">
            <Badge tone="warning">Draft — for review before the WC library update</Badge>
            <Tooltip content={dark ? 'Switch to light' : 'Switch to dark'} side="bottom">
              <IconButton aria-label="Toggle theme" variant="outline" size="sm" onClick={() => setDark((d) => !d)}>
                {dark ? <Sun size={14} /> : <Moon size={14} />}
              </IconButton>
            </Tooltip>
          </div>
        </div>

        <main id="ds-main" className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="max-w-6xl mx-auto px-8 py-10 space-y-16">
            <PageHeader
              title="Design system"
              subtitle="Tokens and components taken from the current OctoSuite admin and WC library. Every value here already exists in the product, now with one name and one implementation."
              breadcrumbs={[{ label: 'Foundations' }, { label: 'Components' }]}
              actions={
                <>
                  <Button variant="outline" leftIcon={<Download size={16} />}>
                    Tokens
                  </Button>
                  <Button leftIcon={dark ? <Sun size={16} /> : <Moon size={16} />} onClick={() => setDark((d) => !d)}>
                    {dark ? 'Light mode' : 'Dark mode'}
                  </Button>
                </>
              }
            />

            {/* ---------------------------------------------------- COLOURS */}
            <Section id="colors" title="Colours" description="Olive brand on a cream background in light mode; near-black surfaces separated by borders in dark mode. Click a swatch to copy its value.">
              <Specimen title="Brand" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
                <Swatch name="Primary" value={color.brand.primary} token="brand-dark" />
                <Swatch name="Primary hover" value={color.brand.primaryHover} />
                <Swatch name="Accent" value={color.brand.accent} token="brand-medium" />
                <Swatch name="Accent light" value={color.brand.accentLight} token="brand-light-green" />
                <Swatch name="Teal" value={color.brand.teal} token="brand-bright" />
                <Swatch name="Cream" value={color.brand.cream} token="brand-secondary" />
              </Specimen>
              <div className="grid lg:grid-cols-2 gap-5">
                <Specimen title="Light surfaces" className="grid grid-cols-3 gap-5">
                  <Swatch name="Canvas" value={color.light.canvas} />
                  <Swatch name="Surface" value={color.light.surface} />
                  <Swatch name="Table head" value={color.light.subtle} />
                  <Swatch name="Border" value={color.light.border} token="gray-200" />
                  <Swatch name="Text" value={color.light.text} />
                  <Swatch name="Muted text" value={color.light.textMuted} token="gray-500" />
                </Specimen>
                <Specimen title="Dark surfaces" className="grid grid-cols-3 gap-5">
                  <Swatch dark name="Canvas" value={color.dark.canvas} token="brand-surface-dark" />
                  <Swatch dark name="Sidebar" value={color.dark.sidebar} token="brand-black" />
                  <Swatch dark name="Surface" value={color.dark.surface} token="brand-card-dark" />
                  <Swatch dark name="Field" value={color.dark.field} token="brand-text" />
                  <Swatch dark name="Hover" value={color.dark.hover} token="brand-hover-dark" />
                  <Swatch dark name="Border" value={color.dark.border} token="brand-border-dark" />
                </Specimen>
              </div>
              <div className="grid lg:grid-cols-2 gap-5">
                <Specimen title="Status" className="grid grid-cols-4 gap-5">
                  <Swatch name="Success" value={color.status.success} />
                  <Swatch name="Danger" value={color.status.danger} />
                  <Swatch name="Info" value={color.status.info} />
                  <Swatch name="Warning" value={color.status.warning} />
                </Specimen>
                <Specimen title="Channels" className="grid grid-cols-4 gap-5">
                  <Swatch name="eBill / EDI" value={color.channel.ebill} />
                  <Swatch name="Email" value={color.channel.email} />
                  <Swatch name="Print" value={color.channel.print} />
                  <Swatch name="Light green" value={color.brand.accentLight} />
                </Specimen>
              </div>
            </Section>

            {/* ------------------------------------------------- TYPOGRAPHY */}
            <Section id="typography" title="Typography" description="Inter, 14 px base. Hierarchy comes from weight more than size. The 10 px bold label is the most used style in the product (tables, forms, badges).">
              <Specimen title="Type scale" className="divide-y divide-gray-100 dark:divide-brand-border-dark p-0">
                {(
                  [
                    ['display', 'Page title', 'Invoices', '30 / light / tight'],
                    ['kpi', 'KPI number', '12,480', '30 / black'],
                    ['h1', 'Heading 1', 'Channel configuration', '24 / bold'],
                    ['h2', 'Heading 2', 'Delivery settings', '20 / bold'],
                    ['h3', 'Heading 3', 'Email templates', '18 / bold'],
                    ['title', 'Card title', 'Monthly transactions', '14 / bold'],
                    ['body', 'Body', 'Invoices are sent through the preferred channel of each debtor.', '14 / medium'],
                    ['bodySmall', 'Body small', 'Last synchronised 5 minutes ago', '12 / medium'],
                    ['caption', 'Caption', 'Helper text under a field', '11 / medium'],
                    ['label', 'Label', 'Company name', '10 / bold'],
                    ['overline', 'Overline', 'Settings', '10 / black'],
                    ['mono', 'Mono', 'INV-2026-01040 · 7f3a9c', '12 / mono'],
                  ] as const
                ).map(([key, name, sample, spec]) => (
                  <div key={key} className="grid grid-cols-[140px_1fr_130px] items-baseline gap-6 px-6 py-4">
                    <span className={type.label}>{name}</span>
                    <span className={type[key]}>{sample}</span>
                    <span className="font-mono text-[10px] text-gray-400 text-right">{spec}</span>
                  </div>
                ))}
              </Specimen>
            </Section>

            {/* ------------------------------------------------------ SHAPE */}
            <Section id="shape" title="Radius, spacing, elevation" description="Flat UI: 6 px radius everywhere, borders instead of shadows. Shadows only for things that float (menus, modals, toasts).">
              <div className="grid md:grid-cols-3 gap-5">
                <Specimen title="Radius" className="flex items-end gap-5">
                  {[
                    ['3px', 'rounded-[3px]', 'badge'],
                    ['6px', 'rounded-[6px]', 'card / input'],
                    ['8px', 'rounded-lg', 'modal'],
                    ['full', 'rounded-full', 'pill'],
                  ].map(([n, cls, use]) => (
                    <div key={n} className="flex flex-col items-center gap-2">
                      <div className={cn('w-12 h-12 bg-brand-secondary border-2 border-brand-dark dark:bg-brand-medium/20 dark:border-brand-medium', cls)} />
                      <span className="text-[10px] font-bold text-[#161616] dark:text-white">{n}</span>
                      <span className="text-[10px] text-gray-400">{use}</span>
                    </div>
                  ))}
                </Specimen>
                <Specimen title="Spacing (4 px grid)" className="space-y-2">
                  {[4, 8, 12, 16, 24, 32].map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <span className="w-8 font-mono text-[10px] text-gray-400">{s}</span>
                      <span className="h-3 bg-brand-medium rounded-sm" style={{ width: s * 4 }} />
                    </div>
                  ))}
                </Specimen>
                <Specimen title="Elevation" className="grid grid-cols-3 gap-4">
                  {[
                    ['Flat', 'shadow-none'],
                    ['Raised', 'shadow-sm'],
                    ['Overlay', 'shadow-2xl'],
                  ].map(([n, cls]) => (
                    <div key={n} className={cn('h-20 rounded-[6px] bg-white dark:bg-brand-card-dark border border-gray-200 dark:border-brand-border-dark flex items-center justify-center text-[10px] font-bold text-gray-500', cls)}>
                      {n}
                    </div>
                  ))}
                </Specimen>
              </div>
            </Section>

            {/* ---------------------------------------------------- BUTTONS */}
            <Section id="buttons" title="Buttons" description="One primary action per view. Primary is olive in light mode and the lighter olive in dark mode. Heights 32 / 40 / 48.">
              <Specimen title="Variants" className="flex flex-wrap items-center gap-3" code={`<Button>Save</Button>  <Button variant="secondary|outline|ghost|danger|link" />`}>
                <Button>Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger" leftIcon={<Trash2 size={16} />}>
                  Delete
                </Button>
                <Button variant="link">Link button</Button>
              </Specimen>
              <div className="grid md:grid-cols-2 gap-5">
                <Specimen title="Sizes & states" className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Button size="sm">Small</Button>
                    <Button size="md">Medium</Button>
                    <Button size="lg">Large</Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <Button loading>Saving</Button>
                    <Button disabled>Disabled</Button>
                    <Button variant="outline" leftIcon={<Plus size={16} />}>
                      Add company
                    </Button>
                  </div>
                </Specimen>
                <Specimen title="Icon buttons & groups" className="space-y-4">
                  <div className="flex items-center gap-3">
                    <IconButton aria-label="Back" variant="outline" round>
                      <LayoutDashboard size={16} />
                    </IconButton>
                    <IconButton aria-label="Filter" variant="outline">
                      <Filter size={16} />
                    </IconButton>
                    <IconButton aria-label="Download">
                      <Download size={16} />
                    </IconButton>
                    <IconButton aria-label="Add" variant="primary">
                      <Plus size={16} />
                    </IconButton>
                  </div>
                  <ButtonGroup>
                    <Button variant="outline" size="sm">
                      Day
                    </Button>
                    <Button variant="outline" size="sm">
                      Week
                    </Button>
                    <Button variant="outline" size="sm">
                      Month
                    </Button>
                  </ButtonGroup>
                </Specimen>
              </div>
            </Section>

            {/* ----------------------------------------------------- INPUTS */}
            <Section id="inputs" title="Input fields" description="44 px fields, 10 px bold label above, helper or error text below. Focus: olive border with a soft ring.">
              <Specimen title="Text fields" className="grid md:grid-cols-2 gap-6">
                <Input label="Company name" placeholder="e.g. Müller Logistik GmbH" required />
                <Input label="Email" type="email" defaultValue="billing@mueller.ch" leftIcon={<Mail size={16} />} hint="Invoices are sent from this address." />
                <Input label="IBAN" defaultValue="CH93 0076 2011 6238 5295" error="IBAN check digit is invalid." />
                <Input label="Tenant ID" defaultValue="ORG1" disabled />
                <Select
                  label="Default channel"
                  value={selectValue}
                  onChange={setSelectValue}
                  options={[
                    { value: 'ebill', label: 'eBill', description: 'Swiss e-invoicing network' },
                    { value: 'email', label: 'Email', description: 'PDF attachment' },
                    { value: 'print', label: 'Print', description: 'Postal delivery' },
                    { value: 'edi', label: 'EDI', description: 'Coming soon', disabled: true },
                  ]}
                />
                <div className="flex flex-col gap-1.5">
                  <span className={cn(type.label, 'ml-1')}>Search (toolbar size)</span>
                  <SearchInput placeholder="Search invoices…" value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
                </div>
                <Textarea label="Email footer" className="md:col-span-2" placeholder="Kind regards, …" hint="Shown under every outgoing invoice email." />
              </Specimen>
            </Section>

            {/* -------------------------------------------------- SELECTION */}
            <Section id="selection" title="Selection controls" description="Checkbox for many-of, radio for one-of, toggle for on/off that applies immediately, selection cards for big choices.">
              <div className="grid md:grid-cols-3 gap-5">
                <Specimen title="Checkbox" className="flex flex-col gap-4">
                  <Checkbox label="Attach PDF" checked={checks.a} onChange={() => setChecks((c) => ({ ...c, a: !c.a }))} />
                  <Checkbox label="Send copy to me" description="BCC on every invoice" checked={checks.b} onChange={() => setChecks((c) => ({ ...c, b: !c.b }))} />
                  <Checkbox label="Partially selected" indeterminate readOnly />
                  <Checkbox label="Disabled" disabled />
                </Specimen>
                <Specimen title="Radio" className="flex flex-col gap-4">
                  {['realtime', 'daily', 'weekly'].map((v) => (
                    <Radio key={v} name="freq" label={v[0].toUpperCase() + v.slice(1)} checked={radio === v} onChange={() => setRadio(v)} />
                  ))}
                  <Radio label="Monthly (Pro plan)" disabled />
                </Specimen>
                <Specimen title="Toggle" className="flex flex-col gap-4">
                  <Toggle checked={toggles.a} onChange={(v) => setToggles((t) => ({ ...t, a: v }))} label="Channel active" description="Accept new documents" />
                  <Toggle checked={toggles.b} onChange={(v) => setToggles((t) => ({ ...t, b: v }))} label="Retry failed deliveries" />
                  <Toggle size="sm" checked onChange={() => undefined} label="Small" />
                  <Toggle checked={false} onChange={() => undefined} label="Disabled" disabled />
                </Specimen>
              </div>
              <Specimen title="Selection cards" className="grid sm:grid-cols-3 gap-4">
                <SelectionCard selected={card === 'ebill'} onClick={() => setCard('ebill')} icon={<Zap size={20} />} title="eBill" description="Straight into the debtor's e-banking." />
                <SelectionCard selected={card === 'email'} onClick={() => setCard('email')} icon={<Mail size={20} />} title="Email" description="PDF invoice with payment slip." />
                <SelectionCard selected={card === 'print'} onClick={() => setCard('print')} icon={<Printer size={20} />} title="Print" description="Printed and posted next business day." />
              </Specimen>
            </Section>

            {/* ------------------------------------------------------- TABS */}
            <Section id="tabs" title="Tabs" description="Underline tabs for page sections, segmented tabs for compact switches inside a card, pill tabs for list filters. Arrow keys move between tabs.">
              <Specimen title="Underline — page sections">
                <Tabs
                  value={tab1}
                  onChange={setTab1}
                  items={[
                    { id: 'overview', label: 'Overview' },
                    { id: 'invoices', label: 'Invoices', count: 128 },
                    { id: 'users', label: 'Users', count: 6 },
                    { id: 'process', label: 'Process configuration' },
                    { id: 'logs', label: 'Logs' },
                    { id: 'debit', label: 'Debit direct', disabled: true },
                  ]}
                />
                <p className={cn(type.bodySmall, 'pt-5')}>
                  Active tab: <b>{tab1}</b>
                </p>
              </Specimen>
              <div className="grid md:grid-cols-2 gap-5">
                <Specimen title="Segmented — inside cards">
                  <Tabs
                    variant="segmented"
                    value={tab2}
                    onChange={setTab2}
                    items={[
                      { id: 'week', label: 'Week' },
                      { id: 'month', label: 'Month' },
                      { id: 'year', label: 'Year' },
                    ]}
                  />
                </Specimen>
                <Specimen title="Pill — filters">
                  <Tabs
                    variant="pill"
                    value={tab3}
                    onChange={setTab3}
                    items={[
                      { id: 'all', label: 'All', count: INVOICES.length },
                      { id: 'delivered', label: 'Delivered' },
                      { id: 'pending', label: 'Pending' },
                      { id: 'failed', label: 'Failed' },
                    ]}
                  />
                </Specimen>
              </div>
            </Section>

            {/* ---------------------------------------------------- SIDEBAR */}
            <Section id="sidebar" title="Sidebar with nested navigation" description="Three levels. Level 0: icon + label, 3 px olive bar when active. Level 1: indented, olive dot when active. Level 2: guide line on the left. The parent of the active page stays bold. Collapsed mode shows icons only.">
              <Specimen title="Expanded and collapsed" className="p-0">
                <div className="flex h-[680px] bg-[#F5F7FA] dark:bg-brand-surface-dark">
                  <Sidebar
                    sections={APP_NAV}
                    activeId={appActive}
                    onSelect={setAppActive}
                    collapsed={collapsed}
                    onToggleCollapsed={() => setCollapsed((c) => !c)}
                    header={collapsed ? <span className="text-xs font-black">OS</span> : <span className="text-xs font-bold">OctoSuite Admin</span>}
                    footer={<span className="text-[10px] text-gray-500 font-bold">© 2026 iomarket AG</span>}
                  />
                  <div className="flex-1 p-8 space-y-3">
                    <span className={type.label}>Selected page</span>
                    <p className={type.h3}>{appActive}</p>
                    <p className={type.bodySmall}>Click items on the left. Groups open and close; the active branch stays highlighted.</p>
                    <Button variant="outline" size="sm" onClick={() => setCollapsed((c) => !c)}>
                      {collapsed ? 'Expand' : 'Collapse'} sidebar
                    </Button>
                  </div>
                </div>
              </Specimen>
            </Section>

            {/* ----------------------------------------------------- HEADER */}
            <Section id="header" title="Page header & breadcrumbs" description="Breadcrumbs in 10 px bold, light 30 px title, round back button, actions on the right.">
              <Specimen title="Detail page header">
                <PageHeader
                  title="Müller Logistik GmbH"
                  subtitle="Customer since March 2024 · 4 active channels"
                  breadcrumbs={[{ label: 'Companies', onClick: () => undefined }, { label: 'Müller Logistik GmbH' }]}
                  onBack={() => undefined}
                  actions={
                    <>
                      <Button variant="outline">Edit</Button>
                      <Button leftIcon={<Plus size={16} />}>Add user</Button>
                    </>
                  }
                />
              </Specimen>
            </Section>

            {/* ----------------------------------------------------- PANELS */}
            <Section id="panels" title="Panels & cards" description="White (light) or #111 (dark) surfaces with a 1 px border. Panels have an optional header, actions and footer. The olive top border marks a highlighted card.">
              <div className="grid md:grid-cols-4 gap-5">
                <StatCard label="Invoices sent" value="12,480" delta={8.2} hint="vs. last month" icon={<FileText size={16} />} />
                <StatCard label="eBill share" value="64%" delta={3.1} icon={<Zap size={16} />} />
                <StatCard label="Failed" value="37" delta={-12.5} icon={<Bell size={16} />} />
                <StatCard label="Companies" value="214" hint="6 pending" icon={<Users size={16} />} />
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                <Panel
                  title="Email channel"
                  description="SMTP relay · eu-central"
                  actions={
                    <Badge tone="success" dot>
                      Active
                    </Badge>
                  }
                  footer={
                    <>
                      <Button variant="ghost" size="sm">
                        Cancel
                      </Button>
                      <Button size="sm">Save</Button>
                    </>
                  }
                >
                  <div className="space-y-4">
                    <Input label="Sender address" defaultValue="invoices@octosuite.ch" />
                    <Toggle checked onChange={() => undefined} label="Attach PDF" />
                  </div>
                </Panel>
                <Panel title="Professional plan" description="Billed yearly" accent>
                  <p className={type.kpi}>
                    CHF 490<span className="text-sm font-medium text-gray-400"> / month</span>
                  </p>
                  <Divider className="my-5" />
                  <ProgressBar label="Transactions" value={8450} max={10000} valueLabel="8,450 / 10,000" thresholds />
                </Panel>
                <Card interactive className="flex flex-col justify-between">
                  <div>
                    <span className="w-10 h-10 rounded-[6px] bg-brand-secondary dark:bg-brand-medium/15 text-brand-dark dark:text-brand-light-green flex items-center justify-center mb-4">
                      <Mail size={20} />
                    </span>
                    <p className={type.title}>Clickable card</p>
                    <p className={cn(type.caption, 'mt-1')}>Hover changes only the border, no shadow.</p>
                  </div>
                  <Divider label="or" className="my-4" />
                  <Button variant="outline" size="sm" fullWidth>
                    Configure
                  </Button>
                </Card>
              </div>
            </Section>

            {/* ----------------------------------------------------- BADGES */}
            <Section id="badges" title="Badges & status" description="10 px bold, 3 px radius, soft fill + border. Status names map to tones in one place (STATUS_TONE).">
              <Specimen title="Tones" className="flex flex-wrap gap-3">
                {(['neutral', 'brand', 'success', 'warning', 'danger', 'info'] as Tone[]).map((t) => (
                  <Badge key={t} tone={t}>
                    {t}
                  </Badge>
                ))}
              </Specimen>
              <Specimen title="Document status" className="flex flex-wrap items-center gap-3">
                {['Delivered', 'Processing', 'Pending', 'Failed', 'Draft', 'Scheduled'].map((s) => (
                  <StatusBadge key={s} status={s} />
                ))}
                <span className="w-px h-6 bg-gray-200 dark:bg-brand-border-dark mx-2" />
                <Avatar name="Anna Keller" size="sm" />
                <Avatar name="Marco Rossi" />
                <Avatar name="Lea Brunner" size="lg" />
              </Specimen>
            </Section>

            {/* ----------------------------------------------------- TABLES */}
            <Section id="tables" title="Tables" description="Grey header with 10 px bold labels, 16 px row padding, light dividers, hover row. DataTable adds sorting, selection, loading skeleton, empty state and pagination.">
              <DataTable
                columns={invoiceColumns}
                rows={filteredInvoices}
                loading={tableLoading}
                selectable
                selected={selected}
                onSelectedChange={setSelected}
                toolbar={
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-64">
                        <SearchInput placeholder="Search invoice or company…" value={search} onChange={(e) => setSearch(e.target.value)} onClear={() => setSearch('')} />
                      </div>
                      <Tabs
                        variant="pill"
                        value={tab3}
                        onChange={setTab3}
                        items={[
                          { id: 'all', label: 'All' },
                          { id: 'delivered', label: 'Delivered' },
                          { id: 'pending', label: 'Pending' },
                          { id: 'failed', label: 'Failed' },
                        ]}
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      {selected.length > 0 && (
                        <>
                          <span className="text-[11px] font-bold text-gray-500">{selected.length} selected</span>
                          <Button size="sm" variant="outline" leftIcon={<Send size={14} />}>
                            Resend
                          </Button>
                        </>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setTableLoading(true);
                          setTimeout(() => setTableLoading(false), 1500);
                        }}
                      >
                        Show loading
                      </Button>
                      <Button size="sm" leftIcon={<Download size={14} />}>
                        Export
                      </Button>
                    </div>
                  </div>
                }
              />
              <div className="grid lg:grid-cols-2 gap-5">
                <Specimen title="Simple table (primitives)" className="p-0">
                  <Table>
                    <Thead>
                      <tr>
                        <Th>User</Th>
                        <Th>Role</Th>
                        <Th>Status</Th>
                      </tr>
                    </Thead>
                    <Tbody>
                      {[
                        ['Anna Keller', 'Admin', 'Active'],
                        ['Marco Rossi', 'Accountant', 'Active'],
                        ['Lea Brunner', 'Viewer', 'Inactive'],
                      ].map(([n, r, s]) => (
                        <Tr key={n}>
                          <Td>
                            <span className="flex items-center gap-3">
                              <Avatar name={n} size="sm" />
                              {n}
                            </span>
                          </Td>
                          <Td className="text-gray-500 dark:text-gray-400">{r}</Td>
                          <Td>
                            <StatusBadge status={s} />
                          </Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Specimen>
                <Specimen title="Empty state" className="p-0">
                  <EmptyState
                    title="No credit notes yet"
                    description="Credit notes appear here once a debtor invoice is corrected or cancelled."
                    action={<Button size="sm" leftIcon={<Plus size={14} />}>Create credit note</Button>}
                  />
                </Specimen>
              </div>
              <Specimen title="Pagination (standalone)" className="p-0">
                <Pagination page={page} pageSize={pageSize} total={248} onPageChange={setPage} onPageSizeChange={setPageSize} />
              </Specimen>
            </Section>

            {/* --------------------------------------------------- PROGRESS */}
            <Section id="progress" title="Progress" description="8 px track, olive fill, 1 s ease. Usage meters switch to amber at 80 % and red at 95 %.">
              <div className="grid md:grid-cols-2 gap-5">
                <Specimen title="Linear" className="space-y-6">
                  <ProgressBar label="Upload" value={42} />
                  <ProgressBar label="Usage meter (drag the slider)" value={usage} valueLabel={`${usage.toFixed(1)}%`} thresholds />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={0.5}
                    value={usage}
                    onChange={(e) => setUsage(Number(e.target.value))}
                    className="w-full accent-[#717C26]"
                    aria-label="Usage"
                  />
                  <ProgressBar label="Success tone, small" tone="success" size="xs" value={100} />
                  <ProgressBar label="Indeterminate" indeterminate value={0} />
                </Specimen>
                <Specimen title="Circular, segmented, steps" className="space-y-8">
                  <div className="flex items-center justify-around">
                    <CircularProgress value={64} label="eBill adoption" />
                    <CircularProgress value={92} tone="success" label="Delivered" />
                    <CircularProgress value={18} tone="danger" label="Bounce" />
                  </div>
                  <SegmentedProgress
                    segments={[
                      { label: 'eBill', value: 6400, color: color.channel.ebill },
                      { label: 'Email', value: 2700, color: color.channel.email },
                      { label: 'Print', value: 900, color: color.channel.print },
                      { label: 'EDI', value: 400, color: color.brand.accentLight },
                    ]}
                  />
                  <Steps steps={['Company', 'Channels', 'Users', 'Review']} current={2} />
                </Specimen>
              </div>
            </Section>

            {/* ----------------------------------------------------- ALERTS */}
            <Section id="alerts" title="Alerts & toasts" description="Inline alerts use the soft tone palette. Toasts float bottom-right with a shadow; in the app they are fired via useToast().">
              <div className="grid md:grid-cols-2 gap-5">
                <Specimen title="Inline alerts" className="space-y-3">
                  <Alert tone="info" title="Maintenance on 20 Dec">
                    eBill delivery pauses from 02:00 to 04:00 CET.
                  </Alert>
                  <Alert tone="success" title="Channel connected" />
                  <Alert tone="warning" title="Certificate expires in 14 days" action={<Button size="sm" variant="outline">Renew</Button>} />
                  <Alert tone="danger" title="37 invoices failed" onDismiss={() => undefined}>
                    The SMTP server rejected the sender address.
                  </Alert>
                </Specimen>
                <Specimen title="Toasts" className="flex flex-col items-end gap-3 bg-[#F5F7FA] dark:bg-brand-surface-dark">
                  <ToastCard tone="success" title="Settings saved" message="Email channel updated." />
                  <ToastCard tone="danger" title="Upload failed" message="File larger than 10 MB." />
                  <ToastCard tone="info" title="Export started" />
                </Specimen>
              </div>
            </Section>

            {/* ---------------------------------------------------- LOADING */}
            <Section id="loading" title="Loading & tooltips" description="Spinner for actions, skeletons for content that is loading, tooltips for short hints on icons.">
              <div className="grid md:grid-cols-3 gap-5">
                <Specimen title="Spinner" className="flex items-center gap-6">
                  <Spinner size={16} />
                  <Spinner />
                  <Spinner size={28} />
                  <Button loading size="sm">
                    Loading
                  </Button>
                </Specimen>
                <Specimen title="Skeleton" className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Skeleton circle className="w-9 h-9" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-3 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                  </div>
                  <Skeleton className="h-20 w-full" />
                </Specimen>
                <Specimen title="Tooltip" className="flex items-center gap-4">
                  <Tooltip content="Download PDF">
                    <IconButton aria-label="Download PDF" variant="outline">
                      <Download size={16} />
                    </IconButton>
                  </Tooltip>
                  <Tooltip content="Shown below" side="bottom">
                    <Button variant="outline" size="sm">
                      Hover me
                    </Button>
                  </Tooltip>
                </Specimen>
              </div>
            </Section>

            {/* ------------------------------------------------------ MODAL */}
            <Section id="modal" title="Modal" description="Max 448 px for confirmations, 672 px for forms. Header with close, footer on a tinted strip, Esc closes.">
              <Specimen title="Dialog" className="flex gap-3">
                <Button onClick={() => setModalOpen(true)}>Open modal</Button>
              </Specimen>
              <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Add company"
                description="The company receives an invitation email."
                footer={
                  <>
                    <Button variant="ghost" onClick={() => setModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={() => setModalOpen(false)}>Create company</Button>
                  </>
                }
              >
                <div className="space-y-4">
                  <Input label="Company name" placeholder="e.g. Alpine Retail AG" required />
                  <Input label="Admin email" type="email" placeholder="admin@company.ch" />
                  <Checkbox label="Activate eBill right away" checked readOnly />
                </div>
              </Modal>
            </Section>

            <footer className="pt-8 pb-4 border-t border-gray-200 dark:border-brand-border-dark flex flex-wrap items-center justify-between gap-3">
              <span className={type.caption}>Source: src/design-system — move to the WC library once approved.</span>
              <span className="flex gap-2">
                {(Object.keys(tone) as Tone[]).map((t) => (
                  <span key={t} className={cn('w-3 h-3 rounded-full', tone[t].dot)} title={t} />
                ))}
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DesignSystemPage;
