
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageHeader, Card, Button } from '../../components/UI';
import { Mail, Shield } from '../../components/Icons';
import { invoiceData } from '../../data/invoices';
import { usersData } from '../../data/users';
import { useTranslation } from '../../contexts/LanguageContext';

const UserDetail: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const user = usersData.find(u => u.id === userId);
  
  if (!user) {
    return <div className="p-10">User not found</div>;
  }

  const handleEdit = () => {
    navigate('/settings/organization?tab=USERS', { state: { editUser: user } });
  };

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title={user.name}
        breadcrumbs={[{ label: 'Settings' }, { label: 'Users' }, { label: user.name }]}
        onBack={() => navigate('/settings/organization?tab=USERS')}
        actions={
          <Button variant="outline" size="sm" onClick={handleEdit}>Edit Profile</Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-6">
           <Card className="p-8 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-2xl font-bold text-brand-dark dark:text-white mb-4 border-4 border-white dark:border-[#111111] shadow-lg">
                 {user.avatarInitials}
              </div>
              <h2 className="text-xl font-bold text-brand-dark dark:text-white">{user.name}</h2>
              <div className="flex items-center gap-2 mt-1 text-gray-500 dark:text-gray-400">
                 <Mail size={12} />
                 <span className="text-xs font-medium">{user.email}</span>
              </div>
              
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                 <span className="px-3 py-1 rounded-full bg-brand-light dark:bg-[#262626] text-brand-dark dark:text-white text-[10px] font-bold flex items-center gap-2">
                    <Shield size={10} /> {user.role}
                 </span>
                 <span className={`px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2 ${
                    user.status === 'Active' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-gray-100 text-gray-600'
                 }`}>
                    {user.status}
                 </span>
              </div>
           </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
           <Card className="p-6 space-y-6 lg:h-full">
              <div>
                 <h3 className="text-xs font-black text-gray-500 mb-6">User Information</h3>
                 
                 <div className="space-y-4">
                    <div>
                       <label className="block text-xs font-bold text-gray-500 mb-1">Full name</label>
                       <div className="h-10 w-full bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#333] rounded-lg text-sm px-3 flex items-center text-brand-dark dark:text-white">
                          {user.name}
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 mb-1">Email address</label>
                       <div className="h-10 w-full bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#333] rounded-lg text-sm px-3 flex items-center text-brand-dark dark:text-white">
                          {user.email}
                       </div>
                    </div>
                    <div>
                       <label className="block text-xs font-bold text-gray-500 mb-1">Role</label>
                       <div className="h-10 w-full bg-gray-50 dark:bg-[#111111] border border-gray-200 dark:border-[#333] rounded-lg text-sm px-3 flex items-center text-brand-dark dark:text-white">
                          {user.role}
                       </div>
                    </div>
                 </div>
              </div>

               <div className="pt-6 mt-8 border-t border-gray-100 dark:border-[#333]">
                  <h3 className="text-xs font-black text-gray-500 mb-6">User Activity Hub</h3>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                     <div className="bg-gray-50 dark:bg-[#111111] p-4 rounded-lg border border-gray-100 dark:border-[#333]">
                        <div className="text-[10px] font-bold text-gray-400 mb-1">Total Assigned</div>
                        <div className="text-2xl font-black text-brand-dark dark:text-white">
                           {invoiceData.filter(i => i.assignedTo === user.id).length}
                        </div>
                     </div>
                     <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-lg border border-green-100 dark:border-green-900/30">
                        <div className="text-[10px] font-bold text-green-600 dark:text-green-500 mb-1">Completed</div>
                        <div className="text-2xl font-black text-green-700 dark:text-green-400">
                           {invoiceData.filter(i => i.assignedTo === user.id && i.status === 'completed').length}
                        </div>
                     </div>
                     <div className="bg-red-50 dark:bg-red-900/10 p-4 rounded-lg border border-red-100 dark:border-red-900/30">
                        <div className="text-[10px] font-bold text-red-600 dark:text-red-500 mb-1">Rejected/Failed</div>
                        <div className="text-2xl font-black text-red-700 dark:text-red-400">
                           {invoiceData.filter(i => i.assignedTo === user.id && (i.status === 'rejected' || i.status === 'failed')).length}
                        </div>
                     </div>
                     <div className="bg-yellow-50 dark:bg-yellow-900/10 p-4 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                        <div className="text-[10px] font-bold text-yellow-600 dark:text-yellow-500 mb-1">Pending</div>
                        <div className="text-2xl font-black text-yellow-700 dark:text-yellow-400">
                           {invoiceData.filter(i => i.assignedTo === user.id && (i.status !== 'completed' && i.status !== 'rejected' && i.status !== 'failed')).length}
                        </div>
                     </div>
                  </div>
               </div>
           </Card>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
