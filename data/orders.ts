
import { ChannelType } from '../types';

export interface OrderData {
    id: string;
  orderNumber: string;
  date: string;
  customer: string;
  netAmount: string | number;
  grossAmount: string | number;
  status: 'DONE';
  action: 'IMPORTED';
  channel: ChannelType;
}

export const ordersData: OrderData[] = [
  {
    id: '1',
    orderNumber: 'AU-00385',
    date: '03.09.2025',
    customer: 'Swisscom (Schweiz) AG',
    netAmount: '1031.60',
    grossAmount: '1115.15',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '2',
    orderNumber: 'AU-00348',
    date: '23.04.2025',
    customer: 'Zürcher Kantonalbank',
    netAmount: '377.40',
    grossAmount: '407.95',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '3',
    orderNumber: 'AU-00349',
    date: '22.04.2025',
    customer: 'Post CH AG',
    netAmount: '1240.00',
    grossAmount: '1340.45',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '4',
    orderNumber: 'AU-00330',
    date: '22.01.2025',
    customer: 'Coop Genossenschaft',
    netAmount: '372.25',
    grossAmount: '402.40',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '5',
    orderNumber: 'AU-00306',
    date: '08.11.2024',
    customer: 'Migros-Genossenschafts-Bund',
    netAmount: '5420.00',
    grossAmount: '5859.00',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '6',
    orderNumber: 'AU-00305',
    date: '08.11.2024',
    customer: 'Nestlé SA',
    netAmount: '890.50',
    grossAmount: '962.65',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '7',
    orderNumber: 'AU-00340',
    date: '06.11.2024',
    customer: 'SBB CFF FFS AG',
    netAmount: '215.00',
    grossAmount: '232.40',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '8',
    orderNumber: 'AU-00341',
    date: '06.11.2024',
    customer: 'ABB Schweiz AG',
    netAmount: '12500.00',
    grossAmount: '13512.50',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '9',
    orderNumber: 'AU-00342',
    date: '06.11.2024',
    customer: 'Holcim (Schweiz) AG',
    netAmount: '3420.15',
    grossAmount: '3697.20',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  },
  {
    id: '10',
    orderNumber: 'AU-00343',
    date: '06.11.2024',
    customer: 'Roche Holding AG',
    netAmount: '980.00',
    grossAmount: '1059.40',
    status: 'DONE',
    action: 'IMPORTED',
    channel: ChannelType.API
  }
];
