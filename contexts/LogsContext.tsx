import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
} from 'react';
import {
  LogEntry,
  logsData,
  SettingsLogEntry,
  settingsLogsData,
} from '../data/logs';

export interface ManagedLogEntry extends LogEntry {
  notify: boolean;
  read: boolean;
  dismissed: boolean;
  resolutionNote?: string;
  mirroredSettingsId?: string;
}

export interface ManagedSettingsLogEntry extends SettingsLogEntry {
  source?: 'settings' | 'ebill-auth';
  title?: string;
  fileName?: string;
  targetPath?: string;
  notify: boolean;
  read: boolean;
  dismissed: boolean;
}

export interface NotificationFeedItem {
  id: string;
  source: 'transaction' | 'settings' | 'ebill-auth';
  title: string;
  description: string;
  company: string;
  meta?: string;
  timestamp: string;
  status: 'success' | 'error' | 'warning' | 'info';
  read: boolean;
  targetPath: string;
}

export interface NewLogInput {
  documentNumber: string;
  documentType: string;
  customer: string;
  company: string;
  action: string;
  details: string;
  status: 'success' | 'error' | 'warning' | 'info';
  channel?: string;
  notify?: boolean;
}

export interface NewSettingsLogInput {
  user?: string;
  company: string;
  category: string;
  action: string;
  details: string;
  status: 'success' | 'error' | 'warning' | 'info';
  source?: 'settings' | 'ebill-auth';
  title?: string;
  fileName?: string;
  targetPath?: string;
  notify?: boolean;
}

interface LogsContextProps {
  logs: ManagedLogEntry[];
  settingsLogs: ManagedSettingsLogEntry[];
  notifications: NotificationFeedItem[];
  unreadCount: number;
  addLog: (input: NewLogInput) => ManagedLogEntry;
  addSettingsLog: (input: NewSettingsLogInput) => ManagedSettingsLogEntry;
  updateLog: (id: string, patch: Partial<ManagedLogEntry>) => void;
  resolveLog: (id: string, resolutionNote?: string) => void;
  deleteLog: (id: string) => void;
  bulkResolveLogs: (ids: Set<string>) => void;
  bulkDeleteLogs: (ids: Set<string>) => void;
  toggleLogNotification: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markNotificationUnread: (id: string) => void;
  markAllNotificationsRead: () => void;
  dismissNotification: (id: string) => void;
  resetLogs: () => void;
}

const LOGS_STORAGE_KEY = 'docsplit_managed_logs_v3';
const SETTINGS_LOGS_STORAGE_KEY = 'docsplit_managed_settings_logs_v3';
const ERROR_SUMMARY_STORAGE_KEY = 'docsplit_error_summary_v1';

const initialEBillAuthLogs: ManagedSettingsLogEntry[] = [
  {
    id: 'ebill-auth-1',
    timestamp: '23.07.2026, 09:42:00',
    user: 'Acme Portal Admin',
    company: 'Acme Corp',
    category: 'eBill Authorization',
    action: 'Uploaded',
    details:
      'eBill authorization file ebill_auth_acme.pdf uploaded and pending verification.',
    status: 'info',
    source: 'ebill-auth',
    title: 'eBill Auth Uploaded · ebill_auth_acme.pdf',
    fileName: 'ebill_auth_acme.pdf',
    targetPath: '/settings/channels/ebill?file=ebill_auth_acme.pdf',
    notify: true,
    read: false,
    dismissed: false,
  },
  {
    id: 'ebill-auth-2',
    timestamp: '22.07.2026, 15:18:00',
    user: 'Globex Finance',
    company: 'Globex Inc',
    category: 'eBill Authorization',
    action: 'Notification',
    details:
      'eBill authorization mandate mandate_globex.pdf submitted for review.',
    status: 'warning',
    source: 'ebill-auth',
    title: 'eBill Auth Pending · mandate_globex.pdf',
    fileName: 'mandate_globex.pdf',
    targetPath: '/settings/channels/ebill?file=mandate_globex.pdf',
    notify: true,
    read: false,
    dismissed: false,
  },
];

const toMirroredLogEntry = (
  slog: ManagedSettingsLogEntry
): ManagedLogEntry => ({
  id: `log-mirror-${slog.id}`,
  mirroredSettingsId: slog.id,
  transactionId: slog.id,
  documentNumber: slog.fileName || slog.category,
  documentType:
    slog.source === 'ebill-auth' ? 'eBill Authorization' : 'System Alert',
  customer: slog.user,
  company: slog.company,
  timestamp: slog.timestamp,
  action: slog.action,
  details: slog.details,
  status: slog.status,
  channel: slog.source === 'ebill-auth' ? 'eBill' : undefined,
  notify: slog.notify,
  read: slog.read,
  dismissed: slog.dismissed,
});

