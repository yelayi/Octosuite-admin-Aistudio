
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageHeader, Card, Button, Input , InfoTooltip } from '../../components/UI';
import { User, Eye, EyeOff, Key, Monitor } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

const SftpConfiguration: React.FC = () => {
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
  
  const [sftpUser, setSftpUser] = useState('sftp_41420-0000411462-84');
  const [sftpPass, setSftpPass] = useState('');
  const [sftpKey, setSftpKey] = useState('');
  const [showSftpPass, setShowSftpPass] = useState(false);

  const goBack = () => {
    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}`);
    } else {
        navigate('/dashboard');
    }
  };

  const handleSubmit = () => {
     addSettingsLog({
        user: user?.name || 'Admin User',
        company: 'iomarket AG',
        category: 'Integration',
        action: 'Updated',
        title: `SFTP Inbound · ${isActive ? 'Active' : 'Inactive'}`,
        details: `Updated SFTP inbound credentials for ${sftpUser} (${isActive ? 'Active' : 'Inactive'}).`,
        status: 'success',
        targetPath: '/settings/inbound/sftp',
        notify: false,
     });
     success('SFTP configuration updated.');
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
        breadcrumbs={[{ label: t('settings') }, { label: 'Inbound' }, { label: 'SFTP' }]}
        onBack={goBack}
      />

      <Card className="p-0 overflow-hidden border-gray-200 dark:border-[#393939]">
         <div className="p-8 space-y-10 bg-white dark:bg-[#161616]">
            {/* Top Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="space-y-1.5">
                   <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Communication * <InfoTooltip text={t('info_communication')} /></label>
                   <div className="relative">
                     <div className="w-full bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-[2px] h-10 px-3 text-sm font-medium flex items-center text-brand-dark dark:text-white cursor-not-allowed opacity-80">
                        SFTP
                     </div>
                     <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                        <Monitor size={16} />
                     </div>
                   </div>
                </div>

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
            </div>

            {/* Credentials Section */}
            <div className="pt-8 border-t border-gray-100 dark:border-white/5 space-y-8">
                <h3 className="text-[11px] font-black text-brand-dark dark:text-brand-bright">SFTP User Credentials</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">User name <InfoTooltip text={t('info_user_name')} /></label>
                       <div className="relative">
                          <Input 
                            type="text" 
                            value={sftpUser}
                            onChange={(e) => setSftpUser(e.target.value)}
                            className="pr-10"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                             <User size={16} />
                          </div>
                       </div>
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Password * <InfoTooltip text={t('info_password')} /></label>
                       <div className="relative">
                          <Input 
                            type="text" 
                            value={sftpPass}
                            placeholder="Password"
                            onChange={(e) => setSftpPass(e.target.value)}
                            className="pr-10"
                          />
                          <button 
                            onClick={() => setShowSftpPass(!showSftpPass)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-medium transition-colors"
                          >
                             {showSftpPass ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                       </div>
                    </div>

                    <div className="space-y-1.5">
                       <label className="text-[10px] font-black text-gray-400 dark:text-brand-bright/40 ml-1 flex items-center">Public key * <InfoTooltip text={t('info_public_key')} /></label>
                       <div className="relative">
                          <Input 
                            type="text" 
                            value={sftpKey}
                            placeholder="Public Key"
                            onChange={(e) => setSftpKey(e.target.value)}
                            className="pr-10"
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                             <Key size={16} />
                          </div>
                       </div>
                    </div>
                </div>
            </div>
         </div>

         <div className="px-8 py-6 border-t border-gray-200 dark:border-[#393939] flex justify-end gap-4 bg-[#f4f4f4] dark:bg-[#262626]">
            <Button 
                variant="ghost" 
                onClick={goBack} 
                className="px-10 border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#161616] hover:bg-gray-50 dark:hover:bg-[#1A1A1A]"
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

export default SftpConfiguration;
