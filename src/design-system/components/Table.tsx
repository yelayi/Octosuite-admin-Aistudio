import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { cn } from '../cn';
import { radius, tw, type } from '../tokens';
import { Checkbox } from './Form';
import { Skeleton } from './Feedback';

/* -------------------------------------------------------------- primitives */

export const Table: React.FC<React.TableHTMLAttributes<HTMLTableElement>> = ({ className, ...rest }) => (
  <div className="w-full overflow-x-auto custom-scrollbar">
    <table className={cn('w-full text-left border-collapse', className)} {...rest} />
  </div>
);

export const Thead: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...rest }) => (
  <thead className={cn('bg-[#F9FAFB] dark:bg-brand-text border-b border-gray-200 dark:border-brand-border-dark', className)} {...rest} />
);

export const Tbody: React.FC<React.HTMLAttributes<HTMLTableSectionElement>> = ({ className, ...rest }) => (
  <tbody className={cn('divide-y divide-gray-100 dark:divide-brand-hover-dark', className)} {...rest} />
);

export const Tr: React.FC<React.HTMLAttributes<HTMLTableRowElement> & { selected?: boolean; interactive?: boolean }> = ({
  selected,
  interactive,
  className,
  ...rest
}) => (
  <tr
    className={cn(
      'transition-colors',
      tw.hoverRow,
      selected && 'bg-brand-secondary/70 dark:bg-brand-medium/10',
      interactive && 'cursor-pointer',
      className,
    )}
    {...rest}
  />
);

export const Th: React.FC<React.ThHTMLAttributes<HTMLTableCellElement>> = ({ className, ...rest }) => (
  <th className={cn('px-6 py-3 align-middle whitespace-nowrap', type.label, className)} {...rest} />
);

export const Td: React.FC<React.TdHTMLAttributes<HTMLTableCellElement>> = ({ className, ...rest }) => (
  <td className={cn('px-6 py-4 text-sm font-medium text-[#161616] dark:text-gray-200 align-middle', className)} {...rest} />
);