const buildInitialSettingsLogs = (): ManagedSettingsLogEntry[] => [
  ...initialEBillAuthLogs,
  ...settingsLogsData.map((log) => ({
    ...log,
    source: 'settings' as const,
    targetPath: `/settings/logs?logId=${encodeURIComponent(log.id)}`,
    // Only alerts/errors/warnings notify; routine updates remain in logs only
    notify: log.status === 'error' || log.status === 'warning',
    read: log.status === 'info' || log.status === 'success',
    dismissed: false,
  })),
];

const buildInitialLogs = (): ManagedLogEntry[] => {
  const initialSettings = buildInitialSettingsLogs();
  // All notifications must appear in logs; routine logs do not appear in notifications
  const mirroredNotifications = initialSettings
    .filter((slog) => slog.notify)
    .map(toMirroredLogEntry);

  const txLogs: ManagedLogEntry[] = logsData.map((log) => ({
    ...log,
    notify: log.status === 'error' || log.status === 'warning',
    read: log.status === 'success' || log.status === 'info',
    dismissed: false,
  }));

  return [...mirroredNotifications, ...txLogs];
};

const formatNowTimestamp = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
};

const parseTimestampToMs = (ts: string): number => {
  const match = ts.match(
    /^(\d{2})\.(\d{2})\.(\d{4}),\s*(\d{2}):(\d{2}):(\d{2})$/
  );
  if (match) {
    const [, dd, mm, yyyy, hh, min, ss] = match;
    return new Date(
      Number(yyyy),
      Number(mm) - 1,
      Number(dd),
      Number(hh),
      Number(min),
      Number(ss)
    ).getTime();
  }
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
};

const LogsContext = createContext<LogsContextProps | undefined>(undefined);

