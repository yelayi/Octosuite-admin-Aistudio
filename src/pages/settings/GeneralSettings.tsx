
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader, Card, Button, Input, Select, Table, Thead, Tbody, Tr, Th, Td, CustomSelect, Toggle } from '../../components/UI';
import { 
  User, Globe, Plus, Search, Shield, Check, X, MoreHorizontal, ArrowUpRight, 
  Trash2, Activity as ActivityIcon, FileText, Settings, Download, Lock, AlertCircle, TrendingUp, MapPin, Mail, Zap, RefreshCw, Info
} from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useToast } from '../../contexts/ToastContext';
import { useLogs } from '../../contexts/LogsContext';
import { useAuth } from '../../contexts/AuthContext';
import { usersData, User as UserType } from '../../data/users';
import { activityData, userStats, ActivityType } from '../../data/userActivity';
import { usageData } from '../../data/usage';
import { ChannelType } from '../../types';
import { BrandLogo } from '../../components/BrandLogo';
import { ConfirmModal } from '../../components/ConfirmModal';
import { UsersDirectory } from '../../wc/sections/UsersDirectory';
import { directoryUsers, DEFAULT_ENTITY_ID } from '../../wc/adapters';
import { DsButton, IconButton, Tabs } from '../../wc/ds';
import { getWcDesignSystem } from '../../wc/core';

