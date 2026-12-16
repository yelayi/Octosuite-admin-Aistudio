export interface EdiConnection {
  id: string;
  name: string;
  email: string;
  direction: 'SEND' | 'RECEIVE';
  type: string;
}

export const ediConnectionData: EdiConnection[] = [
  {
    id: '17298',
    name: 'Logistics Hub Zurich AG',
    email: 'edi-gateway@logistics-hub.ch',
    direction: 'SEND',
    type: 'INVOICE'
  },
  {
    id: '15939',
    name: 'Swiss Retail Solutions',
    email: '-',
    direction: 'SEND',
    type: 'DISPATCHNOTIFICATION'
  },
  {
    id: '15936',
    name: 'Global Supply Chain GVA',
    email: 'operations@globalsupply.com',
    direction: 'SEND',
    type: 'ORDER'
  },
  {
    id: '15932',
    name: 'Alpine Manufacturing Hub',
    email: 'billing@alpine-manufacturing.ch',
    direction: 'SEND',
    type: 'INVOICE'
  },
  {
    id: '14621',
    name: 'Nordic Distribution EDI',
    email: 'distribution@nordic-network.eu',
    direction: 'RECEIVE',
    type: 'INVOICE'
  }
];