export const LogsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [logs, setLogs] = useState<ManagedLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOGS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      // Fallback to initial data
    }
    return buildInitialLogs();
  });

  const [settingsLogs, setSettingsLogs] = useState<ManagedSettingsLogEntry[]>(
    () => {
      try {
        const saved = localStorage.getItem(SETTINGS_LOGS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        // Fallback to initial data
      }
      return buildInitialSettingsLogs();
    }
  );

  const [errorSummaryState, setErrorSummaryState] = useState<{
    readAtCount: number;
    dismissedAtCount: number;
  }>(() => {
    try {
      const saved = localStorage.getItem(ERROR_SUMMARY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.readAtCount === 'number' &&
          typeof parsed.dismissedAtCount === 'number'
        ) {
          return parsed;
        }
      }
    } catch (e) {
      // Fallback
    }
    return { readAtCount: 0, dismissedAtCount: 0 };
  });

  useEffect(() => {
    try {
      localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [logs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_LOGS_STORAGE_KEY,
        JSON.stringify(settingsLogs)
      );
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [settingsLogs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        ERROR_SUMMARY_STORAGE_KEY,
        JSON.stringify(errorSummaryState)
      );
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [errorSummaryState]);

  const errorLogs = useMemo(
    () => logs.filter((log) => log.status === 'error'),
    [logs]
  );

  // Concept: all notifications appear in logs, but only notifiable events appear in notifications.
  // Error logs are grouped into a single actionable summary notification redirecting to /logs?status=error.
  const notifications = useMemo<NotificationFeedItem[]>(() => {
    const errorCount = errorLogs.length;
    const errorDocNumbers = Array.from(
      new Set(errorLogs.map((l) => l.documentNumber))
    );
    const errorFileCount = errorDocNumbers.length;

    const summaryItems: NotificationFeedItem[] =
      errorCount > 0 && errorSummaryState.dismissedAtCount < errorCount
        ? [
            {
              id: 'error-summary',
              source: 'transaction',
              title: `${errorFileCount} ${errorFileCount === 1 ? 'file has' : 'files have'} errors · Check logs`,
              description: `${errorCount} error ${errorCount === 1 ? 'entry' : 'entries'} detected (${errorDocNumbers.slice(0, 3).join(', ')}). Click to review in Logs.`,
              company: `${errorFileCount} ${errorFileCount === 1 ? 'file' : 'files'}`,
              meta: `${errorCount} ${errorCount === 1 ? 'error' : 'errors'}`,
              timestamp: errorLogs[0]?.timestamp || formatNowTimestamp(),
              status: 'error',
              read: errorSummaryState.readAtCount >= errorCount,
              targetPath: '/logs?status=error',
            },
          ]
        : [];

    const txItems: NotificationFeedItem[] = logs
      .filter(
        (log) =>
          log.notify &&
          !log.dismissed &&
          !log.mirroredSettingsId &&
          log.status !== 'error'
      )
      .map((log) => ({
        id: log.id,
        source: 'transaction',
        title: `${log.action} · ${log.documentNumber}`,
        description: log.details,
        company: log.company,
        meta: log.channel,
        timestamp: log.timestamp,
        status: log.status,
        read: log.read,
        targetPath: `/logs?logId=${encodeURIComponent(log.id)}`,
      }));

    const settingsItems: NotificationFeedItem[] = settingsLogs
      .filter(
        (log) =>
          log.notify &&
          !log.dismissed &&
          (log.status !== 'error' || log.source === 'ebill-auth')
      )
      .map((log) => ({
        id: log.id,
        source: log.source || 'settings',
        title: log.title || `${log.category} · ${log.action}`,
        description: log.details,
        company: log.company,
        meta: log.fileName || log.category,
        timestamp: log.timestamp,
        status: log.status,
        read: log.read,
        targetPath:
          log.targetPath || `/settings/logs?logId=${encodeURIComponent(log.id)}`,
      }));

    const detailItems = [...settingsItems, ...txItems].sort(
      (a, b) =>
        parseTimestampToMs(b.timestamp) - parseTimestampToMs(a.timestamp)
    );

    return [...summaryItems, ...detailItems];
  }, [logs, settingsLogs, errorLogs, errorSummaryState]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.read).length,
    [notifications]
  );

  const addLog = useCallback((input: NewLogInput): ManagedLogEntry => {
    const shouldNotify =
      input.notify ?? (input.status === 'error' || input.status === 'warning');
    const newEntry: ManagedLogEntry = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      transactionId: String(Math.floor(1000 + Math.random() * 9000)),
      documentNumber: input.documentNumber.trim(),
      documentType: input.documentType.trim() || 'Invoice',
      customer: input.customer.trim(),
      company: input.company.trim(),
      timestamp: formatNowTimestamp(),
      action: input.action.trim(),
      details: input.details.trim(),
      status: input.status,
      channel: input.channel?.trim() || undefined,
      notify: shouldNotify,
      read: !shouldNotify,
      dismissed: false,
    };
    setLogs((prev) => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const addSettingsLog = useCallback(
    (input: NewSettingsLogInput): ManagedSettingsLogEntry => {
      const id = `${input.source === 'ebill-auth' ? 'ebill-auth' : 'slog'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const shouldNotify =
        input.notify ??
        (input.source === 'ebill-auth' ||
          input.status === 'error' ||
          input.status === 'warning');

      const newEntry: ManagedSettingsLogEntry = {
        id,
        timestamp: formatNowTimestamp(),
        user: input.user?.trim() || 'Admin User',
        company: input.company.trim() || 'iomarket AG',
        category: input.category.trim(),
        action: input.action.trim(),
        details: input.details.trim(),
        status: input.status,
        source: input.source || 'settings',
        title: input.title,
        fileName: input.fileName,
        targetPath:
          input.targetPath || `/settings/logs?logId=${encodeURIComponent(id)}`,
        notify: shouldNotify,
        read: !shouldNotify,
        dismissed: false,
      };
      setSettingsLogs((prev) => [newEntry, ...prev]);

      // Every notification is also recorded in the main Logs list
      if (shouldNotify) {
        setLogs((prev) => [toMirroredLogEntry(newEntry), ...prev]);
      }

      return newEntry;
    },
    []
  );

  const updateLog = useCallback(
    (id: string, patch: Partial<ManagedLogEntry>) => {
      setLogs((prev) =>
        prev.map((log) => (log.id === id ? { ...log, ...patch } : log))
      );
    },
    []
  );

  const resolveLog = useCallback((id: string, resolutionNote?: string) => {
    setLogs((prev) =>
      prev.map((log) =>
        log.id === id
          ? {
              ...log,
              status: 'success',
              action: 'Resolved',
              read: true,
              resolutionNote:
                resolutionNote ||
                log.resolutionNote ||
                'Resolved by operator.',
            }
          : log
      )
    );
  }, []);

  const deleteLog = useCallback((id: string) => {
    setLogs((prev) => prev.filter((log) => log.id !== id));
  }, []);

  const bulkResolveLogs = useCallback((ids: Set<string>) => {
    setLogs((prev) =>
      prev.map((log) =>
        ids.has(log.id)
          ? {
              ...log,
              status: 'success',
              action: 'Resolved',
              read: true,
              resolutionNote:
                log.resolutionNote || 'Bulk resolved from Logs console.',
            }
          : log
      )
    );
  }, []);

  const bulkDeleteLogs = useCallback((ids: Set<string>) => {
    setLogs((prev) => prev.filter((log) => !ids.has(log.id)));
  }, []);

  const toggleLogNotification = useCallback((id: string) => {
    setLogs((prev) =>
      prev.map((log) => {
        if (log.id !== id) return log;
        const nextNotify = !(log.notify && !log.dismissed);
        return {
          ...log,
          notify: nextNotify,
          dismissed: false,
          read: nextNotify ? false : log.read,
        };
      })
    );
  }, []);

  const markNotificationRead = useCallback(
    (id: string) => {
      if (id === 'error-summary') {
        const count = errorLogs.length;
        setErrorSummaryState((prev) =>
          prev.readAtCount >= count ? prev : { ...prev, readAtCount: count }
        );
        return;
      }
      setLogs((prev) =>
        prev.some(
          (log) =>
            (log.id === id || log.mirroredSettingsId === id) && !log.read
        )
          ? prev.map((log) =>
              log.id === id || log.mirroredSettingsId === id
                ? { ...log, read: true }
                : log
            )
          : prev
      );
      setSettingsLogs((prev) =>
        prev.some((log) => log.id === id && !log.read)
          ? prev.map((log) => (log.id === id ? { ...log, read: true } : log))
          : prev
      );
    },
    [errorLogs.length]
  );

  const markNotificationUnread = useCallback((id: string) => {
    if (id === 'error-summary') {
      setErrorSummaryState((prev) =>
        prev.readAtCount === 0 && prev.dismissedAtCount === 0
          ? prev
          : { readAtCount: 0, dismissedAtCount: 0 }
      );
      return;
    }
    setLogs((prev) =>
      prev.some(
        (log) =>
          (log.id === id || log.mirroredSettingsId === id) &&
          (!log.notify || log.dismissed || log.read)
      )
        ? prev.map((log) =>
            log.id === id || log.mirroredSettingsId === id
              ? { ...log, notify: true, dismissed: false, read: false }
              : log
          )
        : prev
    );
    setSettingsLogs((prev) =>
      prev.some(
        (log) => log.id === id && (!log.notify || log.dismissed || log.read)
      )
        ? prev.map((log) =>
            log.id === id
              ? { ...log, notify: true, dismissed: false, read: false }
              : log
          )
        : prev
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    const count = errorLogs.length;
    setErrorSummaryState((prev) =>
      prev.readAtCount >= count ? prev : { ...prev, readAtCount: count }
    );
    setLogs((prev) =>
      prev.some((log) => log.notify && !log.dismissed && !log.read)
        ? prev.map((log) =>
            log.notify && !log.dismissed ? { ...log, read: true } : log
          )
        : prev
    );
    setSettingsLogs((prev) =>
      prev.some((log) => log.notify && !log.dismissed && !log.read)
        ? prev.map((log) =>
            log.notify && !log.dismissed ? { ...log, read: true } : log
          )
        : prev
    );
  }, [errorLogs.length]);

  const dismissNotification = useCallback(
    (id: string) => {
      if (id === 'error-summary') {
        const count = errorLogs.length;
        setErrorSummaryState((prev) =>
          prev.dismissedAtCount >= count && prev.readAtCount >= count
            ? prev
            : { readAtCount: count, dismissedAtCount: count }
        );
        return;
      }
      setLogs((prev) =>
        prev.some(
          (log) =>
            (log.id === id || log.mirroredSettingsId === id) &&
            (!log.dismissed || !log.read)
        )
          ? prev.map((log) =>
              log.id === id || log.mirroredSettingsId === id
                ? { ...log, dismissed: true, read: true }
                : log
            )
          : prev
      );
      setSettingsLogs((prev) =>
        prev.some((log) => log.id === id && (!log.dismissed || !log.read))
          ? prev.map((log) =>
              log.id === id ? { ...log, dismissed: true, read: true } : log
            )
          : prev
      );
    },
    [errorLogs.length]
  );

  const resetLogs = useCallback(() => {
    setLogs(buildInitialLogs());
    setSettingsLogs(buildInitialSettingsLogs());
    setErrorSummaryState({ readAtCount: 0, dismissedAtCount: 0 });
  }, []);

  return (
    <LogsContext.Provider
      value={{
        logs,
        settingsLogs,
        notifications,
        unreadCount,
        addLog,
        addSettingsLog,
        updateLog,
        resolveLog,
        deleteLog,
        bulkResolveLogs,
        bulkDeleteLogs,
        toggleLogNotification,
        markNotificationRead,
        markNotificationUnread,
        markAllNotificationsRead,
        dismissNotification,
        resetLogs,
      }}
    >
      {children}
    </LogsContext.Provider>
  );
};

export const useLogs = () => {
  const context = useContext(LogsContext);
  if (context === undefined) {
    throw new Error('useLogs must be used within a LogsProvider');
  }
  return context;
};
