
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Table, Thead, Tbody, Tr, Th, Td, PageSkeleton } from '../components/UI';
import { 
  Activity, User, Check, AlertCircle, FileText, Settings, Download, Lock, TrendingUp 
} from '../components/Icons';
import { activityData, userStats, ActivityType } from '../data/userActivity';

const UserActivityDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'INVOICE': return <FileText size={16} />;
      case 'ORDER': return <FileText size={16} />;
      case 'LOGIN': return <Lock size={16} />;
      case 'SETTINGS': return <Settings size={16} />;
      case 'EXPORT': return <Download size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'FAILURE': return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-8 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="User Activity" 
        breadcrumbs={[{ label: 'Settings' }, { label: 'Users' }, { label: 'Activity' }]}
        onBack={() => navigate('/settings/users')}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Active Users (24h)</p>
            <h3 className="text-3xl font-black text-brand-dark dark:text-white mt-1">{userStats.activeUsersToday}</h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
            <User size={24} />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Total Actions (Today)</p>
            <h3 className="text-3xl font-black text-brand-dark dark:text-white mt-1">{userStats.totalActionsToday}</h3>
          </div>
          <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
            <Activity size={24} />
          </div>
        </Card>

        <Card className="p-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Top Contributor</p>
            <h3 className="text-xl font-bold text-brand-dark dark:text-white mt-1">{userStats.mostActiveUser.name}</h3>
            <span className="text-xs text-gray-400 font-medium">{userStats.mostActiveUser.count} actions</span>
          </div>
          <div className="w-12 h-12 bg-brand-light dark:bg-[#262626] rounded-full flex items-center justify-center text-brand-dark dark:text-white font-bold border border-gray-200 dark:border-[#333]">
            DK
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        
        {/* Activity Feed */}
        <div className="xl:col-span-2 space-y-6">
          <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-[#333] flex items-center justify-between bg-white dark:bg-[#161616]">
               <h3 className="text-sm font-bold text-brand-dark dark:text-white">Recent Activity Log</h3>
               <button className="text-[10px] font-bold text-brand-medium hover:text-brand-dark transition-colors">View All</button>
            </div>
            
            <Table>
              <Thead>
                <Tr isHeader>
                  <Th>User</Th>
                  <Th>Action</Th>
                  <Th>Target</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Time</Th>
                </Tr>
              </Thead>
              <Tbody>
                {activityData.map((act) => (
                  <Tr key={act.id} className="hover:bg-gray-50 dark:hover:bg-[#1A1A1A]">
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-[10px] font-bold text-brand-dark dark:text-white">
                          {act.userAvatar}
                        </div>
                        <span className="text-sm font-bold text-[#161616] dark:text-white">{act.userName}</span>
                      </div>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400">{getActivityIcon(act.type)}</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{act.action}</span>
                      </div>
                    </Td>
                    <Td className="text-gray-500 dark:text-gray-400 font-mono text-xs">{act.target}</Td>
                    <Td>
                      <span className={`px-2 py-1 rounded text-[9px] font-bold flex items-center gap-1 w-fit ${getStatusColor(act.status)}`}>
                        {act.status === 'SUCCESS' ? <Check size={10} strokeWidth={4} /> : <AlertCircle size={10} strokeWidth={4} />}
                        {act.status}
                      </span>
                    </Td>
                    <Td className="text-right text-xs text-gray-400 font-medium">
                      {act.timestamp}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Card>
        </div>

        {/* Analytics / Distribution */}
        <div className="space-y-6">
           <Card className="p-6">
              <div className="flex items-center gap-2 mb-6">
                 <TrendingUp size={18} className="text-brand-medium" />
                 <h3 className="text-sm font-bold text-brand-dark dark:text-white">Action Distribution</h3>
              </div>
              
              <div className="space-y-6">
                 {/* Invoice Actions */}
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Invoices Sent</span>
                       <span className="text-sm font-bold text-brand-dark dark:text-white">65%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                       <div className="h-full bg-brand-medium w-[65%] rounded-full" />
                    </div>
                 </div>

                 {/* System Config */}
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-bold text-gray-500 dark:text-gray-400">System Config</span>
                       <span className="text-sm font-bold text-brand-dark dark:text-white">15%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                       <div className="h-full bg-blue-500 w-[15%] rounded-full" />
                    </div>
                 </div>

                 {/* Logins */}
                 <div>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Logins</span>
                       <span className="text-sm font-bold text-brand-dark dark:text-white">20%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                       <div className="h-full bg-purple-500 w-[20%] rounded-full" />
                    </div>
                 </div>
              </div>

              <div className="mt-8 p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded border border-gray-100 dark:border-[#333]">
                 <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                    <strong>Insight:</strong> Most user activity occurs between 08:00 and 11:00 AM on Tuesdays.
                 </p>
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default UserActivityDashboard;
