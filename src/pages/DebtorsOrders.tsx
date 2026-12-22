
import React, { useState, useMemo } from 'react';
import { 
  Search, Calendar, RefreshCw, ChevronLeft, ChevronRight, Send, Check, SlidersHorizontal, AlertCircle
} from '../components/Icons';
import { Card, Table, Thead, Tbody, Tr, Th, Td, PageHeader, PageSkeleton } from '../components/UI';
import { Pagination } from '../components/Pagination';
import { DocumentPreview } from '../components/DocumentPreview';
import { ordersData } from '../data/orders';
import { ChannelType } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { getWcDesignSystem } from '../wc/core';
import { Wc } from '../wc/library';
import { OrdersTable, formatSwissCurrency as formatMoney } from '../wc/sections/OrdersTable';

/** The admin's own page, used only when the shared library is offline. */
const LocalDebtorsOrders: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const itemsPerPage = 10;

  const tabs = ['All', ChannelType.EBILL, ChannelType.EMAIL, ChannelType.PRINT, ChannelType.API];

  const formatSwissCurrency = (val: string | number) => {
    if (val === '-') return '-';
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return new Intl.NumberFormat('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num) + ' CHF';
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredData = useMemo(() => {
    return ordersData.filter(item => {
      // 1. Status Tab Filter
      if (activeTab !== 'All') {
        if (item.channel !== activeTab) return false;
      }

      // 2. Global Search
      if (globalSearch) {
        const searchLower = globalSearch.toLowerCase();
        const matchesGlobal = 
          item.orderNumber.toLowerCase().includes(searchLower) ||
          item.customer.toLowerCase().includes(searchLower) ||
          String(item.netAmount).includes(searchLower);
        if (!matchesGlobal) return false;
      }

      // 3. Column Filters
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const itemValue = String(item[key as keyof typeof item] || '').toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [filters, globalSearch, activeTab]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const selectableItems = filteredData.filter(i => i.status !== 'DONE');

  const toggleSelectAll = () => {
    if (selectedIds.size === selectableItems.length && selectableItems.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(selectableItems.map(i => i.id)));
    }
  };

  const toggleSelectRow = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  if (selectedOrder) {
    return <DocumentPreview type="ORDER" document={selectedOrder} onBack={() => setSelectedOrder(null)} />;
  }

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-4 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title={t('order_management' as any)} 
        breadcrumbs={[
          { label: t('debtors') },
          { label: t('orders') }
        ]}
      />

      <Card className="overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-wrap items-center justify-between gap-4">
          
          {/* Tabs */}
          <div className="flex items-center gap-1 bg-[#F5F7FA] dark:bg-[#262626] p-1 rounded-md tour-step-invoice-tabs">
            {tabs.map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`h-8 px-4 text-[10px] font-bold transition-all rounded-sm ${
                  activeTab === tab 
                    ? 'bg-white dark:bg-[#161616] text-brand-dark dark:text-white shadow-sm' 
                    : 'text-gray-500 hover:text-brand-dark dark:hover:text-white'
                }`}
              >
                {tab === 'All' ? t('all') : tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group tour-step-invoice-search">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
              <input 
                type="text" 
                placeholder={t('search_orders')} 
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="h-9 pl-9 pr-4 bg-[#F5F7FA] dark:bg-[#262626] border border-transparent focus:border-brand-medium focus:bg-white dark:focus:bg-[#1F1F1F] rounded-sm text-xs w-64 outline-none transition-all"
              />
            </div>
            <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:bg-brand-medium hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors" title="Advanced Search">
              <SlidersHorizontal size={14} />
            </button>
            <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:text-brand-dark dark:hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors">
              <RefreshCw size={14} />
            </button>

            <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1"></div>

            <button 
              disabled={selectedIds.size === 0}
              className={`h-9 px-6 flex items-center gap-2 text-[10px] font-bold rounded-sm transition-all ${
                selectedIds.size > 0 
                ? 'bg-brand-dark text-white hover:bg-brand-medium shadow-md' 
                : 'bg-gray-100 dark:bg-[#262626] text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={12} /> {t('send')}
            </button>
          </div>
        </div>

        <div className="tour-step-invoice-table">
          <Table>
          <Thead>
            <Tr isHeader>
              <Th className="w-12 !px-6 text-center">
                <input 
                  type="checkbox" 
                  checked={selectedIds.size === selectableItems.length && selectableItems.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded-sm border-gray-300 text-brand-medium focus:ring-0 cursor-pointer accent-brand-medium" 
                />
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('order_number')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('orderNumber', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('customer')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('customer', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Amount (Net)</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('netAmount', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Amount (Gross)</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('grossAmount', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('status')}</span>
                  <select 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <option value="">{t('all')}</option>
                    <option value="DONE">{t('done') || 'Done'}</option>
                    <option value="PENDING">{t('pending') || 'Pending'}</option>
                  </select>
                </div>
              </Th>
              <Th className="text-right align-bottom pb-3">{t('actions')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {paginatedData.length > 0 ? paginatedData.map((row) => (
              <Tr key={row.id}>
                <Td className="!px-6 text-center">
                  <input 
                    type="checkbox" 
                    disabled={row.status === 'DONE'}
                    checked={selectedIds.has(row.id)}
                    onChange={(e) => toggleSelectRow(e as any, row.id)}
                    className={`w-4 h-4 rounded-sm border-gray-300 text-brand-medium focus:ring-0 accent-brand-medium ${row.status === 'DONE' ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`} 
                  />
                </Td>
                <Td>
                  <div className="flex flex-col">
                    <button 
                      onClick={() => setSelectedOrder({ ...row, net: row.netAmount, gross: row.grossAmount })}
                      className="text-left font-medium text-[#161616] dark:text-white hover:text-brand-medium cursor-pointer transition-all"
                    >
                      {row.orderNumber}
                    </button>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {row.date}
                    </span>
                  </div>
                </Td>
                <Td className="text-[#161616] dark:text-white">
                  {row.customer}
                </Td>
                <Td className="text-[#161616] dark:text-white">
                  {formatSwissCurrency(row.netAmount)}
                </Td>
                <Td className="text-[#161616] dark:text-white">
                  {formatSwissCurrency(row.grossAmount)}
                </Td>
                <Td>
                  {row.status === 'DONE' ? (
                    <div className="flex items-center gap-1.5 text-green-700 dark:text-green-400 text-[9px] font-bold">
                      <Check size={12} strokeWidth={4} /> {t('sent')}
                    </div>
                  ) : row.status === 'ERROR' ? (
                    <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 text-[9px] font-bold">
                      <AlertCircle size={12} strokeWidth={4} /> {t('failed')}
                    </div>
                  ) : (
                    <span className="text-gray-400 text-[9px] font-bold bg-gray-100 dark:bg-[#262626] px-2 py-0.5 rounded-sm">{t('draft')}</span>
                  )}
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-3 min-h-[32px]">
                    {row.status === 'DONE' ? (
                      <button 
                        disabled
                        className="p-1.5 bg-gray-100 dark:bg-[#262626] text-gray-300 rounded-sm cursor-not-allowed"
                      >
                        <Send size={14} />
                      </button>
                    ) : (
                      <button className="p-1.5 bg-brand-dark text-white rounded-sm hover:bg-brand-medium transition-all shadow-sm">
                        <Send size={14} />
                      </button>
                    )}
                  </div>
                </Td>
              </Tr>
            )) : (
              <Tr>
                <Td colSpan={7} className="text-center py-12 text-xs text-gray-400 font-bold">No records found.</Td>
              </Tr>
            )}
          </Tbody>
        </Table>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            Showing {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} entries
          </div>
          <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>
    </div>
  );
};

/** Debtor orders on the library DataTable (tabs, search, filters, selection, paging). */
const DebtorsOrders: React.FC = () => {
  const { t } = useTranslation();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  if (!getWcDesignSystem()) return <LocalDebtorsOrders />;
  if (selectedOrder) {
    // Library preview (loads the PDF/XML from /txn, TODO(backend)); the local preview is the fallback.
    const back = () => setSelectedOrder(null);
    return (
      <Wc
        name="DocumentPreview"
        type="ORDER"
        document={selectedOrder}
        onBack={back}
        fallback={<DocumentPreview type="ORDER" document={selectedOrder} onBack={back} />}
      />
    );
  }
  return (
    <OrdersTable
      tourHooks
      breadcrumbs={[t('debtors'), t('orders')]}
      rows={ordersData}
      orderDate={(row) => row.date}
      columns={[
        { key: 'customer', header: t('customer') },
        { key: 'netAmount', header: 'Amount (Net)', tabular: true, cell: (row) => formatMoney(row.netAmount) },
        { key: 'grossAmount', header: 'Amount (Gross)', tabular: true, cell: (row) => formatMoney(row.grossAmount) },
      ]}
      statusOptions={[
        { value: 'DONE', label: t('done') || 'Done' },
        { value: 'PENDING', label: t('pending') || 'Pending' },
      ]}
      statusLabels={{ done: t('sent'), error: t('failed'), other: t('draft'), otherVariant: 'neutral' }}
      inTab={(row, tab) => row.channel === tab}
      searchPlaceholder={t('search_orders')}
      onOpen={(row) => setSelectedOrder({ ...row, net: row.netAmount, gross: row.grossAmount })}
    />
  );
};

export default DebtorsOrders;
