import { ChannelType } from '../types';

export interface CreditorInvoice {
    id: string;
  number: string;
  customer: string;
  title: string;
  dueBy: string;
  net: string;
  gross: string;
  status: 'All' | 'Sent' | 'Failed';
  channel: ChannelType;
  updatedAt: string;
}

export const creditorInvoiceData: CreditorInvoice[] = [
  {
    id: '1',
    number: 'RE-00251',
    customer: 'IOM_IND_RTM',
    title: '-',
    dueBy: '-',
    net: '1.00',
    gross: '1.10',
    status: 'All',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '2',
    number: 'RE-00249',
    customer: 'Swiss Telecom AG',
    title: 'Monthly Fiber Subscription',
    dueBy: '30.12.2025',
    net: '145.00',
    gross: '156.60',
    status: 'Sent',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '3',
    number: 'RE-00248',
    customer: 'Office Depot ZRH',
    title: 'Paper & Stationery Q4',
    dueBy: '05.01.2026',
    net: '120.50',
    gross: '130.15',
    status: 'Failed',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '4',
    number: 'RE-00247',
    customer: 'AWS Cloud Services',
    title: 'Hosting Dec 2025',
    dueBy: '15.01.2026',
    net: '2,450.00',
    gross: '2,646.00',
    status: 'Sent',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '5',
    number: 'RE-00246',
    customer: 'CleanPro Basel',
    title: 'Facility Management Nov',
    dueBy: '20.12.2025',
    net: '850.00',
    gross: '918.00',
    status: 'All',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '6',
    number: 'RE-00245',
    customer: 'Legal Partners GVA',
    title: 'Patent Filing Fees',
    dueBy: '01.02.2026',
    net: '4,200.00',
    gross: '4,536.00',
    status: 'All',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '7',
    number: 'RE-00244',
    customer: 'Swiss Post',
    title: 'Bulk Mailing - Campaign X',
    dueBy: '10.01.2026',
    net: '340.20',
    gross: '367.42',
    status: 'Failed',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '8',
    number: 'RE-00243',
    customer: 'Zurich Insurance',
    title: 'Annual Liability Premium',
    dueBy: '30.01.2026',
    net: '12,500.00',
    gross: '13,500.00',
    status: 'Sent',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '9',
    number: 'RE-00242',
    customer: 'Starbucks Office',
    title: 'Coffee Beans Supply',
    dueBy: '15.12.2025',
    net: '85.60',
    gross: '92.45',
    status: 'All',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '10',
    number: 'RE-00241',
    customer: 'Apple Store Business',
    title: 'MacBook Pro Upgrade x2',
    dueBy: '05.01.2026',
    net: '5,600.00',
    gross: '6,048.00',
    status: 'Sent',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '11',
    number: 'RE-00240',
    customer: 'Global Logistics',
    title: 'Customs Clearance ZRH',
    dueBy: '28.12.2025',
    net: '245.00',
    gross: '264.60',
    status: 'All',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  },
  {
    id: '12',
    number: 'RE-00239',
    customer: 'EWZ Electricity',
    title: 'Main Hub Consumption',
    dueBy: '20.01.2026',
    net: '1,120.40',
    gross: '1,210.05',
    status: 'Sent',
    updatedAt: '19.12.2025, 14:30:00',
    channel: ChannelType.EMAIL
  }
];