
export interface CreditorOrder {
  id: string;
  orderNumber: string;
  orderDate: string;
  customer: string;
  title: string;
  sentDate: string;
  net: string;
  gross: string;
  status: 'ERROR' | 'DONE' | '';
  action: 'SEND' | 'SENT' | '';
}

export const creditorOrdersData: CreditorOrder[] = [
  {
    id: '1',
    orderNumber: 'AU-10074',
    orderDate: '23.07.2025',
    customer: 'Helvetia Versicherungen',
    title: 'Service Maintenance Q3',
    sentDate: '23.07.2025',
    net: '600.00',
    gross: '648.60',
    status: 'ERROR',
    action: 'SEND'
  },
  {
    id: '2',
    orderNumber: 'AU-10073',
    orderDate: '23.07.2025',
    customer: 'Swiss Life AG',
    title: 'Facility Management',
    sentDate: '23.07.2025',
    net: '1240.00',
    gross: '1340.45',
    status: 'DONE',
    action: 'SENT'
  },
  {
    id: '3',
    orderNumber: 'AU-10072',
    orderDate: '23.07.2025',
    customer: 'AXA Versicherungen AG',
    title: 'Consulting Hourly Fee',
    sentDate: '23.07.2025',
    net: '850.00',
    gross: '918.85',
    status: 'DONE',
    action: 'SENT'
  },
  {
    id: '4',
    orderNumber: 'AU-10071',
    orderDate: '23.07.2025',
    customer: 'Swisscom (Schweiz) AG',
    title: 'Connectivity Setup',
    sentDate: '23.07.2025',
    net: '450.00',
    gross: '486.45',
    status: 'DONE',
    action: 'SENT'
  },
  {
    id: '5',
    orderNumber: 'AU-10070',
    orderDate: '23.07.2025',
    customer: 'Zürcher Kantonalbank',
    title: 'Financial Audit Support',
    sentDate: '23.07.2025',
    net: '2200.00',
    gross: '2378.20',
    status: 'DONE',
    action: 'SENT'
  },
  {
    id: '6',
    orderNumber: 'AU-10069',
    orderDate: '23.07.2025',
    customer: 'SBB CFF FFS Cargo AG',
    title: 'Logistics Export',
    sentDate: '23.07.2025',
    net: '560.00',
    gross: '605.35',
    status: 'DONE',
    action: 'SENT'
  },
  {
    id: '7',
    orderNumber: 'AU-10068',
    orderDate: '23.07.2025',
    customer: 'Lonza AG',
    title: 'Laboratory Equipment',
    sentDate: '23.07.2025',
    net: '12400.00',
    gross: '13404.40',
    status: '',
    action: ''
  },
  {
    id: '8',
    orderNumber: 'AU-10067',
    orderDate: '23.07.2025',
    customer: 'Novartis Pharma AG',
    title: 'Standard Supply Batch',
    sentDate: '23.07.2025',
    net: '980.50',
    gross: '1059.90',
    status: '',
    action: ''
  },
  {
    id: '9',
    orderNumber: 'AU-10066',
    orderDate: '23.07.2025',
    customer: 'Geberit International AG',
    title: 'Project Component A',
    sentDate: '23.07.2025',
    net: '150.00',
    gross: '162.15',
    status: '',
    action: ''
  },
  {
    id: '10',
    orderNumber: 'AU-10065',
    orderDate: '23.07.2025',
    customer: 'Sika Schweiz AG',
    title: 'Materials Fulfillment',
    sentDate: '23.07.2025',
    net: '430.00',
    gross: '464.85',
    status: 'DONE',
    action: 'SENT'
  }
];