const GeneralSettings: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccessModal } = useToast();
  const { addSettingsLog } = useLogs();
  const { user } = useAuth();
  
  // Tab State
  const queryParams = new URLSearchParams(location.search);
  const initialTab = queryParams.get('tab') || 'OVERVIEW';
  const [activeTab, setActiveTab] = useState(initialTab);

  const goBack = () => navigate('/dashboard');

  // --- CHANNELS TAB STATE ---
  const [channels, setChannels] = useState({
    inbound: [
      { type: ChannelType.SFTP, status: 'Active', identifier: 'sftp.octosuite.com' },
      { type: ChannelType.API, status: 'Active', identifier: 'api.octosuite.com/v1' },
      { type: ChannelType.EMAIL, status: 'Active', identifier: 'inbound@octosuite.com' }
    ],
    outbound: [
      { type: ChannelType.EBILL, status: 'Active', identifier: '41010000000000000' },
      { type: ChannelType.EMAIL, status: 'Active', identifier: 'invoice@octosuite.com' },
      { type: ChannelType.PRINT, status: 'Inactive', identifier: '' }
    ]
  });

  const [pendingChannelToggle, setPendingChannelToggle] = useState<{
    category: 'inbound' | 'outbound';
    type: ChannelType;
    currentStatus: string;
  } | null>(null);

  const requestToggleChannel = (category: 'inbound' | 'outbound', channel: { type: ChannelType, status: string }) => {
    setPendingChannelToggle({ category, type: channel.type, currentStatus: channel.status });
  };

  const confirmToggleChannel = () => {
    if (pendingChannelToggle) {
      const isDeactivating = pendingChannelToggle.currentStatus === 'Active';
      setChannels(prev => ({
        ...prev,
        [pendingChannelToggle.category]: prev[pendingChannelToggle.category].map(c => 
          c.type === pendingChannelToggle.type ? { ...c, status: isDeactivating ? 'Inactive' : 'Active' } : c
        )
      }));
      addSettingsLog({
        user: user?.name || 'Admin User',
        company: 'iomarket AG',
        category: 'Channel Configuration',
        action: isDeactivating ? 'Deactivated' : 'Activated',
        title: `${pendingChannelToggle.type} · ${isDeactivating ? 'Inactivated' : 'Activated'}`,
        details: `${pendingChannelToggle.category} channel ${pendingChannelToggle.type} ${isDeactivating ? 'inactivated' : 'activated'}.`,
        status: isDeactivating ? 'warning' : 'success',
        targetPath: '/settings/organization?tab=CHANNELS',
        notify: isDeactivating,
      });
      setPendingChannelToggle(null);
      showSuccessModal(
        isDeactivating ? "Channel Inactivated" : "Channel Activated",
        isDeactivating 
          ? "The channel has been inactivated successfully." 
          : "The channel has been activated successfully."
      );
    }
  };

  const [automateProcess, setAutomateProcess] = useState(true);
  const [automatedChannelFallback, setAutomatedChannelFallback] = useState(false);
  const [avoidDuplicateFiles, setAvoidDuplicateFiles] = useState(true);
  const [enablePriorityChange, setEnablePriorityChange] = useState(false);

  const [dragOverChannel, setDragOverChannel] = useState<ChannelType | null>(null);
  const [draggedChannel, setDraggedChannel] = useState<ChannelType | null>(null);
  const [pendingPriorityChange, setPendingPriorityChange] = useState<{ draggedIdx: number, targetIdx: number, draggedChannel: ChannelType } | null>(null);

  const handleDragStart = (e: React.DragEvent, channelType: ChannelType) => {
    if (!enablePriorityChange) {
      e.preventDefault();
      return;
    }
    setDraggedChannel(channelType);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', channelType);
    if (e.target instanceof HTMLElement) {
       e.target.style.opacity = '0.4';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    setDraggedChannel(null);
    setDragOverChannel(null);
    if (e.target instanceof HTMLElement) {
       e.target.style.opacity = '1';
    }
  };

  const handleDragOver = (e: React.DragEvent, channelType: ChannelType) => {
    e.preventDefault();
    e.stopPropagation();
    if (!enablePriorityChange) return;
    e.dataTransfer.dropEffect = 'move';
    if (dragOverChannel !== channelType) {
       setDragOverChannel(channelType);
    }
  };

  const handleDrop = (e: React.DragEvent, targetChannelType: ChannelType) => {
    e.preventDefault();
    e.stopPropagation();
    if (!enablePriorityChange) return;
    const droppedChannelType = (e.dataTransfer.getData('text/plain') || draggedChannel) as ChannelType;
    if (droppedChannelType && droppedChannelType !== targetChannelType) {
      const draggedIdx = channels.outbound.findIndex(c => c.type === droppedChannelType);
      const targetIdx = channels.outbound.findIndex(c => c.type === targetChannelType);
      
      if (draggedIdx !== -1 && targetIdx !== -1) {
        setPendingPriorityChange({ draggedIdx, targetIdx, draggedChannel: droppedChannelType });
      }
    }
    setDragOverChannel(null);
    setDraggedChannel(null);
  };

  const confirmPriorityChange = () => {
    if (!pendingPriorityChange) return;
    
    setChannels(prev => {
      const outbound = [...prev.outbound];
      const { draggedIdx, targetIdx } = pendingPriorityChange;
      const [draggedItem] = outbound.splice(draggedIdx, 1);
      outbound.splice(targetIdx, 0, draggedItem);
      return { ...prev, outbound };
    });

    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'Channel Configuration',
      action: 'Updated',
      title: `Channel Priority · ${pendingPriorityChange.draggedChannel}`,
      details: `Moved ${pendingPriorityChange.draggedChannel} outbound channel priority to position ${pendingPriorityChange.targetIdx + 1}.`,
      status: 'success',
      targetPath: '/settings/organization?tab=CHANNELS',
      notify: false,
    });
    
    setPendingPriorityChange(null);
    showSuccessModal('Operation successful', 'Channel priority has been updated.');
  };

  // --- USERS TAB STATE ---
  const [userSearchTerm, setUserSearchTerm] = useState('');
  const [isUserEditMode, setIsUserEditMode] = useState(false);
  const [userView, setUserView] = useState<'LIST' | 'FORM'>('LIST');
  const [userFormData, setUserFormData] = useState<Partial<UserType>>({
    name: '',
    email: '',
    role: 'Viewer',
    status: 'Active',
    authorizedChannels: []
  });

  useEffect(() => {
    if (location.state && location.state.editUser) {
      setUserFormData(location.state.editUser);
      setIsUserEditMode(true);
      setUserView('FORM');
      setActiveTab('USERS');
    }
  }, [location]);

  const filteredUsers = useMemo(() => {
    return usersData.filter(user => 
        user.name.toLowerCase().includes(userSearchTerm.toLowerCase()) || 
        user.email.toLowerCase().includes(userSearchTerm.toLowerCase())
    );
  }, [userSearchTerm]);

  const handleUserChannelToggle = (channel: ChannelType) => {
    const current = userFormData.authorizedChannels || [];
    if (current.includes(channel)) {
      setUserFormData({ ...userFormData, authorizedChannels: current.filter(c => c !== channel) });
    } else {
      setUserFormData({ ...userFormData, authorizedChannels: [...current, channel] });
    }
  };

  const handleUserSave = () => {
    const targetName = userFormData.name?.trim() || userFormData.email?.trim() || 'User';
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'User Management',
      action: isUserEditMode ? 'Updated' : 'Created',
      title: `User ${isUserEditMode ? 'Updated' : 'Created'} · ${targetName}`,
      details: `${isUserEditMode ? 'Updated' : 'Created'} user account ${userFormData.email || targetName} (${userFormData.role || 'Viewer'}).`,
      status: 'success',
      targetPath: '/settings/organization?tab=USERS',
      notify: false,
    });
    showSuccessModal(
      isUserEditMode ? 'User Updated' : 'User Created',
      `User account for ${targetName} has been ${isUserEditMode ? 'updated' : 'created'}.`
    );
    handleUserCancel();
  };

  const handleUserCancel = () => {
    setUserView('LIST');
    setIsUserEditMode(false);
    setUserFormData({
        name: '',
        email: '',
        role: 'Viewer',
        status: 'Active',
        authorizedChannels: []
    });
    // Clear navigation state
    if (location.state?.editUser) {
        navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  };

  // --- ACTIVITY TAB HELPERS ---
  const getActivityIcon = (type: ActivityType) => {
    switch (type) {
      case 'INVOICE': return <FileText size={16} />;
      case 'ORDER': return <FileText size={16} />;
      case 'LOGIN': return <Lock size={16} />;
      case 'SETTINGS': return <Settings size={16} />;
      case 'EXPORT': return <Download size={16} />;
      default: return <ActivityIcon size={16} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SUCCESS': return 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400';
      case 'FAILURE': return 'text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  // --- RENDER FUNCTIONS ---

  const renderOverview = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Organization Details Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <Card className="p-8 space-y-6">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-xl font-bold text-brand-dark dark:text-white shadow-sm">
                  IO
               </div>
               <div>
                  <h2 className="text-lg font-bold text-brand-dark dark:text-white">iomarket AG</h2>
                  <p className="text-xs text-gray-500 font-medium">Technology & Services</p>
               </div>
            </div>
            
            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-[#333]">
               <div className="flex items-center gap-3 text-sm">
                  <Shield size={16} className="text-brand-medium" />
                  <span className="text-gray-600 dark:text-gray-300 font-mono">CHE-109.324.992</span>
               </div>
               <div className="flex items-center gap-3 text-sm">
                  <span className="w-4 flex justify-center text-[10px] font-bold text-brand-medium">GLN</span>
                  <span className="text-gray-600 dark:text-gray-300 font-mono">7601000000000</span>
               </div>
               <div className="flex items-center gap-3 text-sm">
                  <Globe size={16} className="text-brand-medium" />
                  <a href="https://www.io-market.com" target="_blank" rel="noreferrer" className="text-brand-dark dark:text-white hover:underline">www.io-market.com</a>
               </div>
            </div>
         </Card>

         <Card className="p-8 space-y-6">
            <h3 className="text-xs font-bold text-brand-dark dark:text-white mb-4 flex items-center gap-2">
               <MapPin size={16} /> {t('location_contact')}
            </h3>
            <div className="space-y-1">
               <p className="text-sm text-gray-700 dark:text-gray-200">Bahnhofstrasse 22</p>
               <p className="text-sm text-gray-700 dark:text-gray-200">9470 Buchs SG</p>
               <p className="text-sm text-gray-700 dark:text-gray-200">Switzerland</p>
            </div>
            <div className="pt-4 mt-4 border-t border-gray-100 dark:border-[#333]">
               <p className="text-xs font-bold text-gray-400 mb-1">{t('primary_contact')}</p>
               <div className="flex items-center gap-2">
                  <Mail size={14} className="text-brand-medium" />
                  <span className="text-sm font-medium text-brand-dark dark:text-white">info@io-market.com</span>
               </div>
            </div>
         </Card>

         <Card className="p-8 flex flex-col justify-between">
            <div>
               <h3 className="text-xs font-bold text-brand-dark dark:text-white mb-6">{t('key_metrics')}</h3>
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-[6px] border border-gray-100 dark:border-[#333]">
                     <p className="text-[10px] text-gray-400 font-bold">{t('total_invoices')}</p>
                     <p className="text-2xl font-bold text-brand-dark dark:text-white mt-1">{usageData.txe.total.toLocaleString()}</p>
                  </div>
                  <div className="p-4 bg-gray-50 dark:bg-[#1A1A1A] rounded-[6px] border border-gray-100 dark:border-[#333]">
                     <p className="text-[10px] text-gray-400 font-bold">{t('users')}</p>
                     <p className="text-2xl font-bold text-brand-dark dark:text-white mt-1">{usersData.length}</p>
                  </div>
               </div>
            </div>
            <div className="mt-6">
               <div className="text-[10px] font-bold text-gray-400 mb-2">{t('active_channels')}</div>
               <div className="flex gap-2">
                  {[ChannelType.EBILL, ChannelType.EMAIL, ChannelType.EDI, ChannelType.PRINT].map(type => (
                     <div key={type} className="w-8 h-8 rounded-full border border-gray-200 dark:border-[#333] flex items-center justify-center bg-white dark:bg-[#262626]" title={type}>
                        <BrandLogo type={type} size={20} />
                     </div>
                  ))}
               </div>
            </div>
         </Card>
      </div>
    </div>
  );

  const renderChannels = () => (
    <div className="grid grid-cols-1 gap-12 animate-in fade-in duration-300">
       {/* Inbound Section */}
       <div>
          <h4 className="text-xs font-bold text-gray-500 mb-6 flex items-center gap-2">
             {t('inbound_channels')} <div className="h-px flex-1 bg-gray-200 dark:bg-[#333]"></div>
          </h4>
          <div className="flex flex-col gap-2">
              {channels.inbound.map((channel, i) => (
                  <div 
                      key={i} 
                      className={`flex rounded-lg overflow-hidden border transition-all duration-200 ${
                          channel.status === 'Active' ? 'border-gray-200 dark:border-[#333] opacity-100' : 'border-gray-200 dark:border-[#333] opacity-60'
                      }`}
                  >
                      <div className="w-16 bg-gray-100 dark:bg-[#1a1a1a] flex items-center justify-center shrink-0 border-r border-gray-200 dark:border-[#333]">
                          <div className="flex items-center justify-center w-10 h-10 rounded overflow-hidden">
                              <BrandLogo type={channel.type} size={40} />
                          </div>
                      </div>
                      <div className="flex-1 bg-white dark:bg-[#111111] p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                              <div>
                                  <h4 className="font-bold text-brand-dark dark:text-white text-base leading-none mb-1">{channel.type}</h4>
                                  {channel.identifier && (
                                    <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400 mt-0.5 bg-gray-50 dark:bg-[#262626] px-1.5 py-0.5 rounded border border-gray-100 dark:border-[#333] w-fit">{channel.identifier}</p>
                                  )}
                              </div>
                          </div>
                          <div className="flex items-center gap-4">
                              <Toggle 
                                label={channel.status} 
                                enabled={channel.status === 'Active'} 
                                onChange={() => requestToggleChannel('inbound', channel)} 
                              />
                          </div>
                      </div>
                  </div>
              ))}
          </div>
       </div>

       {/* Outbound Section */}
       <div>
          <div className="flex items-center justify-between mb-6">
            <h4 className="text-xs font-bold text-brand-medium flex items-center gap-2">
                 {t('outbound_channels')} <div className="h-px w-16 bg-brand-light dark:bg-[#333] ml-2"></div>
            </h4>
            <Toggle 
              label="ENABLE CHANNEL PRIORITY CHANGE" 
              enabled={enablePriorityChange} 
              onChange={() => setEnablePriorityChange(!enablePriorityChange)} 
            />
          </div>

          <div className="mb-4">
              <h5 className="text-[10px] font-bold text-gray-400 flex items-center gap-2">
                 CHANNEL FALLBACK ORDER
                 <Info size={12} className="text-gray-400" />
              </h5>
          </div>

          <div className="flex flex-col gap-2 relative">
            {channels.outbound.map((channel, index) => (
              <div 
                key={channel.type} 
                draggable={enablePriorityChange}
                onDragStart={(e) => handleDragStart(e, channel.type)}
                onDragEnd={handleDragEnd}
                onDragEnter={(e) => {
                  if (enablePriorityChange) {
                    e.preventDefault();
                  }
                }}
                onDragOver={(e) => handleDragOver(e, channel.type)}
                onDrop={(e) => handleDrop(e, channel.type)}
                className={`flex rounded-lg overflow-hidden border transition-all duration-200 ${enablePriorityChange ? 'cursor-grab active:cursor-grabbing' : ''} ${
                  dragOverChannel === channel.type ? 'border-dashed scale-[1.02] bg-brand-medium/5 border-brand-medium' : 'border-gray-200 dark:border-[#333]'
                } ${
                  channel.status === 'Active' ? 'opacity-100' : 'opacity-60'
                }`}
              >
                    <div className="w-10 bg-gray-100 dark:bg-[#1a1a1a] flex flex-col items-center justify-center gap-1 shrink-0 border-r border-gray-200 dark:border-[#333] pointer-events-none">
                        <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400 w-4 h-4"><path d="M5.5 4.625C6.12132 4.625 6.625 4.12132 6.625 3.5C6.625 2.87868 6.12132 2.375 5.5 2.375C4.87868 2.375 4.375 2.87868 4.375 3.5C4.375 4.12132 4.87868 4.625 5.5 4.625ZM9.5 4.625C10.1213 4.625 10.625 4.12132 10.625 3.5C10.625 2.87868 10.1213 2.375 9.5 2.375C8.87868 2.375 8.375 2.87868 8.375 3.5C8.375 4.12132 8.87868 4.625 9.5 4.625ZM10.625 7.5C10.625 8.12132 10.1213 8.625 9.5 8.625C8.87868 8.625 8.375 8.12132 8.375 7.5C8.375 6.87868 8.87868 6.375 9.5 6.375C10.1213 6.375 10.625 6.87868 10.625 7.5ZM5.5 8.625C6.12132 8.625 6.625 8.12132 6.625 7.5C6.625 6.87868 6.12132 6.375 5.5 6.375C4.87868 6.375 4.375 6.87868 4.375 7.5C4.375 8.12132 4.87868 8.625 5.5 8.625ZM10.625 11.5C10.625 12.1213 10.1213 12.625 9.5 12.625C8.87868 12.625 8.375 12.1213 8.375 11.5C8.375 10.8786 8.87868 10.375 9.5 10.375C10.1213 10.375 10.625 10.8786 10.625 11.5ZM5.5 12.625C6.12132 12.625 6.625 12.1213 6.625 11.5C6.625 10.8786 6.12132 10.375 5.5 10.375C4.87868 10.375 4.375 10.8786 4.375 11.5C4.375 12.1213 4.87868 12.625 5.5 12.625Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                        <span className="text-[10px] text-gray-500 font-bold">{index + 1}</span>
                    </div>
                    <div className="flex-1 bg-white dark:bg-[#111111] p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4 pointer-events-none">
                            <div className="flex items-center justify-center w-10 h-10 rounded overflow-hidden">
                                <BrandLogo type={channel.type} size={40} />
                            </div>
                            <div>
                                <h4 className="font-bold text-brand-dark dark:text-white text-base leading-none mb-1">{channel.type}</h4>
                                {channel.identifier ? (
                                   <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400 mt-0.5 bg-gray-50 dark:bg-[#262626] px-1.5 py-0.5 rounded border border-gray-100 dark:border-[#333] w-fit">{channel.identifier}</p>
                                 ) : (
                                   <p className="text-[10px] font-mono text-gray-400 dark:text-gray-500 mt-0.5 italic">{t('no_identifier')}</p>
                                 )}
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Toggle 
                                label={channel.status} 
                                enabled={channel.status === 'Active'} 
                                onChange={() => requestToggleChannel('outbound', channel)} 
                            />
                        </div>
                    </div>
                </div>
            ))}
          </div>
       </div>
    </div>
  );

  const renderUserForm = () => (
    <div className="space-y-8 animate-in fade-in duration-300 pt-6">
      <div className="flex items-center gap-4">
         <IconButton variant="ghost" round aria-label={t('cancel')} onClick={handleUserCancel}>
            <X size={20} className="text-gray-500" />
         </IconButton>
         <h3 className="text-lg font-bold text-brand-dark dark:text-white">{isUserEditMode ? t('edit_user') : t('create_user')}</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         <div className="lg:col-span-2 space-y-8">
            <Card className="p-8 space-y-8">
               <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-[#333]">
                  <User size={20} className="text-brand-medium" />
                  <h3 className="text-sm font-bold text-brand-dark dark:text-white">{t('user_details')}</h3>
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('full_name')}</label>
                     <Input 
                        value={userFormData.name} 
                        onChange={(e) => setUserFormData({...userFormData, name: e.target.value})} 
                        placeholder="e.g. Jane Doe"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('email_address')}</label>
                     <Input 
                        value={userFormData.email} 
                        onChange={(e) => setUserFormData({...userFormData, email: e.target.value})} 
                        placeholder="user@company.com"
                     />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('role')}</label>
                     <CustomSelect 
                        label=""
                        value={userFormData.role || 'Viewer'} 
                        options={['Administrator', 'Accountant', 'Viewer']} 
                        onSelect={(val) => setUserFormData({...userFormData, role: val as any})}
                     />
                  </div>
                  <div className="space-y-2 flex flex-col justify-end pb-2">
                     <Toggle 
                        label={t('account_active')} 
                        enabled={userFormData.status === 'Active'} 
                        onChange={(enabled) => setUserFormData({...userFormData, status: enabled ? 'Active' : 'Inactive'})} 
                     />
                  </div>
               </div>
            </Card>

            <Card className="p-8 space-y-6">
               <div className="flex items-center gap-3 pb-4 border-b border-gray-100 dark:border-[#333]">
                  <Shield size={20} className="text-brand-medium" />
                  <h3 className="text-sm font-bold text-brand-dark dark:text-white">{t('channel_permissions')}</h3>
               </div>
               
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.values(ChannelType).map((channel) => (
                     <ChannelPermissionTile
                        key={channel}
                        channel={channel}
                        selected={!!userFormData.authorizedChannels?.includes(channel)}
                        onToggle={() => handleUserChannelToggle(channel)}
                     />
                  ))}
               </div>
            </Card>
         </div>

         <div className="space-y-6">
            <div className="flex flex-col gap-3">
               <Button onClick={handleUserSave} className="w-full shadow-lg">
                  {isUserEditMode ? t('update_user') : t('create_user_btn')}
               </Button>
               <Button variant="ghost" onClick={handleUserCancel} className="w-full">{t('cancel')}</Button>
            </div>
         </div>
      </div>
    </div>
  );

  const renderUsers = () => {
    if (userView === 'FORM') return renderUserForm();

    return (
      <div className="animate-in fade-in duration-300 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="relative group w-full sm:w-80">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
            <Input 
                placeholder={t('search_users')} 
                className="pl-10"
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
            />
            </div>
            <Button onClick={() => { setIsUserEditMode(false); setUserView('FORM'); }} className="flex items-center gap-2 shadow-lg">
            <Plus size={16} /> {t('add_user')}
            </Button>
        </div>

        <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">
            <Table>
            <Thead>
                <Tr isHeader>
                <Th>{t('user')}</Th>
                <Th>{t('role')}</Th>
                <Th>{t('status')}</Th>
                <Th>{t('channel_permissions')}</Th>
                <Th className="text-right">{t('actions')}</Th>
                </Tr>
            </Thead>
            <Tbody>
                {filteredUsers.map((user) => (
                <Tr 
                    key={user.id} 
                    onClick={() => navigate(`/settings/users/${user.id}`)}
                    className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors"
                >
                    <Td>
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-xs font-bold text-brand-dark dark:text-white">
                        {user.avatarInitials}
                        </div>
                        <div>
                        <p className="text-sm font-bold text-brand-dark dark:text-white">{user.name}</p>
                        <p className="text-[10px] text-gray-500 font-medium">{user.email}</p>
                        </div>
                    </div>
                    </Td>
                    <Td>
                    <div className="flex items-center gap-1.5">
                        <Shield size={12} className="text-brand-medium" />
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{user.role}</span>
                    </div>
                    </Td>
                    <Td>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                        user.status === 'Active' 
                        ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30' 
                        : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-[#262626] dark:text-gray-400 dark:border-[#333]'
                    }`}>
                        {user.status}
                    </span>
                    </Td>
                    <Td>
                    <div className="flex items-center gap-1">
                        {user.authorizedChannels.map(ch => (
                            <span key={ch} className="text-[9px] font-bold text-gray-500 bg-gray-100 dark:bg-[#262626] px-1.5 py-0.5 rounded">
                            {ch}
                            </span>
                        ))}
                    </div>
                    </Td>
                    <Td className="text-right">
                    <button className="p-2 hover:bg-gray-100 dark:hover:bg-[#262626] rounded-full text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                    </Td>
                </Tr>
                ))}
            </Tbody>
            </Table>
        </Card>
      </div>
    );
  };

  const renderActivity = () => (
    <div className="animate-in fade-in duration-300 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('active_users_24h')}</p>
                <h3 className="text-3xl font-black text-brand-dark dark:text-white mt-1">{userStats.activeUsersToday}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center text-blue-600 dark:text-blue-400">
                <User size={24} />
            </div>
            </Card>

            <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('total_actions_today')}</p>
                <h3 className="text-3xl font-black text-brand-dark dark:text-white mt-1">{userStats.totalActionsToday}</h3>
            </div>
            <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center text-green-600 dark:text-green-400">
                <ActivityIcon size={24} />
            </div>
            </Card>

            <Card className="p-6 flex items-center justify-between">
            <div>
                <p className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t('top_contributor')}</p>
                <h3 className="text-xl font-bold text-brand-dark dark:text-white mt-1">{userStats.mostActiveUser.name}</h3>
                <span className="text-xs text-gray-400 font-medium">{userStats.mostActiveUser.count} {t('actions').toLowerCase()}</span>
            </div>
            <div className="w-12 h-12 bg-brand-light dark:bg-[#262626] rounded-full flex items-center justify-center text-brand-dark dark:text-white font-bold border border-gray-200 dark:border-[#333]">
                DK
            </div>
            </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-6">
                <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-[#333] flex items-center justify-between bg-white dark:bg-[#161616]">
                        <h3 className="text-sm font-bold text-brand-dark dark:text-white">{t('recent_activity_log')}</h3>
                        <DsButton variant="link" size="sm" className="text-[10px]">{t('view_all')}</DsButton>
                    </div>
                    
                    <Table>
                        <Thead>
                            <Tr isHeader>
                            <Th>{t('user')}</Th>
                            <Th>{t('action')}</Th>
                            <Th>{t('target')}</Th>
                            <Th>{t('status')}</Th>
                            <Th className="text-right">{t('time')}</Th>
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

            <div className="space-y-6">
                <Card className="p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <TrendingUp size={18} className="text-brand-medium" />
                        <h3 className="text-sm font-bold text-brand-dark dark:text-white">{t('action_distribution')}</h3>
                    </div>
                    
                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{t('invoices_sent')}</span>
                            <span className="text-sm font-bold text-brand-dark dark:text-white">65%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                            <div className="h-full bg-brand-medium w-[65%] rounded-full" />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{t('system_config')}</span>
                            <span className="text-sm font-bold text-brand-dark dark:text-white">15%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500 w-[15%] rounded-full" />
                            </div>
                        </div>
                        <div>
                            <div className="flex justify-between items-end mb-2">
                            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{t('logins')}</span>
                            <span className="text-sm font-bold text-brand-dark dark:text-white">20%</span>
                            </div>
                            <div className="h-2 w-full bg-gray-100 dark:bg-[#333] rounded-full overflow-hidden">
                            <div className="h-full bg-purple-500 w-[20%] rounded-full" />
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    </div>
  );

  return (
    <div className="p-6 space-y-8 max-w-6xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title={t('organization_profile')} 
        breadcrumbs={[{ label: t('settings') }, { label: t('organization_profile') }]} 
        onBack={goBack}
      />

      {/* Tabs */}
      <Tabs
         variant="segmented"
         size="sm"
         className="mb-6 capitalize tour-step-org-tabs"
         aria-label={t('organization_profile')}
         value={activeTab}
         onChange={(tab) => { setActiveTab(tab); setUserView('LIST'); }}
         items={(['OVERVIEW', 'USERS', 'CHANNELS', 'ACTIVITY'] as const).map((tab) => ({
            id: tab,
            label: t(tab.toLowerCase() as any),
            className: `tour-step-org-tab-${tab}`,
         }))}
      />

      <div>
         {activeTab === 'OVERVIEW' && renderOverview()}
         {activeTab === 'USERS' &&
           (userView === 'FORM' ? renderUsers() : (
             <UsersDirectory users={directoryUsers()} companyId={DEFAULT_ENTITY_ID} fallback={renderUsers()} />
           ))}
         {activeTab === 'CHANNELS' && renderChannels()}
         {activeTab === 'ACTIVITY' && renderActivity()}
      </div>

      <ConfirmModal
        isOpen={pendingChannelToggle !== null}
        onClose={() => setPendingChannelToggle(null)}
        onConfirm={confirmToggleChannel}
        title={pendingChannelToggle?.currentStatus === 'Active' ? "Inactivate Channel" : "Activate Channel"}
        message={pendingChannelToggle?.currentStatus === 'Active' 
          ? "This inactivation only disables the option from the UI making it inaccessible for new configurations, but doesn't affect existing configurations." 
          : "Are you sure you want to activate this channel?"}
        confirmText={pendingChannelToggle?.currentStatus === 'Active' ? "Inactivate" : "Activate"}
      />

      <ConfirmModal
        isOpen={pendingPriorityChange !== null}
        onClose={() => setPendingPriorityChange(null)}
        onConfirm={confirmPriorityChange}
        title="Change Channel Priority"
        message={`Are you sure you want to move ${pendingPriorityChange?.draggedChannel} to priority ${pendingPriorityChange ? pendingPriorityChange.targetIdx + 1 : ''}?`}
        confirmText="Confirm"
      />
    </div>
  );
};

/** Channel permission choice in the user form: the library SelectionCard (check style). */
const ChannelPermissionTile: React.FC<{ channel: string; selected: boolean; onToggle: () => void }> = ({ channel, selected, onToggle }) => {
  const DS = getWcDesignSystem();
  if (!DS) {
    return (
      <button
        type="button"
        aria-pressed={selected}
        onClick={onToggle}
        className={`flex flex-col items-center justify-center gap-3 p-4 rounded-[6px] border ${selected ? 'bg-brand-medium/10 border-brand-medium text-brand-dark dark:text-white' : 'bg-gray-50 dark:bg-[#1A1A1A] border-gray-200 dark:border-[#333] text-gray-400'}`}
      >
        {selected && <Check size={10} strokeWidth={4} />}
        <span className="text-xs font-bold">{channel}</span>
      </button>
    );
  }
  return (
    <DS.SelectionCard selected={selected} onClick={onToggle} indicator="check" layout="inline" className="justify-center">
      <span className="text-xs font-bold">{channel}</span>
    </DS.SelectionCard>
  );
};

export default GeneralSettings;
