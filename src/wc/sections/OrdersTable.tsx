import React, { useMemo, useState } from 'react';
import { Send } from '../../components/Icons';
import { PageHeader, PageSkeleton } from '../../components/UI';
import { ChannelType } from '../../types';
import { useTranslation } from '../../contexts/LanguageContext';
import { getWcDesignSystem } from '../core';
import { DsButton, IconButton } from '../ds';

/** One column of an orders list (library DataTable column, see the library's design-system README). */
export interface OrdersColumn<T> {
  key: string;
  header: React.ReactNode;
  cell?: (row: T) => React.ReactNode;
  /** Text filter under the header (placeholder), or false for none. */
  filterPlaceholder?: string | false;
  filterValue?: (row: T) => string;
  tabular?: boolean;
  className?: string;
}

export interface OrdersTableProps<T extends { id: string; orderNumber: string; status: string }> {
  breadcrumbs: string[];
  rows: T[];
  /** Columns between the order number and the status. */
  columns: OrdersColumn<T>[];
  /** Second line under the order number (its date). */
  orderDate: (row: T) => string;
  /** Status filter choices (value = row.status). */
  statusOptions: { value: string; label: string }[];
  statusLabels: { done: string; error: string; other: string; otherVariant: 'neutral' | 'warning' };
  /** Whether a row is in the selected toolbar tab ("All" always matches). */
  inTab: (row: T, tab: string) => boolean;
  searchPlaceholder: string;
  onOpen: (row: T) => void;
  /** Adds the product-tour hooks used on the debtors pages. */
  tourHooks?: boolean;
}

/** Shared money format for the order lists: "1’234.50 CHF". */
export const formatSwissCurrency = (val: string | number) => {
  if (val === '-' || val === '' || val === undefined || val === null) return '-';
  const num = typeof val === 'string' ? parseFloat(val) : val;
  return new Intl.NumberFormat('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num) + ' CHF';
};

/**
 * Order list page built on the library DataTable: channel tabs, search, refresh,
 * column filters, selection, "Send" for selected rows and paging come from the library.
 * Returns null when the library is offline, so the caller can render its own page.
 */
export function OrdersTable<T extends { id: string; orderNumber: string; status: string }>({
  breadcrumbs,
  rows,
  columns,
  orderDate,
  statusOptions,
  statusLabels,
  inTab,
  searchPlaceholder,
  onOpen,
  tourHooks,
}: OrdersTableProps<T>) {
  const { t } = useTranslation();
  const DS = getWcDesignSystem();
  const [activeTab, setActiveTab] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    // Same short loading state as before (demo data); TODO(backend): replace with the API call.
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const tabRows = useMemo(() => rows.filter((row) => activeTab === 'All' || inTab(row, activeTab)), [rows, activeTab, inTab]);

  if (!DS) return null;
  if (loading) return <PageSkeleton />;

  const tabs = ['All', ChannelType.EBILL, ChannelType.EMAIL, ChannelType.PRINT, ChannelType.API].map((id) => ({
    id,
    label: id === 'All' ? t('all') : id,
  }));

  const statusCell = (row: T) =>
    row.status === 'DONE' ? (
      <DS.StatusCell variant="success" label={statusLabels.done} />
    ) : row.status === 'ERROR' ? (
      <DS.StatusCell variant="error" label={statusLabels.error} />
    ) : (
      <DS.StatusCell variant={statusLabels.otherVariant} label={statusLabels.other} />
    );

  const dsColumns = [
    {
      key: 'orderNumber',
      header: t('order_number'),
      filter: { type: 'text', placeholder: 'Filter...' },
      filterValue: (row: T) => row.orderNumber,
      cell: (row: T) => (
        <DS.StackedCell primary={row.orderNumber} secondary={orderDate(row)} onPrimaryClick={() => onOpen(row)} />
      ),
    },
    ...columns.map((c) => ({
      key: c.key,
      header: c.header,
      cell: c.cell,
      tabular: c.tabular,
      className: c.className,
      filterValue: c.filterValue,
      filter: c.filterPlaceholder === false ? undefined : { type: 'text', placeholder: c.filterPlaceholder ?? 'Filter...' },
    })),
    {
      key: 'status',
      header: t('status'),
      filter: { type: 'select', options: statusOptions, allLabel: t('all') },
      cell: statusCell,
    },
    {
      key: 'actions',
      header: t('actions'),
      align: 'right',
      cell: (row: T) => (
        <IconButton
          size="sm"
          variant={row.status === 'DONE' ? 'ghost' : 'primary'}
          disabled={row.status === 'DONE'}
          aria-label={`${t('send')} ${row.orderNumber}`}
        >
          <Send size={14} />
        </IconButton>
      ),
    },
  ];

  return (
    <div className="p-6 space-y-4 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader title={t('order_management' as any)} breadcrumbs={breadcrumbs.map((label) => ({ label }))} />
      <div className={tourHooks ? 'tour-step-invoice-table' : undefined}>
        <DS.DataTable
          aria-label={t('order_management' as any)}
          className="border-t-4 border-t-brand-medium"
          bodyClassName="min-h-[400px]"
          columns={dsColumns}
          rows={tabRows}
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={(id: string) => {
            setActiveTab(id);
            setSelectedIds([]);
          }}
          searchable
          searchPlaceholder={searchPlaceholder}
          onRefresh={() => setSelectedIds([])}
          toolbarActions={
            <DsButton size="sm" leftIcon={<Send size={12} />} disabled={selectedIds.length === 0}>
              {t('send')}
            </DsButton>
          }
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          isRowSelectable={(row: T) => row.status !== 'DONE'}
          defaultPageSize={10}
          empty={{ title: 'No records found.' }}
        />
      </div>
    </div>
  );
}
