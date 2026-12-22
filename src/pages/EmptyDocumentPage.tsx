
import React from 'react';
import { 
  Search, RefreshCw, Archive, ChevronLeft, ChevronRight, SlidersHorizontal
} from '../components/Icons';
import { Card, Table, Thead, Tbody, Tr, Th, PageHeader } from '../components/UI';
import { useTranslation } from '../contexts/LanguageContext';
import { getWcDesignSystem } from '../wc/core';

interface EmptyDocumentPageProps {
  title: string;
  parentLabel: string;
}

/** The admin's own page, used only when the shared library is offline. */
const LocalEmptyDocumentPage: React.FC<EmptyDocumentPageProps> = ({ title, parentLabel }) => {
  const { t } = useTranslation();
  return (
    <div className="p-6 space-y-4 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      
      <PageHeader 
        title={title} 
        breadcrumbs={[
          { label: parentLabel },
          { label: title }
        ]}
      />

      <Card className="overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex items-center justify-end gap-3">
          <div className="relative group">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
            <input 
              type="text" 
              placeholder={`Search ${title.toLowerCase()}...`}
              className="h-9 pl-9 pr-4 bg-[#F5F7FA] dark:bg-[#262626] border border-transparent focus:border-brand-medium focus:bg-white dark:focus:bg-[#1F1F1F] rounded-sm text-xs w-64 outline-none transition-all"
            />
          </div>
          <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:bg-brand-medium hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors" title="Advanced Search">
            <SlidersHorizontal size={14} />
          </button>
          <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:text-brand-dark dark:hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors">
            <RefreshCw size={14} />
          </button>
        </div>

        <Table>
          <Thead>
            <Tr isHeader>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('doc_number')}</span>
                  <input className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors" placeholder="Filter..." />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('vendor_customer')}</span>
                  <input className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors" placeholder="Filter..." />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('description')}</span>
                  <input className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors" placeholder="Filter..." />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('date')}</span>
                  <input className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors" placeholder="DD.MM.YYYY" />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('net_amount')}</span>
                  <input className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors" placeholder="Filter..." />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('status')}</span>
                  <select className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300">
                    <option value="">{t('all')}</option>
                    <option value="Draft">{t('draft')}</option>
                    <option value="Sent">{t('sent')}</option>
                  </select>
                </div>
              </Th>
              <Th className="text-right align-bottom pb-3">{t('actions')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            <Tr>
              <td colSpan={7} className="py-32 text-center">
                <div className="flex flex-col items-center justify-center space-y-6 animate-in zoom-in-95 duration-700">
                  <div className="w-20 h-20 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center text-gray-300 dark:text-gray-600 shadow-inner">
                    <Archive size={32} strokeWidth={1.5} />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-lg font-bold text-brand-dark dark:text-white tracking-tight">{t('system_archive_empty')}</p>
                    <p className="text-xs text-gray-400 font-bold opacity-60">There are currently no {title.toLowerCase()} recorded.</p>
                  </div>
                </div>
              </td>
            </Tr>
          </Tbody>
        </Table>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            No records found
          </div>
          <div className="flex items-center gap-1">
             <button disabled className="px-3 h-7 text-xs font-medium text-gray-300 dark:text-gray-600 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-gray-800 rounded flex items-center justify-center cursor-not-allowed">{t('previous')}</button>
            <button disabled className="px-3 h-7 text-xs font-medium text-gray-300 dark:text-gray-600 bg-white dark:bg-[#1A1A1A] border border-gray-100 dark:border-gray-800 rounded flex items-center justify-center cursor-not-allowed">{t('next')}</button>
          </div>
        </div>
      </Card>
    </div>
  );
};

/** Document list without data yet (delivery notes, credit notes), on the library DataTable. */
const EmptyDocumentPage: React.FC<EmptyDocumentPageProps> = (props) => {
  const { t } = useTranslation();
  const DS = getWcDesignSystem();
  if (!DS) return <LocalEmptyDocumentPage {...props} />;
  const { title, parentLabel } = props;
  const text = (key: string, header: React.ReactNode, placeholder = 'Filter...') => ({
    key,
    header,
    filter: { type: 'text', placeholder },
  });
  return (
    <div className="p-6 space-y-4 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader title={title} breadcrumbs={[{ label: parentLabel }, { label: title }]} />
      <DS.DataTable
        aria-label={title}
        className="border-t-4 border-t-brand-medium"
        bodyClassName="min-h-[400px]"
        rows={[]}
        columns={[
          text('docNumber', t('doc_number')),
          text('party', t('vendor_customer')),
          text('description', t('description')),
          text('date', t('date'), 'DD.MM.YYYY'),
          text('netAmount', t('net_amount')),
          {
            key: 'status',
            header: t('status'),
            filter: { type: 'select', allLabel: t('all'), options: [{ value: 'Draft', label: t('draft') }, { value: 'Sent', label: t('sent') }] },
          },
          { key: 'actions', header: t('actions'), align: 'right' },
        ]}
        searchable
        searchPlaceholder={`Search ${title.toLowerCase()}...`}
        onRefresh={() => undefined}
        empty={{
          title: t('system_archive_empty'),
          description: `There are currently no ${title.toLowerCase()} recorded.`,
        }}
      />
    </div>
  );
};

export default EmptyDocumentPage;
