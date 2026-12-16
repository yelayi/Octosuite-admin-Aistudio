
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader, Card, Button, Input, Select , InfoTooltip } from '../../components/UI';
import { Info, Mail, Plus, Minus, ArrowLeft } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

const EmailInboundConfiguration: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { addSettingsLog } = useLogs();
  const { success } = useToast();
  const { user } = useAuth();
  
  const queryParams = new URLSearchParams(location.search);
  const isOnboarding = queryParams.get('onboarding') === 'true';
  const obStep = queryParams.get('step');
  const obType = queryParams.get('type');
  const obCategory = queryParams.get('category');

  // State
  const [isActive, setIsActive] = useState(true);
  const [direction, setDirection] = useState('INBOUND');
  const [senderEmails, setSenderEmails] = useState<string[]>(['']);

  const goBack = () => {
    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}`);
    } else {
        navigate('/dashboard');
    }
  };

  const handleAddEmail = () => {
    setSenderEmails([...senderEmails, '']);
  };

  const handleRemoveEmail = (index: number) => {
    const newEmails = senderEmails.filter((_, i) => i !== index);
    setSenderEmails(newEmails.length ? newEmails : ['']);
  };

  const handleChangeEmail = (index: number, val: string) => {
    const newEmails = [...senderEmails];
    newEmails[index] = val;
    setSenderEmails(newEmails);
  };

  const handleSubmit = () => {
     const validSenders = senderEmails.map(s => s.trim()).filter(Boolean);
     addSettingsLog({
        user: user?.name || 'Admin User',
        company: 'iomarket AG',
        category: 'Inbound Communication',
        action: 'Updated',
        title: `Inbound eMail · ${direction}`,
        details: `Updated inbound eMail channel (${isActive ? 'Active' : 'Inactive'}${validSenders.length ? `, senders: ${validSenders.join(', ')}` : ''}).`,
        status: 'success',
        targetPath: '/settings/inbound/email',
        notify: false,
     });
     success('Inbound eMail configuration updated.');
     if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}&finished=${obType}&category=${obCategory}`);
     } else {
        navigate('/dashboard');
     }
  }

  return (
    <div className={`p-6 max-w-5xl mx-auto min-h-screen space-y-6 animate-in fade-in duration-500 ${isOnboarding ? 'pt-16' : ''}`}>
      <PageHeader
        title={t('channel_configuration')}
        breadcrumbs={[{ label: t('settings') }, { label: 'Inbound' }, { label: 'eMail' }]}
        onBack={goBack}
      />
      
      <Card className="p-0 overflow-hidden border-gray-200 dark:border-[#393939]">
         <div className="p-8 space-y-10 bg-white dark:bg-[#161616]">
            {/* Top Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-end">
                {/* Communication */}
                <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Communication * <InfoTooltip text={t('info_communication')} /></label>
                   <div className="relative">
                     <div className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-[2px] h-10 px-3 text-sm font-medium flex items-center text-brand-dark dark:text-white cursor-not-allowed opacity-80">
                        EMAIL
                     </div>
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Mail size={16} />
                     </div>
                   </div>
                </div>

                {/* Status */}
                <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Status * <InfoTooltip text={t('info_status')} /></label>
                   <div className="h-10 flex items-center px-4 bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 justify-between rounded-[2px]">
                      <span className="text-sm font-medium text-brand-dark dark:text-white">{isActive ? t('active') : t('inactive')}</span>
                      <button 
                        onClick={() => setIsActive(!isActive)}
                        className={`w-8 h-4 rounded-full relative transition-colors ${isActive ? 'bg-brand-medium' : 'bg-gray-300 dark:bg-gray-600'}`}
                      >
                         <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${isActive ? 'left-[18px]' : 'left-0.5'}`} />
                      </button>
                   </div>
                </div>

                 {/* Direction */}
                 <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Direction * <InfoTooltip text={t('info_direction')} /></label>
                   <Select value={direction} onChange={(e) => setDirection(e.target.value)} className="w-full">
                      <option value="INBOUND">Inbound</option>
                      <option value="OUTBOUND">Outbound</option>
                   </Select>
                </div>
            </div>

            {/* Sender Email List & Info Box */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-4 border-t border-gray-100 dark:border-white/5">
                <div className="space-y-4">
                   {senderEmails.map((email, index) => (
                     <div key={index} className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Sender email * <InfoTooltip text={t('info_sender_email')} /></label>
                        <div className="flex gap-2">
                          <div className="flex-1 relative">
                             <Input 
                                type="email" 
                                value={email}
                                onChange={(e) => handleChangeEmail(index, e.target.value)}
                                placeholder="Sender-Email"
                             />
                          </div>
                          <button 
                            onClick={handleAddEmail}
                            className="w-10 h-10 rounded-[2px] bg-brand-light dark:bg-white/5 border border-brand-medium text-brand-medium flex items-center justify-center hover:bg-brand-medium hover:text-white transition-colors shrink-0"
                          >
                             <Plus size={18} />
                          </button>
                          {senderEmails.length > 1 && (
                            <button 
                              onClick={() => handleRemoveEmail(index)}
                              className="w-10 h-10 rounded-[2px] bg-brand-light dark:bg-white/5 border border-brand-medium text-brand-medium flex items-center justify-center hover:bg-brand-medium hover:text-white transition-colors shrink-0"
                            >
                               <Minus size={18} />
                            </button>
                          )}
                        </div>
                     </div>
                   ))}
                </div>

                <div className="bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-[2px] p-6 flex flex-col justify-center h-fit mt-6">
                   <div className="flex gap-3 mb-2">
                      <Info size={16} className="text-brand-medium shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                        To send the documents as a sender, the following data must be stored in the system:
                      </p>
                   </div>
                   <ul className="list-disc pl-10 space-y-1">
                      <li className="text-xs text-gray-600 dark:text-gray-300">
                         Structured data (e.g. SAPiDoc, ZUGFeRD etc.) to: <br/>
                         <span className="text-brand-medium font-bold">edigateway@io-market.com</span>
                      </li>
                   </ul>
                </div>
            </div>
         </div>

         <div className="px-8 py-6 border-t border-gray-200 dark:border-[#393939] flex justify-end gap-4 bg-[#f4f4f4] dark:bg-[#262626]">
            <Button 
                variant="ghost" 
                onClick={goBack} 
                className="border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#161616] px-10 hover:bg-gray-50 dark:hover:bg-[#1A1A1A]"
            >
                {t('cancel')}
            </Button>
            <Button onClick={handleSubmit} className="px-10">
                {t('save_changes')}
            </Button>
         </div>
      </Card>
    </div>
  );
};

export default EmailInboundConfiguration;
