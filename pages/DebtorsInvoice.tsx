
import React, { useState, useMemo } from 'react';
import { 
  Send, FileText, Terminal, Download
} from '../components/Icons';
import { PageHeader, PageSkeleton } from '../components/UI';
import {
  DataTable,
  DataTableColumn,
  DataTableStackedCell,
  DataTableChannelCell,
  DataTableStatusCell,
} from '../components/DataTable';
import { DocumentPreview } from '../components/DocumentPreview';
import { invoiceData } from '../data/invoices';
import { usersData } from '../data/users';
import { useTranslation } from '../contexts/LanguageContext';
import { useToast } from '../contexts/ToastContext';
import { useLogs } from '../contexts/LogsContext';
import { ChannelType } from '../types';

type InvoiceRow = (typeof invoiceData)[number];

const DebtorsInvoice: React.FC = () => {
  const { t } = useTranslation();
  const { success } = useToast();
  const { addLog } = useLogs();
  const [activeTab, setActiveTab] = useState('All');
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceRow | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isLoading, setIsLoading] = useState(true);
  const [isFilterRowVisible, setIsFilterRowVisible] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Download Dropdown States
  const [batchDownloadOpen, setBatchDownloadOpen] = useState(false);
  const [openRowDownloadId, setOpenRowDownloadId] = useState<string | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const tabs = useMemo(
    () => [
      { label: t('all'), value: 'All' },
      { label: ChannelType.EBILL, value: ChannelType.EBILL },
      { label: ChannelType.EMAIL, value: ChannelType.EMAIL },
      { label: ChannelType.PRINT, value: ChannelType.PRINT },
      { label: ChannelType.API, value: ChannelType.API },
    ],
    [t]
  );

  React.useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, globalSearch]);

  const formatSwissCurrency = (val: number) => {
    return (
      new Intl.NumberFormat('de-CH', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(val) + ' CHF'
    );
  };

  const getUserDetails = (userId: string) => {
    return usersData.find((u) => u.id === userId);
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 450);
  };

  const handleResetFilters = () => {
    setActiveTab('All');
    setGlobalSearch('');
    setFilters({});
    setCurrentPage(1);
  };

  // Filter Logic
  const filteredData = useMemo(() => {
    return invoiceData.filter((item) => {
      if (activeTab !== 'All') {
        if (item.channel !== activeTab) return false;
      }

      if (globalSearch) {
        const searchLower = globalSearch.toLowerCase();
        const matchesGlobal =
          item.number.toLowerCase().includes(searchLower) ||
          item.customer.toLowerCase().includes(searchLower) ||
          item.title.toLowerCase().includes(searchLower) ||
          String(item.net).includes(searchLower);
        if (!matchesGlobal) return false;
      }

      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;

        if (key === 'assignedTo') {
          const user = usersData.find((u) => u.id === item.assignedTo);
          const userName = user ? user.name.toLowerCase() : '';
          return userName.includes(String(value).toLowerCase());
        }

        const itemValue = String(item[key as keyof InvoiceRow] || '').toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [activeTab, filters, globalSearch]);

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const displayTotalPages = Math.max(totalPages, 1);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleSendInvoices = (invoices?: InvoiceRow[]) => {
    const items = invoices || filteredData.filter((i) => selectedIds.has(i.id));
    if (items.length === 0) return;
    items.forEach((inv) => {
      inv.status = 'completed';
      addLog({
        documentNumber: inv.number,
        documentType: 'Invoice',
        company: 'iomarket AG',
        customer: inv.customer,
        action: 'Sent',
        channel: inv.channel,
        status: 'success',
        details: `Invoice ${inv.number} (${formatSwissCurrency(inv.net)}) dispatched via ${inv.channel}.`,
        notify: false,
      });
    });
    success(
      items.length > 1
        ? `${items.length} invoices sent successfully`
        : `Invoice ${items[0]?.number || ''} sent successfully`
    );
    setSelectedIds(new Set());
  };

  const handleDownloadPdf = (invoices?: InvoiceRow[]) => {
    const items = invoices || filteredData.filter((i) => selectedIds.has(i.id));
    if (items.length === 0) return;
    items.forEach((inv) => {
      const filename = `${inv.number || 'Invoice'}.pdf`;
      const pdfContent = `%PDF-1.4
% Doc Split Invoice PDF Document
% Document ID: ${inv.number}
% Customer: ${inv.customer}
% Channel: ${inv.channel}
% Net Amount: ${inv.net} CHF
% Gross Amount: ${inv.gross} CHF
% Date: ${inv.date || '2026-08-10'}
% Status: ${inv.status}
`;
      const blob = new Blob([pdfContent], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    success(
      items.length > 1
        ? `${items.length} PDF invoices downloaded`
        : `PDF for ${items[0]?.number || ''} downloaded successfully`
    );
    setBatchDownloadOpen(false);
    setOpenRowDownloadId(null);
  };

  const handleDownloadXml = (invoices?: InvoiceRow[]) => {
    const items = invoices || filteredData.filter((i) => selectedIds.has(i.id));
    if (items.length === 0) return;
    items.forEach((inv) => {
      const filename = `${inv.number || 'Invoice'}.xml`;
      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
  <ID>${inv.number}</ID>
  <IssueDate>${inv.date || new Date().toISOString().split('T')[0]}</IssueDate>
  <CustomerName>${inv.customer}</CustomerName>
  <Channel>${inv.channel}</Channel>
  <TaxExclusiveAmount currencyID="CHF">${inv.net}</TaxExclusiveAmount>
  <TaxInclusiveAmount currencyID="CHF">${inv.gross}</TaxInclusiveAmount>
  <Status>${inv.status}</Status>
</Invoice>`;
      const blob = new Blob([xmlContent], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
    success(
      items.length > 1
        ? `${items.length} XML invoices downloaded`
        : `XML for ${items[0]?.number || ''} downloaded successfully`
    );
    setBatchDownloadOpen(false);
    setOpenRowDownloadId(null);
  };

  const columns = useMemo<DataTableColumn<InvoiceRow>[]>(
    () => [
      {
        key: 'number',
        header: t('doc_number'),
        filter: { type: 'text', placeholder: 'Filter...' },
        tabular: true,
        render: (row, index) => (
          <DataTableStackedCell
            primary={row.number}
            secondary={row.date}
            onPrimaryClick={() => setSelectedInvoice(row)}
            primaryClassName={index === 0 ? 'tour-step-invoice-open' : ''}
          />
        ),
      },
      {
        key: 'customer',
        header: t('company'),
        filter: { type: 'text', placeholder: 'Filter...' },
        render: (row) => {
          const assignedUser = row.assignedTo ? getUserDetails(row.assignedTo) : null;
          return (
            <DataTableStackedCell
              primary={row.customer}
              initials={assignedUser?.avatarInitials}
              secondary={assignedUser?.name}
            />
          );
        },
      },
      {
        key: 'assignedTo',
        header: t('customer'),
        filter: { type: 'text', placeholder: 'Filter...' },
        render: (row) => {
          const assignedUser = row.assignedTo ? getUserDetails(row.assignedTo) : null;
          return assignedUser ? (
            <span className="text-[13px] font-medium text-[#161616] dark:text-white">
              {assignedUser.name}
            </span>
          ) : (
            <span className="text-[13px] text-gray-400 italic">{t('unassigned')}</span>
          );
        },
      },
      {
        key: 'dueBy',
        header: t('due_date'),
        filter: { type: 'text', placeholder: 'DD.MM.YYYY' },
        tabular: true,
        cellClassName: 'text-gray-500 dark:text-gray-300',
        render: (row) => row.dueBy,
      },
      {
        key: 'net',
        header: t('amount'),
        filter: { type: 'text', placeholder: 'Filter...' },
        tabular: true,
        cellClassName: 'font-medium text-[#161616] dark:text-white whitespace-nowrap',
        render: (row) => formatSwissCurrency(row.net),
      },
      {
        key: 'updatedAt',
        header: t('last_updated'),
        filter: { type: 'text', placeholder: 'Filter...' },
        tabular: true,
        cellClassName: 'text-gray-500 dark:text-gray-400 whitespace-nowrap text-[12px]',
        render: (row) => row.updatedAt,
      },
      {
        key: 'channel',
        header: t('channel'),
        filter: {
          type: 'select',
          allLabel: t('all'),
          options: Object.values(ChannelType)
            .filter((c) => ![ChannelType.EPOST, ChannelType.SFTP, ChannelType.API].includes(c))
            .map((c) => ({ label: c, value: c })),
        },
        render: (row) =>
          row.channel ? <DataTableChannelCell channel={row.channel} /> : null,
      },
      {
        key: 'status',
        header: t('status'),
        filter: {
          type: 'select',
          allLabel: t('all'),
          options: [
            { label: t('status_completed') || 'Completed', value: 'completed' },
            { label: t('status_sendable') || 'Sendable', value: 'sendable' },
            { label: t('status_failed') || 'Failed', value: 'failed' },
            { label: t('status_rejected') || 'Rejected', value: 'rejected' },
          ],
        },
        render: (row) => {
          if (row.status === 'completed') {
            return <DataTableStatusCell variant="success" label={t('sent')} />;
          }
          if (row.status === 'failed' || row.status === 'rejected') {
            return <DataTableStatusCell variant="error" label={t('failed')} />;
          }
          return <DataTableStatusCell variant="neutral" label={t('draft')} />;
        },
      },
      {
        key: 'actions',
        header: t('actions'),
        align: 'right',
        render: (row) => (
          <div className="flex items-center justify-end gap-1">
            {row.status !== 'completed' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSendInvoices([row]);
                }}
                className="p-1.5 hover:bg-brand-medium hover:text-white text-gray-400 rounded-[4px] transition-colors cursor-pointer"
                title="Send Invoice"
                aria-label={`Send invoice ${row.number}`}
              >
                <Send size={14} />
              </button>
            )}

            <div className="relative">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setOpenRowDownloadId(openRowDownloadId === row.id ? null : row.id);
                }}
                className="p-1.5 hover:bg-gray-200 dark:hover:bg-[#262626] hover:text-[#161616] dark:hover:text-white text-gray-400 rounded-[4px] transition-colors cursor-pointer"
                title="Download Options"
                aria-label={`Download options for ${row.number}`}
              >
                <Download size={14} />
              </button>

              {openRowDownloadId === row.id && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenRowDownloadId(null);
                    }}
                  />
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] shadow-xl rounded-[4px] py-1 z-50 animate-in fade-in duration-150 text-left"
                  >
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf([row])}
                      className="w-full px-3 py-2 flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#262626] transition-colors cursor-pointer text-left"
                    >
                      <FileText size={14} className="text-red-500 shrink-0" />
                      <span>PDF Download</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownloadXml([row])}
                      className="w-full px-3 py-2 flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#262626] transition-colors cursor-pointer text-left border-t border-gray-100 dark:border-[#282828]"
                    >
                      <Terminal size={14} className="text-blue-500 shrink-0" />
                      <span>XML Download</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ),
      },
    ],
    [t, openRowDownloadId]
  );

  if (selectedInvoice) {
    return (
      <DocumentPreview
        type="INVOICE"
        document={selectedInvoice}
        onBack={() => setSelectedInvoice(null)}
      />
    );
  }

  if (isLoading) return <PageSkeleton />;

  const toolbarActions = (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={selectedIds.size === 0}
        onClick={() => handleSendInvoices()}
        className={`h-9 px-4 flex items-center gap-1.5 text-[11px] font-semibold rounded-[4px] transition-colors whitespace-nowrap shrink-0 ${
          selectedIds.size > 0
            ? 'bg-brand-dark text-white hover:bg-brand-medium cursor-pointer'
            : 'bg-gray-100 dark:bg-[#1C1C1C] border border-gray-200/80 dark:border-[#2A2A2A] text-gray-400 dark:text-gray-500 cursor-not-allowed'
        }`}
        title="Send selected invoices"
      >
        <Send size={12} /> {t('send')} {selectedIds.size > 0 && `(${selectedIds.size})`}
      </button>

      <div className="relative">
        <button
          type="button"
          disabled={selectedIds.size === 0}
          onClick={() => setBatchDownloadOpen(!batchDownloadOpen)}
          className={`h-9 w-9 flex items-center justify-center rounded-[4px] border transition-colors ${
            selectedIds.size > 0
              ? 'bg-[#F5F7FA] dark:bg-[#222222] border-gray-200 dark:border-[#333333] hover:bg-gray-200 dark:hover:bg-[#2E2E2E] text-gray-800 dark:text-white cursor-pointer'
              : 'bg-gray-100 dark:bg-[#1C1C1C] border-gray-200/80 dark:border-[#2A2A2A] text-gray-400 dark:text-gray-500 cursor-not-allowed'
          }`}
          title="Download options"
          aria-label="Batch download options"
        >
          <Download size={13} />
        </button>

        {batchDownloadOpen && selectedIds.size > 0 && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setBatchDownloadOpen(false)}
            />
            <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#1A1A1A] border border-gray-200 dark:border-[#333] shadow-xl rounded-[4px] py-1 z-50 animate-in fade-in duration-150">
              <button
                type="button"
                onClick={() => handleDownloadPdf()}
                className="w-full px-3 py-2 flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#262626] transition-colors cursor-pointer text-left"
              >
                <FileText size={14} className="text-red-500 shrink-0" />
                <span>PDF Download</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadXml()}
                className="w-full px-3 py-2 flex items-center gap-2.5 text-xs font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#262626] transition-colors cursor-pointer text-left border-t border-gray-100 dark:border-[#282828]"
              >
                <Terminal size={14} className="text-blue-500 shrink-0" />
                <span>XML Download</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  const hasActiveFilters =
    activeTab !== 'All' ||
    Boolean(globalSearch) ||
    Object.values(filters).some(Boolean);

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader
        title={t('invoice_management')}
        breadcrumbs={[{ label: t('debtors') }, { label: t('invoice') }]}
      />

      <DataTable
        data={paginatedData}
        columns={columns}
        keyExtractor={(row) => row.id}
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabsClassName="tour-step-invoice-tabs"
        searchValue={globalSearch}
        onSearchChange={setGlobalSearch}
        searchPlaceholder={t('search_invoices')}
        searchClassName="tour-step-invoice-search"
        showFilterToggle
        isFilterRowVisible={isFilterRowVisible}
        onToggleFilterRow={() => setIsFilterRowVisible((prev) => !prev)}
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        toolbarActions={toolbarActions}
        filters={filters}
        onFilterChange={handleFilterChange}
        selectable
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
        isRowSelectable={(row) => row.status !== 'completed'}
        tableWrapperClassName="tour-step-invoice-table"
        currentPage={currentPage}
        totalPages={displayTotalPages}
        totalItems={filteredData.length}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        emptyState={{
          title: 'No records found',
          description:
            "We couldn't find any invoices matching your current filters or page selection. Try adjusting your search criteria.",
          actionLabel: hasActiveFilters ? 'Reset filters' : undefined,
          onAction: hasActiveFilters ? handleResetFilters : undefined,
        }}
      />
    </div>
  );
};

export default DebtorsInvoice;
