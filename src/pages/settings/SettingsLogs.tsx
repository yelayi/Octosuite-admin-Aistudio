import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader, Card, Table, Thead, Tbody, Tr, Th, Td } from '../../components/UI';
import { Pagination } from '../../components/Pagination';
import { useLogs } from '../../contexts/LogsContext';
import { Activity, AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const SettingsLogs: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { settingsLogs, markNotificationRead } = useLogs();
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const highlightedLogId = searchParams.get('logId');

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const uniqueCategories = useMemo(
    () => Array.from(new Set(settingsLogs.map(log => log.category))),
    [settingsLogs]
  );
  const uniqueActions = useMemo(
    () => Array.from(new Set(settingsLogs.map(log => log.action))),
    [settingsLogs]
  );
  const uniqueStatuses = ['success', 'error', 'warning', 'info'];

  const filteredLogs = useMemo(() => {
    return settingsLogs.filter(log => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        const itemValue = String(log[key as keyof typeof log] || '').toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [settingsLogs, filters]);

  const lastHandledLogIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!highlightedLogId) {
      lastHandledLogIdRef.current = null;
      return;
    }
    if (lastHandledLogIdRef.current === highlightedLogId) return;
    const idx = filteredLogs.findIndex(l => l.id === highlightedLogId);
    if (idx !== -1) {
      lastHandledLogIdRef.current = highlightedLogId;
      const targetPage = Math.floor(idx / itemsPerPage) + 1;
      setCurrentPage(prev => (prev === targetPage ? prev : targetPage));
      markNotificationRead(highlightedLogId);
    }
  }, [highlightedLogId, filteredLogs, markNotificationRead]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 size={16} className="text-green-500" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-500" />;
      case 'warning':
        return <AlertTriangle size={16} className="text-yellow-500" />;
      case 'info':
        return <Info size={16} className="text-blue-500" />;
      default:
        return <Activity size={16} className="text-gray-500" />;
    }
  };

  const getLogStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            Success
          </span>
        );
      case 'error':
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
            Error
          </span>
        );
      case 'warning':
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
            Warning
          </span>
        );
      case 'info':
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800">
            Info
          </span>
        );
      default:
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-gray-50 text-gray-700 border border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Settings Logs"
        breadcrumbs={[{ label: 'Settings' }, { label: 'Logs' }]}
      />

      <Card className="p-0 overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616]">
          <h3 className="font-bold text-brand-dark dark:text-white text-sm">Settings Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <Thead>
              <Tr isHeader>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">Timestamp</span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) => handleFilterChange('timestamp', e.target.value)}
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">User</span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) => handleFilterChange('user', e.target.value)}
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">Company</span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) => handleFilterChange('company', e.target.value)}
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">Category</span>
                    <select
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                      onChange={(e) => handleFilterChange('category', e.target.value)}
                    >
                      <option value="">All</option>
                      {uniqueCategories.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">Action</span>
                    <select
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                      onChange={(e) => handleFilterChange('action', e.target.value)}
                    >
                      <option value="">All</option>
                      {uniqueActions.map(a => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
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
                      {uniqueStatuses.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">Details</span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) => handleFilterChange('details', e.target.value)}
                    />
                  </div>
                </Th>
              </Tr>
            </Thead>
            <Tbody>
              {paginatedLogs.map((log) => (
                <Tr
                  key={log.id}
                  className={`hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors ${
                    highlightedLogId === log.id
                      ? 'bg-brand-medium/10 dark:bg-brand-medium/15'
                      : ''
                  }`}
                >
                  <Td className="whitespace-nowrap text-xs text-gray-500 tabular-nums">{log.timestamp}</Td>
                  <Td className="font-medium">{log.user}</Td>
                  <Td className="font-medium">{log.company}</Td>
                  <Td className="text-gray-600 dark:text-gray-400">{log.category}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <span className="font-medium">{log.action}</span>
                    </div>
                  </Td>
                  <Td>{getLogStatusBadge(log.status)}</Td>
                  <Td className="text-gray-600 dark:text-gray-400 max-w-md truncate" title={log.details}>
                    {log.details}
                  </Td>
                </Tr>
              ))}
              {paginatedLogs.length === 0 && (
                <Tr>
                  <Td colSpan={7} className="text-center py-8 text-gray-500">
                    No settings logs found matching your filters.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400 tabular-nums">
            Showing {paginatedLogs.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of {filteredLogs.length} entries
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

export default SettingsLogs;
