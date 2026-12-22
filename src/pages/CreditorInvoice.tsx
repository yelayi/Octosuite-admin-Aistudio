
import React, { useState, useMemo } from 'react';
import { 
  Search, Calendar, RefreshCw, ChevronLeft, ChevronRight, Send, Check, AlertCircle, SlidersHorizontal
} from '../components/Icons';
import { Card, Table, Thead, Tbody, Tr, Th, Td, PageHeader, PageSkeleton } from '../components/UI';
import { Pagination } from '../components/Pagination';
import { DocumentPreview } from '../components/DocumentPreview';
import { creditorInvoiceData } from '../data/creditorInvoices';
import { ChannelType } from '../types';
import { useTranslation } from '../contexts/LanguageContext';

const CreditorInvoice: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const tabs = ['All', ChannelType.EBILL, ChannelType.EMAIL, ChannelType.PRINT, ChannelType.API];
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, globalSearch]);

  const formatSwissCurrency = (val: string) => {
    if (val === '-') return '-';
    const num = parseFloat(val.replace(/,/g, ''));
    return new Intl.NumberFormat('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num) + ' CHF';
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const filteredData = useMemo(() => {
    return creditorInvoiceData.filter(item => {
      if (activeTab !== 'All' && item.status !== activeTab) return false;

      if (globalSearch) {
        const searchLower = globalSearch.toLowerCase();
        const matchesGlobal = 
          item.number.toLowerCase().includes(searchLower) ||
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
  const displayTotalPages = Math.max(totalPages, 1);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const selectableItems = paginatedData.filter(i => i.status !== 'Sent');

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

  if (selectedInvoice) {
    return <DocumentPreview type="INVOICE" document={selectedInvoice} onBack={() => setSelectedInvoice(null)} />;
  }

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="Invoice" 
        breadcrumbs={[{ label: 'Creditors' }, { label: 'Invoice' }]}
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
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
              <input 
                type="text" 
                placeholder="Search..." 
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
                  <span className="text-[10px] font-bold text-gray-500">Document Number</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('number', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Vendor / Customer</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('customer', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Description</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('title', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Due Date</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="DD.MM.YYYY"
                    onChange={(e) => handleFilterChange('dueBy', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Net Amount</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('net', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('last_updated')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder="Filter..."
                    onChange={(e) => handleFilterChange('updatedAt', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">Status</span>
                  <select 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                    onChange={(e) => handleFilterChange('status', e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="Sent">Sent</option>
                    <option value="Failed">Failed</option>
                    <option value="Draft">Draft</option>
                  </select>
                </div>
              </Th>
              <Th className="text-right align-bottom pb-3">Action</Th>
            </Tr>
          </Thead>
          <Tbody>
            {paginatedData.length > 0 ? paginatedData.map((row) => (
              <Tr key={row.id}>
                <Td className="!px-6 text-center">
                  <input 
                    type="checkbox" 
                    disabled={row.status === 'Sent'}
                    checked={selectedIds.has(row.id)}
                    onChange={(e) => toggleSelectRow(e as any, row.id)}
                    className={`w-4 h-4 rounded-sm border-gray-300 text-brand-medium focus:ring-0 accent-brand-medium ${row.status === 'Sent' ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`} 
                  />
                </Td>
                <Td>
                  <div className="flex flex-col">
                    <button 
                      onClick={() => setSelectedInvoice(row)}
                      className="text-left font-medium text-[#161616] dark:text-white hover:text-brand-medium cursor-pointer transition-all"
                    >
                      {row.number}
                    </button>
                    <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {row.dueBy !== '-' ? row.dueBy : '23.12.2025'}
                    </span>
                  </div>
                </Td>
                <Td className="text-[#161616] dark:text-white">
                  {row.customer}
                </Td>
                <Td className="text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                  {row.title !== '-' ? row.title : 'No description'}
                </Td>
                <Td className="text-gray-500 dark:text-gray-400">
                  {row.dueBy !== '-' ? row.dueBy : 'N/A'}
                </Td>
                <Td className="text-[#161616] dark:text-white whitespace-nowrap">
                  {formatSwissCurrency(row.net)}
                </Td>
                <Td className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  <span className="text-[11px]">{row.updatedAt.split(', ')[0]}, </span>
                  <span className="text-[12px]">{row.updatedAt.split(', ')[1]}</span>
                </Td>
                <Td>
                  {row.status === 'Sent' ? (
                    <div className="flex items-center gap-1.5 text-green-700 dark:text-green-400 text-[9px] font-bold">
                      <Check size={12} strokeWidth={4} /> Sent
                    </div>
                  ) : row.status === 'Failed' ? (
                    <div className="flex items-center gap-1.5 text-red-600 dark:text-red-400 text-[9px] font-bold">
                      <AlertCircle size={12} strokeWidth={4} /> Failed
                    </div>
                  ) : (
                    <span className="text-gray-400 text-[9px] font-bold">Draft</span>
                  )}
                </Td>
                <Td>
                  <div className="flex items-center justify-end">
                    {row.status === 'Sent' ? (
                      <button disabled className="p-1.5 text-gray-300 cursor-not-allowed">
                        <Send size={14} />
                      </button>
                    ) : (
                      <button className="p-1.5 hover:bg-brand-medium hover:text-white text-gray-400 rounded-sm transition-colors">
                        <Send size={14} />
                      </button>
                    )}
                  </div>
                </Td>
              </Tr>
            )) : (
              <Tr>
                <Td colSpan={8} className="text-center py-16 bg-[#f4f4f4]/50 dark:bg-[#161616]">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-[#262626] flex items-center justify-center text-gray-400">
                      <Search size={24} />
                    </div>
                    <div className="text-sm font-bold text-gray-600 dark:text-gray-300">
                      No records found
                    </div>
                    <div className="text-xs text-gray-500 max-w-sm text-center">
                      We couldn't find any invoices matching your current filters or page selection. Try adjusting your search criteria.
                    </div>
                  </div>
                </Td>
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
            totalPages={displayTotalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>
    </div>
  );
};

export default CreditorInvoice;
