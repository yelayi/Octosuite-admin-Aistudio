import React, { useState, useMemo, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  PageHeader,
  Card,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  PageSkeleton,
} from "../components/UI";
import { Pagination } from "../components/Pagination";
import { useLogs } from "../contexts/LogsContext";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Info,
  AlertTriangle,
} from "lucide-react";

import { DateRangeFilter } from "../components/DateRangeFilter";

const Logs: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { logs, markNotificationRead } = useLogs();
  const statusParam = searchParams.get("status") || "";
  const [filters, setFilters] = useState<Record<string, string>>((): Record<string, string> =>
    statusParam ? { status: statusParam } : {},
  );
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [isLoading, setIsLoading] = useState(true);
  const highlightedLogId = searchParams.get("logId");

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setFilters((prev) => {
      if ((prev.status || "") === statusParam) return prev;
      return { ...prev, status: statusParam };
    });
    setCurrentPage(1);
  }, [statusParam]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
    if (key === "status") {
      const nextParams = new URLSearchParams(searchParams);
      if (value) {
        nextParams.set("status", value);
      } else {
        nextParams.delete("status");
      }
      setSearchParams(nextParams, { replace: true });
    }
  };

  const uniqueActions = useMemo(
    () => Array.from(new Set(logs.map((log) => log.action))),
    [logs],
  );
  const uniqueChannels = useMemo(
    () =>
      Array.from(new Set(logs.map((log) => log.channel).filter(Boolean))),
    [logs],
  );
  const uniqueStatuses = ["success", "error", "warning", "info"];

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;

        if (key === "timestamp") {
          try {
            const range = JSON.parse(value);
            const logDate = new Date(log.timestamp).getTime();

            // Validate that we have valid timestamps before comparing
            const fromDate = range.from ? new Date(range.from).getTime() : null;
            const toDate = range.to ? new Date(range.to).getTime() : null;

            if (fromDate && logDate < fromDate) return false;
            if (toDate && logDate > toDate) return false;
            return true;
          } catch (e) {
            const itemValue = String(
              log[key as keyof typeof log] || "",
            ).toLowerCase();
            return itemValue.includes(String(value).toLowerCase());
          }
        }

        if (key === "document") {
          return (
            log.documentNumber.toLowerCase().includes(value.toLowerCase()) ||
            log.documentType.toLowerCase().includes(value.toLowerCase())
          );
        }

        const itemValue = String(
          log[key as keyof typeof log] || "",
        ).toLowerCase();
        return itemValue.includes(String(value).toLowerCase());
      });
    });
  }, [logs, filters]);

  const lastHandledLogIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!highlightedLogId) {
      lastHandledLogIdRef.current = null;
      return;
    }
    if (lastHandledLogIdRef.current === highlightedLogId) return;
    const idx = filteredLogs.findIndex((l) => l.id === highlightedLogId);
    if (idx !== -1) {
      lastHandledLogIdRef.current = highlightedLogId;
      const targetPage = Math.floor(idx / itemsPerPage) + 1;
      setCurrentPage((prev) => (prev === targetPage ? prev : targetPage));
      markNotificationRead(highlightedLogId);
    }
  }, [highlightedLogId, filteredLogs, markNotificationRead]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "success":
        return <CheckCircle2 size={16} className="text-green-500" />;
      case "error":
        return <AlertCircle size={16} className="text-red-500" />;
      case "warning":
        return <AlertTriangle size={16} className="text-yellow-500" />;
      case "info":
        return <Info size={16} className="text-blue-500" />;
      default:
        return <Activity size={16} className="text-gray-500" />;
    }
  };

  const getLogStatusBadge = (status: string) => {
    switch (status) {
      case "success":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800">
            Success
          </span>
        );
      case "error":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-red-50 text-red-700 border border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800">
            Error
          </span>
        );
      case "warning":
        return (
          <span className="px-2 py-1 rounded text-[10px] font-bold bg-yellow-50 text-yellow-700 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800">
            Warning
          </span>
        );
      case "info":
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

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader
        title="Transaction Logs"
        breadcrumbs={[{ label: "Main" }, { label: "Logs" }]}
      />

      <Card className="p-0 overflow-hidden border-t-4 border-t-brand-medium tour-step-logs-overview">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616]">
          <h3 className="font-bold text-brand-dark dark:text-white text-sm">
            Logs Overview
          </h3>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <Thead className="tour-step-logs-filters">
              <Tr isHeader>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1 relative">
                    <span className="text-[10px] font-bold text-gray-500">
                      Timestamp
                    </span>
                    <DateRangeFilter
                      onFilterChange={(value) =>
                        handleFilterChange("timestamp", value)
                      }
                      className="bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 text-gray-600 dark:text-gray-300"
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Document
                    </span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) =>
                        handleFilterChange("document", e.target.value)
                      }
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Company
                    </span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) =>
                        handleFilterChange("company", e.target.value)
                      }
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Customer
                    </span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) =>
                        handleFilterChange("customer", e.target.value)
                      }
                    />
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Action
                    </span>
                    <select
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                      onChange={(e) =>
                        handleFilterChange("action", e.target.value)
                      }
                    >
                      <option value="">All</option>
                      {uniqueActions.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                    </select>
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Channel
                    </span>
                    <select
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                      onChange={(e) =>
                        handleFilterChange("channel", e.target.value)
                      }
                    >
                      <option value="">All</option>
                      {uniqueChannels.map((c) => (
                        <option key={c as string} value={c as string}>
                          {c as string}
                        </option>
                      ))}
                    </select>
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Status
                    </span>
                    <select
                      value={filters.status || ""}
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-1 focus:outline-none focus:border-brand-medium transition-colors cursor-pointer text-gray-600 dark:text-gray-300"
                      onChange={(e) =>
                        handleFilterChange("status", e.target.value)
                      }
                    >
                      <option value="">All</option>
                      {uniqueStatuses.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </Th>
                <Th>
                  <div className="flex flex-col gap-1.5 pb-1">
                    <span className="text-[10px] font-bold text-gray-500">
                      Details
                    </span>
                    <input
                      className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                      placeholder="Filter..."
                      onChange={(e) =>
                        handleFilterChange("details", e.target.value)
                      }
                    />
                  </div>
                </Th>
              </Tr>
            </Thead>
            <Tbody className="tour-step-logs-table">
              {paginatedLogs.map((log) => (
                <Tr
                  key={log.id}
                  className={`hover:bg-gray-50 dark:hover:bg-[#111111] transition-colors ${
                    highlightedLogId === log.id
                      ? "bg-brand-medium/10 dark:bg-brand-medium/15"
                      : ""
                  }`}
                >
                  <Td className="whitespace-nowrap text-xs text-gray-500">
                    {log.timestamp}
                  </Td>
                  <Td>
                    <div>
                      <div className="font-medium">{log.documentNumber}</div>
                      <div className="text-xs text-gray-500">
                        {log.documentType}
                      </div>
                    </div>
                  </Td>
                  <Td className="font-medium">{log.company}</Td>
                  <Td className="font-medium">{log.customer}</Td>
                  <Td>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(log.status)}
                      <span className="font-medium">{log.action}</span>
                    </div>
                  </Td>
                  <Td>
                    {log.channel ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                        {log.channel}
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </Td>
                  <Td>{getLogStatusBadge(log.status)}</Td>
                  <Td
                    className="text-gray-600 dark:text-gray-400 max-w-md truncate"
                    title={log.details}
                  >
                    {log.details}
                  </Td>
                </Tr>
              ))}
              {paginatedLogs.length === 0 && (
                <Tr>
                  <Td colSpan={8} className="text-center py-8 text-gray-500">
                    No logs found matching your filters.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </div>

        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            Showing{" "}
            {paginatedLogs.length > 0
              ? (currentPage - 1) * itemsPerPage + 1
              : 0}{" "}
            to {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of{" "}
            {filteredLogs.length} entries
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

export default Logs;
