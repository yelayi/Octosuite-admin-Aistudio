
import { ChannelType } from '../types';

export interface Company {
  id: string;
  name: string;
  sector: string;
  uid: string; // Enterprise ID
  gln?: string;
  address: string;
  zip: string;
  city: string;
  country: string;
  contactEmail: string;
  website?: string;
  status: 'Active' | 'Inactive' | 'Onboarding';
  logo: string;
  transactionCount: number;
  automateProcess?: boolean; // Global automation setting
  automatedChannelFallback?: boolean; // Automated channel fallback setting
  avoidDuplicateFiles?: boolean; // Avoid duplicate files setting
  channels: {
    type: ChannelType;
    status: 'Active' | 'Inactive' | 'Pending';
    identifier?: string; // eBill Account ID or similar
    priority?: number;
  }[];
  inboundChannels?: {
    type: ChannelType;
    status: 'Active' | 'Inactive' | 'Pending';
    identifier?: string;
  }[];
}

export const companiesData: Company[] = [
  {
    id: 'c1',
    name: 'Geberit AG',
    sector: 'Manufacturing',
    uid: 'CHE-101.234.567',
    gln: '7601000000000',
    address: 'Schachenstrasse 77',
    zip: '8645',
    city: 'Jona',
    country: 'CH',
    contactEmail: 'invoice.ch@geberit.com',
    website: 'www.geberit.com',
    status: 'Active',
    logo: 'GB',
    transactionCount: 12450,
    automateProcess: true,
    avoidDuplicateFiles: true,
    channels: [
      { type: ChannelType.EBILL, status: 'Inactive' },
      { type: ChannelType.EMAIL, status: 'Active', identifier: 'invoice.ch@geberit.com' },
      { type: ChannelType.PRINT, status: 'Active' }
    ],
    inboundChannels: [
      { type: ChannelType.SFTP, status: 'Active', identifier: 'sftp.geberit.com' },
      { type: ChannelType.API, status: 'Active', identifier: 'api.geberit.com/v1' }
    ]
  },
  {
    id: 'c2',
    name: 'Sika Schweiz AG',
    sector: 'Chemicals',
    uid: 'CHE-222.333.444',
    address: 'Tüffenwies 16',
    zip: '8048',
    city: 'Zürich',
    country: 'CH',
    contactEmail: 'finance@ch.sika.com',
    website: 'www.sika.com',
    status: 'Active',
    logo: 'SK',
    transactionCount: 8920,
    automateProcess: false,
    avoidDuplicateFiles: true,
    channels: [
      { type: ChannelType.EBILL, status: 'Inactive' },
      { type: ChannelType.EMAIL, status: 'Active' },
      { type: ChannelType.PRINT, status: 'Inactive' }
    ],
    inboundChannels: [
      { type: ChannelType.SFTP, status: 'Active', identifier: 'sftp.sika.com' }
    ]
  },
  {
    id: 'c3',
    name: 'Lonza AG',
    sector: 'Pharma',
    uid: 'CHE-333.444.555',
    address: 'Münchensteinerstrasse 38',
    zip: '4002',
    city: 'Basel',
    country: 'CH',
    contactEmail: 'ap.ch@lonza.com',
    status: 'Active',
    logo: 'LZ',
    transactionCount: 15600,
    automateProcess: true,
    avoidDuplicateFiles: true,
    channels: [
      { type: ChannelType.EBILL, status: 'Active' },
      { type: ChannelType.EMAIL, status: 'Inactive' },
      { type: ChannelType.PRINT, status: 'Inactive' }
    ],
    inboundChannels: [
      { type: ChannelType.API, status: 'Active', identifier: 'erp-connect.lonza.com' },
      { type: ChannelType.EMAIL, status: 'Active', identifier: 'inbound@lonza.com' }
    ]
  },
  {
    id: 'c4',
    name: 'Swisscom (Schweiz) AG',
    sector: 'Telecommunications',
    uid: 'CHE-111.222.333',
    address: 'Alte Tiefenaustrasse 6',
    zip: '3050',
    city: 'Bern',
    country: 'CH',
    contactEmail: 'billing@swisscom.com',
    status: 'Active',
    logo: 'SC',
    transactionCount: 42100,
    automateProcess: true,
    avoidDuplicateFiles: true,
    channels: [
      { type: ChannelType.EBILL, status: 'Active' },
      { type: ChannelType.EMAIL, status: 'Active' },
      { type: ChannelType.PRINT, status: 'Active' }
    ],
    inboundChannels: [
      { type: ChannelType.SFTP, status: 'Active' },
      { type: ChannelType.API, status: 'Active' }
    ]
  },
  {
    id: 'c5',
    name: 'Migros-Genossenschafts-Bund',
    sector: 'Retail',
    uid: 'CHE-999.888.777',
    address: 'Limmatstrasse 152',
    zip: '8005',
    city: 'Zürich',
    country: 'CH',
    contactEmail: 'invoice-center@mgb.ch',
    status: 'Onboarding',
    logo: 'MG',
    transactionCount: 210,
    automateProcess: false,
    avoidDuplicateFiles: true,
    channels: [
      { type: ChannelType.EMAIL, status: 'Active' },
      { type: ChannelType.EBILL, status: 'Inactive' },
      { type: ChannelType.PRINT, status: 'Active' }
    ],
    inboundChannels: [
      { type: ChannelType.SFTP, status: 'Pending' }
    ]
  }
];

export const companyUsersData = [
  { id: 'u1', companyId: 'c1', name: 'Hans Müller', email: 'hans.mueller@geberit.com', role: 'Admin', lastLogin: '2025-12-20' },
  { id: 'u2', companyId: 'c1', name: 'Petra Schmidt', email: 'petra.schmidt@geberit.com', role: 'Viewer', lastLogin: '2025-12-18' },
  { id: 'u3', companyId: 'c2', name: 'Marco Rossi', email: 'rossi.marco@ch.sika.com', role: 'Admin', lastLogin: '2025-12-22' },
  { id: 'u4', companyId: 'c3', name: 'Julia Weber', email: 'julia.weber@lonza.com', role: 'Accountant', lastLogin: '2025-12-23' },
  { id: 'u5', companyId: 'c4', name: 'Thomas Keller', email: 't.keller@swisscom.com', role: 'Admin', lastLogin: '2025-12-21' },
];
