import React from 'react';
import { Search, SlidersHorizontal, RefreshCw, Check, AlertCircle } from './Icons';
import { BrandLogo } from './BrandLogo';
import { Pagination } from './Pagination';
import { Wc } from '../wc/library';
import { ChannelType } from '../types';

export interface DataTableTab {
  label: string;
  value: string;
}

export interface DataTableSelectOption {
  label: string;
  value: string;
}

export type DataTableFilterConfig =
  | {
      type: 'text';
      placeholder?: string;
      ariaLabel?: string;
    }
  | {
      type: 'select';
      options: DataTableSelectOption[];
      allLabel?: string;
      ariaLabel?: string;
    }
  | {
      type: 'custom';
      render: (value: string, onChange: (val: string) => void) => React.ReactNode;
    };

export interface DataTableColumn<T> {
  key: string;
  header: string;
  filterKey?: string;
  filter?: DataTableFilterConfig;
  align?: 'left' | 'center' | 'right';
  widthClass?: string;
  cellClassName?: string;
  headerClassName?: string;
  tabular?: boolean;
  render: (row: T, index: number) => React.ReactNode;
}

export interface DataTableEmptyStateProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  keyExtractor: (row: T) => string;

  // Tabs
  tabs?: DataTableTab[];
  activeTab?: string;
  onTabChange?: (value: string) => void;
  tabsClassName?: string;

  // Global Search
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchClassName?: string;

  // Toolbar actions
  showFilterToggle?: boolean;
  isFilterRowVisible?: boolean;
  onToggleFilterRow?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  toolbarActions?: React.ReactNode;

  // Column filters
  filters?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;

  // Selection
  selectable?: boolean;
  selectedIds?: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  isRowSelectable?: (row: T) => boolean;

  // Row interaction
  onRowClick?: (row: T) => void;
  rowClassName?: (row: T, index: number) => string;
  tableWrapperClassName?: string;

  // Pagination
  currentPage?: number;
  totalPages?: number;
  totalItems?: number;
  itemsPerPage?: number;
  onPageChange?: (page: number) => void;
  itemCountLabel?: string;

  // States
  isLoading?: boolean;
  emptyState?: DataTableEmptyStateProps;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  tabs,
  activeTab,
  onTabChange,
  tabsClassName = '',
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  searchClassName = '',
  showFilterToggle = true,
  isFilterRowVisible = true,
  onToggleFilterRow,
  onRefresh,
  isRefreshing = false,
  toolbarActions,
  filters = {},
  onFilterChange,
  selectable = false,
  selectedIds = new Set<string>(),
  onSelectionChange,
  isRowSelectable = () => true,
  onRowClick,
  rowClassName,
  tableWrapperClassName = '',
  currentPage = 1,
  totalPages = 1,
  totalItems,
  itemsPerPage = 10,
  onPageChange,
  itemCountLabel = 'entries',
  isLoading = false,
  emptyState,
  className = '',
}: DataTableProps<T>) {
  const selectableRows = React.useMemo(
    () => (selectable ? data.filter((row) => isRowSelectable(row)) : []),
    [data, selectable, isRowSelectable]
  );

  const selectableRowIds = React.useMemo(
    () => selectableRows.map((row) => keyExtractor(row)),
    [selectableRows, keyExtractor]
  );

  const allSelectableSelected =
    selectableRowIds.length > 0 &&
    selectableRowIds.every((id) => selectedIds.has(id));

  const handleToggleSelectAll = () => {
    if (!onSelectionChange) return;
    const next = new Set(selectedIds);
    if (allSelectableSelected) {
      selectableRowIds.forEach((id) => next.delete(id));
    } else {
      selectableRowIds.forEach((id) => next.add(id));
    }
    onSelectionChange(next);
  };

  const handleToggleSelectRow = (e: React.SyntheticEvent, row: T) => {
    e.stopPropagation();
    if (!onSelectionChange || !isRowSelectable(row)) return;
    const id = keyExtractor(row);
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    onSelectionChange(next);
  };

  const resolvedTotalItems = totalItems ?? data.length;
  const startEntry = data.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0;
  const endEntry = Math.min(currentPage * itemsPerPage, resolvedTotalItems);
  const colSpanCount = columns.length + (selectable ? 1 : 0);

  const hasToolbar =
    Boolean(tabs?.length) ||
    onSearchChange !== undefined ||
    showFilterToggle ||
    Boolean(onRefresh) ||
    Boolean(toolbarActions);

  return (
    <div
      className={`bg-white dark:bg-[#111111] border border-gray-200 dark:border-[#242424] rounded-[6px] overflow-hidden ${className}`}
    >
      {/* Toolbar */}
      {hasToolbar && (
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#222222] bg-white dark:bg-[#111111] flex flex-wrap items-center justify-between gap-4">
          {/* Segmented Tabs */}
          {tabs && tabs.length > 0 ? (
            <div
              className={`inline-flex items-center gap-0.5 bg-[#F5F7FA] dark:bg-[#181818] border border-gray-200/80 dark:border-[#262626] p-1 rounded-[4px] ${tabsClassName}`}
            >
              {tabs.map((tab) => {
                const isActive = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => onTabChange?.(tab.value)}
                    className={`h-8 px-4 text-[11px] rounded-[3px] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-white dark:bg-[#2A2A2A] text-[#161616] dark:text-white font-semibold shadow-sm'
                        : 'text-gray-500 dark:text-gray-400 hover:text-[#161616] dark:hover:text-white font-medium'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          {/* Search & Right Actions */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {onSearchChange !== undefined && (
              <div className={`relative group ${searchClassName}`}>
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 group-focus-within:text-brand-medium transition-colors pointer-events-none"
                />
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={searchValue ?? ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="h-9 pl-9 pr-3.5 bg-[#F5F7FA] dark:bg-[#1A1A1A] border border-gray-200/80 dark:border-[#282828] focus:border-brand-medium focus:bg-white dark:focus:bg-[#1E1E1E] rounded-[4px] text-xs text-[#161616] dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 w-64 outline-none transition-colors"
                />
              </div>
            )}

            {showFilterToggle && onToggleFilterRow && (
              <button
                type="button"
                onClick={onToggleFilterRow}
                className={`h-9 w-9 flex items-center justify-center border rounded-[4px] transition-colors cursor-pointer ${
                  isFilterRowVisible
                    ? 'bg-[#F5F7FA] dark:bg-[#1C1C1C] border-gray-200 dark:border-[#2C2C2C] text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-[#3A3A3A]'
                    : 'bg-white dark:bg-[#151515] border-gray-200 dark:border-[#262626] text-gray-400 hover:text-[#161616] dark:hover:text-white'
                }`}
                title="Toggle column filters"
                aria-label="Toggle column filters"
              >
                <SlidersHorizontal size={14} />
              </button>
            )}

            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2C2C2C] hover:border-gray-300 dark:hover:border-[#3A3A3A] text-gray-500 dark:text-gray-400 hover:text-[#161616] dark:hover:text-white rounded-[4px] transition-colors cursor-pointer"
                title="Refresh"
                aria-label="Refresh table"
              >
                <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
              </button>
            )}

            {toolbarActions && (
              <>
                <div className="h-5 w-px bg-gray-200 dark:bg-[#2A2A2A] mx-0.5" />
                {toolbarActions}
              </>
            )}
          </div>
        </div>
      )}

      {/* Table Viewport */}
      <div className={`overflow-x-auto w-full min-h-[400px] ${tableWrapperClassName}`}>
        <table className="w-full text-left border-collapse">
          <thead className="bg-[#F9FAFB] dark:bg-[#141414] border-b border-gray-200 dark:border-[#242424]">
            <tr>
              {selectable && (
                <th className="w-12 px-5 py-3 text-center align-middle">
                  <input
                    type="checkbox"
                    checked={allSelectableSelected}
                    disabled={selectableRowIds.length === 0}
                    onChange={handleToggleSelectAll}
                    aria-label="Select all rows"
                    className={`w-4 h-4 rounded-[2px] border border-gray-300 dark:border-[#3E3E3E] bg-white dark:bg-[#1B1B1B] text-brand-medium focus:ring-0 accent-brand-medium ${
                      selectableRowIds.length === 0
                        ? 'opacity-30 cursor-not-allowed'
                        : 'cursor-pointer'
                    }`}
                  />
                </th>
              )}

              {columns.map((col) => {
                const filterKey = col.filterKey ?? col.key;
                const filterVal = filters[filterKey] ?? '';
                const alignClass =
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left';

                return (
                  <th
                    key={col.key}
                    className={`px-5 py-3 align-bottom text-[11px] font-medium text-gray-500 dark:text-gray-400 whitespace-nowrap ${alignClass} ${
                      col.widthClass ?? ''
                    } ${col.headerClassName ?? ''}`}
                  >
                    {col.filter && isFilterRowVisible ? (
                      <div className="flex flex-col gap-1.5 pb-0.5">
                        <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                          {col.header}
                        </span>
                        {col.filter.type === 'text' && (
                          <input
                            type="text"
                            value={filterVal}
                            aria-label={col.filter.ariaLabel ?? `Filter ${col.header}`}
                            placeholder={col.filter.placeholder ?? 'Filter...'}
                            onChange={(e) => onFilterChange?.(filterKey, e.target.value)}
                            className="w-full min-w-[96px] h-7 px-2.5 bg-white dark:bg-[#1B1B1B] border border-gray-200 dark:border-[#2E2E2E] rounded-[3px] text-[11px] font-normal text-[#161616] dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none focus:border-brand-medium transition-colors"
                          />
                        )}
                        {col.filter.type === 'select' && (
                          <select
                            value={filterVal}
                            aria-label={col.filter.ariaLabel ?? `Filter ${col.header}`}
                            onChange={(e) => onFilterChange?.(filterKey, e.target.value)}
                            className="w-full min-w-[96px] h-7 px-2 bg-white dark:bg-[#1B1B1B] border border-gray-200 dark:border-[#2E2E2E] rounded-[3px] text-[11px] font-normal text-[#161616] dark:text-gray-200 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer"
                          >
                            <option value="">{col.filter.allLabel ?? 'All'}</option>
                            {col.filter.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}
                        {col.filter.type === 'custom' &&
                          col.filter.render(filterVal, (val) =>
                            onFilterChange?.(filterKey, val)
                          )}
                      </div>
                    ) : (
                      <span className="inline-block pb-1">{col.header}</span>
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-[#1E1E1E] bg-white dark:bg-[#111111]">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`} className="animate-pulse">
                  {selectable && (
                    <td className="px-5 py-3.5 text-center">
                      <div className="w-4 h-4 mx-auto rounded-[2px] bg-gray-100 dark:bg-[#202020]" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-3.5">
                      <div className="h-4 bg-gray-100 dark:bg-[#202020] rounded-[3px] w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length > 0 ? (
              data.map((row, index) => {
                const rowId = keyExtractor(row);
                const canSelect = isRowSelectable(row);
                const isSelected = selectedIds.has(rowId);

                return (
                  <tr
                    key={rowId}
                    onClick={() => onRowClick?.(row)}
                    className={`transition-colors duration-150 ${
                      isSelected
                        ? 'bg-brand-medium/[0.06] dark:bg-brand-medium/[0.08]'
                        : 'hover:bg-gray-50/80 dark:hover:bg-[#171717]'
                    } ${onRowClick ? 'cursor-pointer' : ''} ${
                      rowClassName ? rowClassName(row, index) : ''
                    }`}
                  >
                    {selectable && (
                      <td
                        className="px-5 py-3.5 text-center align-middle"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          disabled={!canSelect}
                          checked={isSelected}
                          onChange={(e) => handleToggleSelectRow(e, row)}
                          aria-label={`Select row ${rowId}`}
                          className={`w-4 h-4 rounded-[2px] border border-gray-300 dark:border-[#3E3E3E] bg-white dark:bg-[#1B1B1B] text-brand-medium focus:ring-0 accent-brand-medium ${
                            canSelect ? 'cursor-pointer' : 'opacity-30 cursor-not-allowed'
                          }`}
                        />
                      </td>
                    )}

                    {columns.map((col) => {
                      const alignClass =
                        col.align === 'right'
                          ? 'text-right'
                          : col.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                      return (
                        <td
                          key={col.key}
                          className={`px-5 py-3.5 align-middle text-[13px] text-[#161616] dark:text-gray-200 ${alignClass} ${
                            col.tabular ? 'tabular-nums' : ''
                          } ${col.cellClassName ?? ''}`}
                        >
                          {col.render(row, index)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan={colSpanCount}
                  className="text-center py-16 px-6 bg-gray-50/40 dark:bg-[#111111]"
                >
                  {/* Empty state from the shared library; the markup below is the fallback. */}
                  <Wc
                    name="EmptyTableState"
                    variant="table"
                    title={emptyState?.title ?? 'No records found'}
                    description={emptyState?.description ?? 'No matching entries were found for the current filters.'}
                    actionLabel={emptyState?.actionLabel}
                    onAction={emptyState?.onAction}
                    fallback={
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-11 h-11 rounded-[6px] bg-gray-100 dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2A2A2A] flex items-center justify-center text-gray-400 dark:text-gray-500">
                      <Search size={20} />
                    </div>
                    <div className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                      {emptyState?.title ?? 'No records found'}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 max-w-sm text-center">
                      {emptyState?.description ??
                        'No matching entries were found for the current filters.'}
                    </div>
                    {emptyState?.actionLabel && emptyState.onAction && (
                      <button
                        type="button"
                        onClick={emptyState.onAction}
                        className="mt-1 px-4 py-1.5 text-xs font-medium bg-white dark:bg-[#1C1C1C] border border-gray-200 dark:border-[#2E2E2E] hover:border-brand-medium text-[#161616] dark:text-gray-200 rounded-[4px] transition-colors cursor-pointer"
                      >
                        {emptyState.actionLabel}
                      </button>
                    )}
                  </div>
                    }
                  />
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Footer / Pagination */}
      {onPageChange && (
        <div className="px-6 py-3.5 border-t border-gray-200 dark:border-[#222222] flex flex-wrap items-center justify-between gap-4 bg-gray-50/50 dark:bg-[#111111]">
          <div className="text-[11px] font-medium text-gray-500 dark:text-gray-400 tabular-nums">
            Showing {startEntry} to {endEntry} of {resolvedTotalItems} {itemCountLabel}
          </div>
          <Pagination
            currentPage={currentPage}
            totalPages={Math.max(totalPages, 1)}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}

/* Reusable Cell Primitives matching the Table Design Style */

export const DataTableStackedCell: React.FC<{
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  initials?: string;
  onPrimaryClick?: (e: React.MouseEvent) => void;
  primaryClassName?: string;
}> = ({ primary, secondary, initials, onPrimaryClick, primaryClassName = '' }) => (
  <div className="flex flex-col">
    {onPrimaryClick ? (
      <button
        type="button"
        onClick={onPrimaryClick}
        className={`text-left text-[13px] font-medium text-[#161616] dark:text-white hover:text-brand-medium dark:hover:text-[#B4C23E] cursor-pointer transition-colors ${primaryClassName}`}
      >
        {primary}
      </button>
    ) : (
      <span className={`text-[13px] font-medium text-[#161616] dark:text-white ${primaryClassName}`}>
        {primary}
      </span>
    )}
    {secondary !== undefined && secondary !== null && (
      <div className="flex items-center gap-1.5 mt-0.5">
        {initials && (
          <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 tabular-nums">
            {initials}
          </span>
        )}
        <span className="text-[11px] text-gray-500 dark:text-gray-400 tabular-nums">
          {secondary}
        </span>
      </div>
    )}
  </div>
);

export const DataTableChannelCell: React.FC<{
  channel: ChannelType;
  label?: string;
}> = ({ channel, label }) => (
  <div className="inline-flex items-center gap-2">
    <BrandLogo type={channel} size={18} />
    <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300">
      {label ?? channel}
    </span>
  </div>
);

export type DataTableStatusVariant = 'success' | 'error' | 'neutral' | 'warning';

export const DataTableStatusCell: React.FC<{
  variant: DataTableStatusVariant;
  label: string;
}> = ({ variant, label }) => {
  if (variant === 'success') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
        <Check size={12} strokeWidth={3} />
        {label}
      </span>
    );
  }
  if (variant === 'error') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
        <AlertCircle size={12} strokeWidth={2.5} />
        {label}
      </span>
    );
  }
  if (variant === 'warning') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
        <AlertCircle size={12} strokeWidth={2.5} />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-block text-[10px] font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-[#222222] border border-gray-200/70 dark:border-[#2E2E2E] px-2 py-0.5 rounded-[3px] whitespace-nowrap">
      {label}
    </span>
  );
};
