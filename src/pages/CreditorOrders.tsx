
import React, { useState, useMemo } from 'react';
import { 
  Search, Calendar, RefreshCw, ChevronLeft, ChevronRight, Send, Check, AlertCircle, SlidersHorizontal
} from '../components/Icons';
import { Card, Table, Thead, Tbody, Tr, Th, Td, PageHeader, PageSkeleton } from '../components/UI';
import { Pagination } from '../components/Pagination';
import { DocumentPreview } from '../components/DocumentPreview';
import { creditorOrdersData } from '../data/creditorOrders';
import { ChannelType } from '../types';
import { useTranslation } from '../contexts/LanguageContext';
import { getWcDesignSystem } from '../wc/core';
import { Wc } from '../wc/library';
import { OrdersTable, formatSwissCurrency as formatMoney } from '../wc/sections/OrdersTable';

/** The admin's own page, used only when the shared library is offline. */
const LocalCreditorOrders: React.FC = () => {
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

  const formatSwissCurrency = (val: string) => {
    if (val === '-') return '-';
    const num = parseFloat(val);
    return new Intl.NumberFormat('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num) + ' CHF';
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredData = useMemo(() => {
    return creditorOrdersData.filter(item => {
      if (activeTab === 'Sent' && item.status !== 'DONE') return false;
      if (activeTab === 'Failed' && item.status !== 'ERROR') return false;

      if (globalSearch) {
        const searchLower = globalSearch.toLowerCase();
        const matchesGlobal = 
          item.orderNumber.toLowerCase().includes(searchLower) ||
          item.customer.toLowerCase().includes(searchLower) ||
          item.title.toLowerCase().includes(searchLower);
        if (!matchesGlobal) return false;
      }

      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const itemValue = String(item[key as keyof typeof item] || '').toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [activeTab, filters, globalSearch]);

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
          { label: t('creditors') },
          { label: t('orders') }
        ]}
      />

      <Card className="overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 bg-[#F5F7FA] dark:bg-[#262626] p-1 rounded-md">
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
            <div className="relative group">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
              <input 
                type="text" 
                placeholder="Search orders..." 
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
                  <span className="text-[10px] font-bold text-gray-500">{t('vendor_customer')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('customer', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('description')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('title', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('sent_date')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="DD.MM.YYYY"
                    onChange={(e) => handleFilterChange('sentDate', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('gross_amount')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('gross', e.target.value)}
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
                    <option value="ERROR">{t('error') || 'Error'}</option>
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
                      onClick={() => setSelectedOrder(row)}
                      className="text-left font-medium text-[#161616] dark:text-white hover:text-brand-medium cursor-pointer transition-all"
                    >
                      {row.orderNumber}
                    </button>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {row.orderDate}
                    </span>
                  </div>
                </Td>
                <Td className="text-[#161616] dark:text-white">
                  {row.customer}
                </Td>
                <Td className="text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                  {row.title || 'Standard Order'}
                </Td>
                <Td className="text-gray-500 dark:text-gray-400">
                  {row.sentDate}
                </Td>
                <Td className="text-[#161616] dark:text-white whitespace-nowrap">
                  {formatSwissCurrency(row.gross)}
                </Td>
                <Td>
                  {row.status === 'DONE' ? (
                    <div className="flex items-center gap-1.5 text-green-700 dark:text-green-400 text-[9px] font-bold">
                      <Check size={12} strokeWidth={4} /> Success
                    </div>
                  ) : row.status === 'ERROR' ? (
                    <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 text-[9px] font-bold">
                      <AlertCircle size={12} strokeWidth={4} /> Error
                    </div>
                  ) : (
                    <span className="text-gray-400 text-[9px] font-bold">Processing</span>
                  )}
                </Td>
                <Td>
                  <div className="flex items-center justify-end gap-2 min-h-[32px]">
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
                <Td colSpan={8} className="text-center py-12 text-xs text-gray-400 font-bold">No records found.</Td>
              </Tr>
            )}
          </Tbody>
        </Table>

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

/** Creditor orders on the library DataTable (tabs, search, filters, selection, paging). */
const CreditorOrders: React.FC = () => {
  const { t } = useTranslation();
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  if (!getWcDesignSystem()) return <LocalCreditorOrders />;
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
      breadcrumbs={[t('creditors'), t('orders')]}
      rows={creditorOrdersData}
      orderDate={(row) => row.orderDate}
      columns={[
        { key: 'customer', header: t('vendor_customer') },
        { key: 'title', header: t('description'), cell: (row) => row.title || 'Standard Order', className: 'truncate max-w-[150px] text-gray-500 dark:text-gray-400' },
        { key: 'sentDate', header: t('sent_date'), filterPlaceholder: 'DD.MM.YYYY', tabular: true },
        { key: 'gross', header: t('gross_amount'), tabular: true, cell: (row) => formatMoney(row.gross) },
      ]}
      statusOptions={[
        { value: 'DONE', label: t('done') || 'Done' },
        { value: 'ERROR', label: t('error') || 'Error' },
      ]}
      statusLabels={{ done: 'Success', error: 'Error', other: 'Processing', otherVariant: 'neutral' }}
      // Same as before: these tab ids never equal "Sent"/"Failed", so the tabs do not filter (TODO: confirm intent).
      inTab={(row, tab) => (tab === 'Sent' ? row.status === 'DONE' : tab === 'Failed' ? row.status === 'ERROR' : true)}
      searchPlaceholder="Search orders..."
      onOpen={(row) => setSelectedOrder(row)}
    />
  );
};

export default CreditorOrders;