/* ------------------------------------------------------------- EmptyState */

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}> = ({ icon, title, description, action, className }) => (
  <div className={cn('flex flex-col items-center justify-center text-center py-14 px-6', className)}>
    <span className="w-12 h-12 mb-4 rounded-full bg-gray-100 dark:bg-brand-hover-dark flex items-center justify-center text-gray-400">
      {icon ?? <Inbox size={20} />}
    </span>
    <p className="text-sm font-bold text-[#161616] dark:text-white">{title}</p>
    {description && <p className={cn(type.caption, 'mt-1 max-w-sm')}>{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/* ------------------------------------------------------------- Pagination */

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

const pageList = (page: number, pages: number): (number | '…')[] => {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const out: (number | '…')[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pages - 1, page + 1);
  if (start > 2) out.push('…');
  for (let p = start; p <= end; p++) out.push(p);
  if (end < pages - 1) out.push('…');
  out.push(pages);
  return out;
};

export const Pagination: React.FC<PaginationProps> = ({ page, pageSize, total, onPageChange, onPageSizeChange, pageSizeOptions = [10, 25, 50] }) => {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const navBtn =
    'h-8 px-3 inline-flex items-center gap-1 text-xs font-bold rounded-[6px] border border-gray-200 dark:border-brand-border-gray text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-brand-hover-dark disabled:opacity-40 disabled:cursor-not-allowed';

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-6 py-3 border-t border-gray-100 dark:border-brand-border-dark">
      <div className="flex items-center gap-4">
        {onPageSizeChange && (
          <label className="flex items-center gap-2 text-[10px] font-bold text-gray-500 dark:text-gray-400">
            Rows
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 px-2 text-xs font-bold rounded-[6px] border border-gray-200 dark:border-brand-border-gray bg-white dark:bg-brand-text text-[#161616] dark:text-white outline-none focus:border-brand-dark"
            >
              {pageSizeOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        )}
        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
          {from}–{to} of {total}
        </span>
      </div>
      <nav aria-label="Pagination" className="flex items-center gap-1">
        <button type="button" className={navBtn} disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft size={14} /> Previous
        </button>
        {pageList(page, pages).map((p, i) =>
          p === '…' ? (
            <span key={`e${i}`} className="w-8 text-center text-xs text-gray-400">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              aria-current={p === page ? 'page' : undefined}
              onClick={() => onPageChange(p)}
              className={cn(
                'h-8 min-w-[32px] px-2 text-xs font-bold rounded-[6px] transition-colors',
                p === page
                  ? 'bg-brand-dark text-white dark:bg-brand-medium'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-brand-hover-dark',
              )}
            >
              {p}
            </button>
          ),
        )}
        <button type="button" className={navBtn} disabled={page >= pages} onClick={() => onPageChange(page + 1)}>
          Next <ChevronRight size={14} />
        </button>
      </nav>
    </div>
  );
};

/* --------------------------------------------------------------- DataTable */

export interface Column<T> {
  key: string;
  header: string;
  /** Cell renderer; defaults to row[key]. */
  render?: (row: T) => React.ReactNode;
  /** Value used for sorting; defaults to row[key]. */
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

export interface DataTableProps<T extends { id: string }> {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
  empty?: React.ReactNode;
  /** Rendered above the table (search, filters, bulk actions). */
  toolbar?: React.ReactNode;
  pageSize?: number;
  /** Show the pagination bar even for one page. */
  alwaysPaginate?: boolean;
}

/** Table with sorting, selection, loading, empty state and pagination, in a bordered panel. */
export function DataTable<T extends { id: string }>({
  columns,
  rows,
  loading,
  selectable,
  selected = [],
  onSelectedChange,
  onRowClick,
  empty,
  toolbar,
  pageSize: initialPageSize = 10,
  alwaysPaginate,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    const get = (r: T) => (col?.sortValue ? col.sortValue(r) : ((r as Record<string, unknown>)[sort.key] as string | number));
    return [...rows].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const current = Math.min(page, pages);
  const visible = sorted.slice((current - 1) * pageSize, current * pageSize);
  const visibleIds = visible.map((r) => r.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));
  const someSelected = visibleIds.some((id) => selected.includes(id));

  const toggleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null));

  const toggleAll = () =>
    onSelectedChange?.(allSelected ? selected.filter((id) => !visibleIds.includes(id)) : Array.from(new Set([...selected, ...visibleIds])));

  const toggleRow = (id: string) => onSelectedChange?.(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  const alignClass = (a?: Column<T>['align']) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : '');
  const colSpan = columns.length + (selectable ? 1 : 0);

  return (
    <div className={cn(tw.surface, radius.standard, 'overflow-hidden')}>
      {toolbar && <div className="px-6 py-4 border-b border-gray-100 dark:border-brand-border-dark">{toolbar}</div>}
      <Table>
        <Thead>
          <tr>
            {selectable && (
              <Th className="w-12 px-5">
                <Checkbox aria-label="Select all rows" checked={allSelected} indeterminate={!allSelected && someSelected} onChange={toggleAll} />
              </Th>
            )}
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <Th key={c.key} className={alignClass(c.align)} style={c.width ? { width: c.width } : undefined} aria-sort={active ? (sort!.dir === 'asc' ? 'ascending' : 'descending') : undefined}>
                  {c.sortable ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(c.key)}
                      className={cn('inline-flex items-center gap-1 hover:text-[#161616] dark:hover:text-white', active && 'text-[#161616] dark:text-white')}
                    >
                      {c.header}
                      {active ? sort!.dir === 'asc' ? <ArrowUp size={12} /> : <ArrowDown size={12} /> : <ArrowUpDown size={12} className="opacity-40" />}
                    </button>
                  ) : (
                    c.header
                  )}
                </Th>
              );
            })}
          </tr>
        </Thead>
        <Tbody>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {selectable && (
                  <Td className="px-5">
                    <Skeleton className="w-4 h-4" />
                  </Td>
                )}
                {columns.map((c) => (
                  <Td key={c.key}>
                    <Skeleton className="h-3 w-3/4" />
                  </Td>
                ))}
              </tr>
            ))
          ) : visible.length === 0 ? (
            <tr>
              <td colSpan={colSpan}>{empty ?? <EmptyState title="No records found" description="Try changing the filters or the date range." />}</td>
            </tr>
          ) : (
            visible.map((row) => {
              const isSelected = selected.includes(row.id);
              return (
                <Tr key={row.id} selected={isSelected} interactive={!!onRowClick} onClick={() => onRowClick?.(row)}>
                  {selectable && (
                    <Td className="px-5" onClick={(e) => e.stopPropagation()}>
                      <Checkbox aria-label={`Select row ${row.id}`} checked={isSelected} onChange={() => toggleRow(row.id)} />
                    </Td>
                  )}
                  {columns.map((c) => (
                    <Td key={c.key} className={alignClass(c.align)}>
                      {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
                    </Td>
                  ))}
                </Tr>
              );
            })
          )}
        </Tbody>
      </Table>
      {!loading && sorted.length > 0 && (alwaysPaginate || sorted.length > pageSize) && (
        <Pagination
          page={current}
          pageSize={pageSize}
          total={sorted.length}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
        />
      )}
    </div>
  );
}
