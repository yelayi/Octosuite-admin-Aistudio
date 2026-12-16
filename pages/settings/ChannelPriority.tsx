
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Button, Toggle } from '../../components/UI';
import { ChannelType } from '../../types';
import { BrandLogo } from '../../components/BrandLogo';
import { ListOrdered, Zap, RefreshCw, FileText, Info } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

const ChannelPriority: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { addSettingsLog } = useLogs();
  const { success } = useToast();
  const { user } = useAuth();

  const [channels, setChannels] = useState([
    { id: 'ebill', type: ChannelType.EBILL, name: 'eBill Network', endpoint: 'api.ebill.ch/v2/gateway' },
    { id: 'email', type: ChannelType.EMAIL, name: 'eMail Gateway', endpoint: 'smtp.io-market.com:587' },
    { id: 'print', type: ChannelType.PRINT, name: 'Physical Print', endpoint: 'print-hub.local/spooler' },
  ]);

  const [automateProcess, setAutomateProcess] = useState(true);
  const [automatedChannelFallback, setAutomatedChannelFallback] = useState(true);
  const [avoidDuplicateFiles, setAvoidDuplicateFiles] = useState(true);

  const [dragOverChannel, setDragOverChannel] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, channelId: string) => {
    e.dataTransfer.setData('text/plain', channelId);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
      const target = e.target as HTMLElement;
      target.style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    const target = e.target as HTMLElement;
    target.style.opacity = '1';
    setDragOverChannel(null);
  };

  const handleDragOver = (e: React.DragEvent, channelId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverChannel !== channelId) {
      setDragOverChannel(channelId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetChannelId: string) => {
    e.preventDefault();
    const sourceChannelId = e.dataTransfer.getData('text/plain');
    setDragOverChannel(null);

    if (sourceChannelId === targetChannelId) return;

    setChannels(prevChannels => {
      const sourceIndex = prevChannels.findIndex(c => c.id === sourceChannelId);
      const targetIndex = prevChannels.findIndex(c => c.id === targetChannelId);
      
      if (sourceIndex === -1 || targetIndex === -1) return prevChannels;
      
      const newChannels = [...prevChannels];
      const [movedItem] = newChannels.splice(sourceIndex, 1);
      newChannels.splice(targetIndex, 0, movedItem);
      
      return newChannels;
    });
  };

  const handleSave = () => {
    const order = channels.map(c => c.name).join(' → ');
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'Channel Configuration',
      action: 'Updated',
      title: 'Channel Priority · Updated',
      details: `Updated channel fallback priority (${order}). Fallback: ${automatedChannelFallback ? 'Active' : 'Inactive'}.`,
      status: 'success',
      targetPath: '/settings/channels/priority',
      notify: false,
    });
    success('Channel priority updated.');
    navigate('/dashboard'); 
  };

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title={t('channel_priority')} 
        breadcrumbs={[{ label: t('settings') }, { label: t('channel_settings') }, { label: t('channel_priority') }]} 
        onBack={() => navigate('/dashboard')}
      />

      <Card className="mb-6 border border-gray-200 dark:border-[#333] divide-y divide-gray-200 dark:divide-[#333]">
         {/* Global Automation Toggle */}
         <div className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
             <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-brand-light dark:bg-[#262626] flex items-center justify-center text-brand-dark dark:text-white">
                   <Zap size={16} />
                </div>
                <div>
                   <h4 className="font-bold text-brand-dark dark:text-white text-sm">{t('automate_process') || 'AUTOMATE PROCESS'}</h4>
                   <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Automatically process documents based on configuration.</p>
                </div>
             </div>
             <Toggle 
                label={automateProcess ? (t('active') || 'ACTIVE') : (t('inactive') || 'INACTIVE')}
                enabled={automateProcess} 
                onChange={() => setAutomateProcess(!automateProcess)} 
             />
         </div>

         {/* Automated Channel Fallback Toggle */}
         <div className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
             <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-[#4ade80]/10 dark:bg-[#4ade80]/20 flex items-center justify-center text-[#16a34a] dark:text-[#4ade80]">
                   <RefreshCw size={16} />
                </div>
                <div>
                   <h4 className="font-bold text-brand-dark dark:text-white text-sm">AUTOMATED CHANNEL FALLBACK</h4>
                   <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xl">
                     When enabled, if there is an issue with any channel, the system will automatically check the next channel based on the defined priority.
                   </p>
                </div>
             </div>
             <Toggle 
                label={automatedChannelFallback ? 'ACTIVE' : 'INACTIVE'}
                enabled={automatedChannelFallback} 
                onChange={() => setAutomatedChannelFallback(!automatedChannelFallback)} 
                labelClassName="!text-[#16a34a] dark:!text-[#4ade80] font-bold text-xs"
             />
         </div>

         {/* Avoid Duplicate Files Toggle */}
         <div className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-[#1a1a1a] transition-colors">
             <div className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-[#3b82f6]/10 dark:bg-[#3b82f6]/20 flex items-center justify-center text-[#2563eb] dark:text-[#3b82f6]">
                   <FileText size={16} />
                </div>
                <div>
                   <h4 className="font-bold text-brand-dark dark:text-white text-sm">AVOID DUPLICATE FILES</h4>
                   <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 max-w-xl">
                     When enabled, the system will check for duplicate files before processing outbound transactions.
                   </p>
                </div>
             </div>
             <Toggle 
                label={avoidDuplicateFiles ? 'ACTIVE' : 'INACTIVE'}
                enabled={avoidDuplicateFiles} 
                onChange={() => setAvoidDuplicateFiles(!avoidDuplicateFiles)} 
                labelClassName="!text-[#2563eb] dark:!text-[#3b82f6] font-bold text-xs"
             />
         </div>
      </Card>

      <div className="relative flex items-center gap-2 mb-3">
        <h4 className="text-[10px] font-bold text-gray-500 m-0">CHANNEL FALLBACK ORDER</h4>
        <div className="group relative flex items-center justify-center text-gray-400 hover:text-brand-dark dark:hover:text-white cursor-help">
            <Info size={14} />
            <div className="absolute top-1/2 left-full -translate-y-1/2 ml-2 w-64 p-3 bg-gray-900 border border-gray-700 text-white text-xs rounded shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20 pointer-events-none">
                <strong className="block mb-1 text-[11px] text-gray-300">How Channel Priority Works</strong>
                <p className="text-gray-400 leading-relaxed max-w-sm">
                    Channels are processed from top (highest priority) to bottom. If a transaction fails or the channel is inactive, the system will automatically fall back to the next available channel in the list.
                    <br/><br/>
                    <b>Drag and drop</b> the rows to easily reorder your priority list.
                </p>
                <div className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-3 h-3 bg-gray-900 border-l border-b border-gray-700 rotate-45"></div>
            </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
          {channels.map((channel, index) => (
             <div 
               key={channel.id} 
               draggable={true}
               onDragStart={(e) => handleDragStart(e, channel.id)}
               onDragEnd={handleDragEnd}
               onDragOver={(e) => handleDragOver(e, channel.id)}
               onDrop={(e) => handleDrop(e, channel.id)}
               className={`flex rounded-lg overflow-hidden border transition-all duration-200 cursor-grab active:cursor-grabbing ${
                 dragOverChannel === channel.id ? 'border-dashed scale-[1.02] bg-brand-medium/5 border-brand-medium' : 'border-gray-200 dark:border-[#333]'
               } opacity-100`}
             >
                <div className="w-10 bg-gray-100 dark:bg-[#1a1a1a] flex flex-col items-center justify-center gap-1 shrink-0 border-r border-gray-200 dark:border-[#333]">
                    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-gray-400 w-4 h-4"><path d="M5.5 4.625C6.12132 4.625 6.625 4.12132 6.625 3.5C6.625 2.87868 6.12132 2.375 5.5 2.375C4.87868 2.375 4.375 2.87868 4.375 3.5C4.375 4.12132 4.87868 4.625 5.5 4.625ZM9.5 4.625C10.1213 4.625 10.625 4.12132 10.625 3.5C10.625 2.87868 10.1213 2.375 9.5 2.375C8.87868 2.375 8.375 2.87868 8.375 3.5C8.375 4.12132 8.87868 4.625 9.5 4.625ZM10.625 7.5C10.625 8.12132 10.1213 8.625 9.5 8.625C8.87868 8.625 8.375 8.12132 8.375 7.5C8.375 6.87868 8.87868 6.375 9.5 6.375C10.1213 6.375 10.625 6.87868 10.625 7.5ZM5.5 8.625C6.12132 8.625 6.625 8.12132 6.625 7.5C6.625 6.87868 6.12132 6.375 5.5 6.375C4.87868 6.375 4.375 6.87868 4.375 7.5C4.375 8.12132 4.87868 8.625 5.5 8.625ZM10.625 11.5C10.625 12.1213 10.1213 12.625 9.5 12.625C8.87868 12.625 8.375 12.1213 8.375 11.5C8.375 10.8786 8.87868 10.375 9.5 10.375C10.1213 10.375 10.625 10.8786 10.625 11.5ZM5.5 12.625C6.12132 12.625 6.625 12.1213 6.625 11.5C6.625 10.8786 6.12132 10.375 5.5 10.375C4.87868 10.375 4.375 10.8786 4.375 11.5C4.375 12.1213 4.87868 12.625 5.5 12.625Z" fill="currentColor" fillRule="evenodd" clipRule="evenodd"></path></svg>
                    <span className="text-[10px] text-gray-500 font-bold">{index + 1}</span>
                </div>
                <div className="flex-1 bg-white dark:bg-[#111111] p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <BrandLogo type={channel.type} size={36} />
                        <div>
                            <div className="flex items-center gap-3">
                               <h4 className="font-bold text-brand-dark dark:text-white text-base leading-none mb-1">{channel.name}</h4>
                               {index === 0 && (
                                  <span className="bg-brand-medium/20 text-brand-medium border border-brand-medium/30 px-2 rounded text-[9px] font-black leading-4 mb-1">
                                      PRIMARY
                                  </span>
                               )}
                            </div>
                            <p className={`text-[10px] font-black ${
                                index === 0 ? 'text-brand-medium' : 'text-gray-400'
                            }`}>
                                {index === 0 ? 'ACTIVE' : `FALLBACK PRIORITY ${index}`}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <Toggle 
                           label={index === 0 ? 'ACTIVE' : 'INACTIVE'}
                           enabled={index === 0} 
                           onChange={() => {}} 
                        />
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-[10px] h-8"
                            onClick={() => {}}
                        >
                           Configure
                        </Button>
                    </div>
                </div>
             </div>
          ))}
      </div>

      <div className="flex justify-end gap-4 mt-8">
         <Button variant="ghost" onClick={() => navigate('/dashboard')}>{t("cancel")}</Button>
         <Button onClick={handleSave} className="px-8 shadow-lg">{t("save")}</Button>
      </div>
    </div>
  );
};

export default ChannelPriority;
