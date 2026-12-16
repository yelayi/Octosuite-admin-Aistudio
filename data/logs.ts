export interface LogEntry {
  id: string;
  transactionId: string;
  documentNumber: string;
  documentType: string;
  customer: string;
  company: string;
  timestamp: string;
  action: string;
  details: string;
  status: 'success' | 'error' | 'warning' | 'info';
  channel?: string;
}

export interface SettingsLogEntry {
  id: string;
  timestamp: string;
  user: string;
  company: string;
  category: string;
  action: string;
  details: string;
  status: 'success' | 'error' | 'warning' | 'info';
}

export const settingsLogsData: SettingsLogEntry[] = [
  {
    id: 'slog-1',
    timestamp: '14.04.2026, 08:30:00',
    user: 'Admin User',
    company: 'Acme Corp',
    category: 'Channel Configuration',
    action: 'Updated',
    details: 'Updated eBill channel priority settings.',
    status: 'success'
  },
  {
    id: 'slog-2',
    timestamp: '13.04.2026, 14:15:22',
    user: 'System',
    company: 'TechFlow Inc',
    category: 'Integration',
    action: 'Connection Failed',
    details: 'SFTP connection to server failed during scheduled test.',
    status: 'error'
  },
  {
    id: 'slog-3',
    timestamp: '12.04.2026, 11:05:10',
    user: 'Jane Doe',
    company: 'Global Industries',
    category: 'User Management',
    action: 'Created',
    details: 'Created new user account for john.smith@example.com.',
    status: 'success'
  },
  {
    id: 'slog-4',
    timestamp: '12.04.2026, 09:20:00',
    user: 'Admin User',
    company: 'Acme Corp',
    category: 'Security',
    action: 'Warning',
    details: 'Multiple failed login attempts detected for user admin@example.com.',
    status: 'warning'
  },
  {
    id: 'slog-5',
    timestamp: '11.04.2026, 16:45:00',
    user: 'Admin User',
    company: 'Global Industries',
    category: 'Organization Profile',
    action: 'Updated',
    details: 'Updated company billing address.',
    status: 'info'
  }
];

