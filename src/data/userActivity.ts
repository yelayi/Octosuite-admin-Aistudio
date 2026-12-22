
import { ChannelType } from '../types';

export type ActivityType = 'INVOICE' | 'ORDER' | 'LOGIN' | 'SETTINGS' | 'EXPORT';

export interface UserActivity {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  action: string;
  target: string;
  timestamp: string; // ISO string or display string
  type: ActivityType;
  status: 'SUCCESS' | 'FAILURE' | 'PENDING';
}

export const activityData: UserActivity[] = [
  {
    id: 'act_1',
    userId: 'u1',
    userName: 'Daniel Kohler',
    userAvatar: 'DK',
    action: 'Sent Invoice',
    target: 'RE-01253',
    timestamp: 'Just now',
    type: 'INVOICE',
    status: 'SUCCESS'
  },
  {
    id: 'act_2',
    userId: 'u2',
    userName: 'Sarah Jenkins',
    userAvatar: 'SJ',
    action: 'Exported Report',
    target: 'Q4 Financials',
    timestamp: '15 min ago',
    type: 'EXPORT',
    status: 'SUCCESS'
  },
  {
    id: 'act_3',
    userId: 'u4',
    userName: 'Elena Weber',
    userAvatar: 'EW',
    action: 'Failed Login',
    target: 'IP: 192.168.1.45',
    timestamp: '1 hour ago',
    type: 'LOGIN',
    status: 'FAILURE'
  },
  {
    id: 'act_4',
    userId: 'u1',
    userName: 'Daniel Kohler',
    userAvatar: 'DK',
    action: 'Updated Settings',
    target: 'eBill Channel Config',
    timestamp: '2 hours ago',
    type: 'SETTINGS',
    status: 'SUCCESS'
  },
  {
    id: 'act_5',
    userId: 'u1',
    userName: 'Daniel Kohler',
    userAvatar: 'DK',
    action: 'Sent Invoice',
    target: 'RE-01251',
    timestamp: '3 hours ago',
    type: 'INVOICE',
    status: 'SUCCESS'
  },
  {
    id: 'act_6',
    userId: 'u2',
    userName: 'Sarah Jenkins',
    userAvatar: 'SJ',
    action: 'Processed Order',
    target: 'PO-99210',
    timestamp: '5 hours ago',
    type: 'ORDER',
    status: 'SUCCESS'
  },
  {
    id: 'act_7',
    userId: 'u4',
    userName: 'Elena Weber',
    userAvatar: 'EW',
    action: 'Login',
    target: 'Web Client',
    timestamp: '09:00 AM',
    type: 'LOGIN',
    status: 'SUCCESS'
  },
  {
    id: 'act_8',
    userId: 'u2',
    userName: 'Sarah Jenkins',
    userAvatar: 'SJ',
    action: 'Bulk Upload',
    target: 'Creditor_List.csv',
    timestamp: 'Yesterday, 16:30',
    type: 'SETTINGS',
    status: 'SUCCESS'
  }
];

export const userStats = {
  activeUsersToday: 3,
  totalActionsToday: 45,
  mostActiveUser: {
    name: 'Daniel Kohler',
    count: 18
  }
};