export const logsData: LogEntry[] = [
  {
    id: 'log-1-1',
    transactionId: '1',
    documentNumber: 'RE-01248',
    documentType: 'Invoice',
    customer: 'Givaudan SA',
    company: 'Acme Corp',
    timestamp: '19.12.2025, 09:15:00',
    action: 'Initiated',
    details: 'Transaction initiated for invoice RE-01248.',
    status: 'info',
    channel: 'eBill'
  },
  {
    id: 'log-1-2',
    transactionId: '1',
    documentNumber: 'RE-01248',
    documentType: 'Invoice',
    customer: 'Givaudan SA',
    company: 'Acme Corp',
    timestamp: '19.12.2025, 09:15:22',
    action: 'Error',
    details: 'Failed to send via eBill. Invalid recipient address or participant not found.',
    status: 'error',
    channel: 'eBill'
  },
  {
    id: 'log-1-3',
    transactionId: '1',
    documentNumber: 'RE-01248',
    documentType: 'Invoice',
    customer: 'Givaudan SA',
    company: 'Acme Corp',
    timestamp: '19.12.2025, 09:16:05',
    action: 'Fallback',
    details: 'Falling back to Email channel based on routing rules.',
    status: 'warning'
  },
  {
    id: 'log-1-4',
    transactionId: '1',
    documentNumber: 'RE-01248',
    documentType: 'Invoice',
    customer: 'Givaudan SA',
    company: 'Acme Corp',
    timestamp: '19.12.2025, 09:16:10',
    action: 'Channel Change',
    details: 'Channel changed from eBill to Email.',
    status: 'info',
    channel: 'Email'
  },
  {
    id: 'log-1-5',
    transactionId: '1',
    documentNumber: 'RE-01248',
    documentType: 'Invoice',
    customer: 'Givaudan SA',
    company: 'Acme Corp',
    timestamp: '19.12.2025, 09:16:15',
    action: 'Sent',
    details: 'Invoice successfully sent via Email.',
    status: 'success',
    channel: 'Email'
  },
  {
    id: 'log-2-1',
    transactionId: '2',
    documentNumber: 'RE-00156',
    documentType: 'Invoice',
    customer: 'Nestle',
    company: 'TechFlow Inc',
    timestamp: '10.12.2025, 11:15:00',
    action: 'Initiated',
    details: 'Transaction initiated for invoice RE-00156.',
    status: 'info',
    channel: 'Print'
  },
  {
    id: 'log-2-2',
    transactionId: '2',
    documentNumber: 'RE-00156',
    documentType: 'Invoice',
    customer: 'Nestle',
    company: 'TechFlow Inc',
    timestamp: '10.12.2025, 11:20:00',
    action: 'Error',
    details: 'Print service unavailable. Timeout reached after 5 minutes.',
    status: 'error',
    channel: 'Print'
  },
  {
    id: 'log-2-3',
    transactionId: '2',
    documentNumber: 'RE-00156',
    documentType: 'Invoice',
    customer: 'Nestle',
    company: 'TechFlow Inc',
    timestamp: '10.12.2025, 11:25:00',
    action: 'Fallback',
    details: 'Attempting fallback to Email channel.',
    status: 'warning'
  },
  {
    id: 'log-2-4',
    transactionId: '2',
    documentNumber: 'RE-00156',
    documentType: 'Invoice',
    customer: 'Nestle',
    company: 'TechFlow Inc',
    timestamp: '10.12.2025, 11:25:05',
    action: 'Error',
    details: 'Email address missing for customer. Cannot fallback.',
    status: 'error',
    channel: 'Email'
  },
  {
    id: 'log-2-5',
    transactionId: '2',
    documentNumber: 'RE-00156',
    documentType: 'Invoice',
    customer: 'Nestle',
    company: 'TechFlow Inc',
    timestamp: '10.12.2025, 11:25:10',
    action: 'Failed',
    details: 'Transaction failed. No available channels.',
    status: 'error'
  },
  {
    id: 'log-3-1',
    transactionId: '3',
    documentNumber: 'RE-01253',
    documentType: 'Invoice',
    customer: 'Geberit AG',
    company: 'Global Industries',
    timestamp: '19.12.2025, 14:29:50',
    action: 'Initiated',
    details: 'Transaction initiated for invoice RE-01253.',
    status: 'info',
    channel: 'Email'
  },
  {
    id: 'log-3-2',
    transactionId: '3',
    documentNumber: 'RE-01253',
    documentType: 'Invoice',
    customer: 'Geberit AG',
    company: 'Global Industries',
    timestamp: '19.12.2025, 14:30:00',
    action: 'Sent',
    details: 'Invoice successfully sent via Email.',
    status: 'success',
    channel: 'Email'
  },
  {
    id: 'log-4-1',
    transactionId: '4',
    documentNumber: 'DN-44211',
    documentType: 'Delivery Note',
    customer: 'Sika Schweiz AG',
    company: 'Acme Corp',
    timestamp: '22.12.2025, 08:00:00',
    action: 'Initiated',
    details: 'Transaction initiated for delivery note DN-44211.',
    status: 'info',
    channel: 'eMail'
  },
  {
    id: 'log-4-2',
    transactionId: '4',
    documentNumber: 'DN-44211',
    documentType: 'Delivery Note',
    customer: 'Sika Schweiz AG',
    company: 'Acme Corp',
    timestamp: '22.12.2025, 08:00:05',
    action: 'Processing',
    details: 'Generating PDF attachment for delivery note.',
    status: 'info'
  },
  {
    id: 'log-4-3',
    transactionId: '4',
    documentNumber: 'DN-44211',
    documentType: 'Delivery Note',
    customer: 'Sika Schweiz AG',
    company: 'Acme Corp',
    timestamp: '22.12.2025, 08:01:10',
    action: 'Warning',
    details: 'PDF generation taking longer than expected.',
    status: 'warning'
  }
];
