
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, Button, PageHeader, Input, SelectionCard , InfoTooltip } from '../../components/UI';
import { 
  Check, AlertCircle, Eye, EyeOff
} from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

const EmailConfiguration: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { addSettingsLog } = useLogs();
  const { success } = useToast();
  const { user } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const isOnboarding = queryParams.get('onboarding') === 'true';
  const obStep = queryParams.get('step');
  const obType = queryParams.get('type');
  const obCategory = queryParams.get('category');

  const [deliveryMethod, setDeliveryMethod] = useState<'Exchange' | 'SMTP'>('Exchange');
  const [showSecret, setShowSecret] = useState(false);
  const [fileType, setFileType] = useState<'pdf' | 'zugferd'>('pdf');
  const [showSuccess, setShowSuccess] = useState(false);

  const goBack = () => {
    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}`);
    } else {
        navigate('/dashboard');
    }
  };

  const recordEmailUpdate = () => {
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'Channel Configuration',
      action: 'Updated',
      title: `eMail Gateway · ${deliveryMethod}`,
      details: `Established ${deliveryMethod} email gateway with ${fileType.toUpperCase()} attachment standard.`,
      status: 'success',
      targetPath: '/settings/channels/email',
      notify: false,
    });
    success('eMail gateway configuration updated.');
  };

  const handleFinish = () => {
    if (isOnboarding) {
        recordEmailUpdate();
        navigate(`/onboarding?step=${obStep}&finished=${obType}&category=${obCategory}`);
    } else {
        navigate('/dashboard');
    }
  };

  return (
    <div className={`p-6 max-w-5xl mx-auto min-h-screen space-y-6 animate-in fade-in duration-500 ${isOnboarding ? 'pt-16' : ''}`}>
      <PageHeader 
        title={t('channel_configuration')}
        breadcrumbs={[{ label: t('settings') }, { label: t('channel_settings') }, { label: 'eMail' }]}
        onBack={goBack}
      />

      <Card className="p-8 space-y-10">
        
        {/* Delivery Method Section */}
        <div className="space-y-4">
          <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center">{t('delivery_method')} <InfoTooltip text={t('info_delivery_method')} /></label>
          <div className="flex flex-wrap gap-6">
            <SelectionCard 
              selected={deliveryMethod === 'Exchange'} 
              onClick={() => setDeliveryMethod('Exchange')}
            >
              {"Exchange Server"}
            </SelectionCard>
            <SelectionCard 
              selected={deliveryMethod === 'SMTP'} 
              onClick={() => setDeliveryMethod('SMTP')}
            >
              {"Smtp Server"}
            </SelectionCard>
          </div>
        </div>

        {/* Server Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Host * <InfoTooltip text={t('info_host')} /></label>
            <Input type="text" defaultValue={deliveryMethod === 'Exchange' ? "mail.enterprise-gateway.com" : ""} placeholder="Host" />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Port * <InfoTooltip text={t('info_port')} /></label>
            <Input type="text" defaultValue={deliveryMethod === 'Exchange' ? "587" : ""} placeholder="Port" />
          </div>
          <div className={`space-y-1.5 ${deliveryMethod === 'SMTP' ? 'md:col-span-2' : ''}`}>
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Login email * <InfoTooltip text={t('info_login_email')} /></label>
            <Input type="email" defaultValue={deliveryMethod === 'Exchange' ? "iomarket@octosuite.com" : ""} placeholder="Login eMail" />
          </div>

          {deliveryMethod === 'Exchange' ? (
            <>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Tenant ID * <InfoTooltip text={t('info_tenant_id')} /></label>
                <Input type="text" defaultValue="88a5b2c1-dd44-5e15-88df-f373bdb20e47" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Client ID * <InfoTooltip text={t('info_client_id')} /></label>
                <Input type="text" defaultValue="9c68g2g3-1c61-52e3-b799-9f34ce94e8b5" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Client secret <InfoTooltip text={t('info_client_secret')} /></label>
                <div className="relative">
                  <Input 
                    type={showSecret ? "text" : "password"} 
                    defaultValue="xk9#mP2$vL5@nQ8" 
                    className="pr-12"
                  />
                  <button 
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-medium hover:text-brand-dark transition-colors p-2"
                  >
                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Password * <InfoTooltip text={t('info_password')} /></label>
                <div className="relative">
                  <Input 
                    type={showSecret ? "text" : "password"} 
                    placeholder="Password" 
                    className="pr-12"
                  />
                  <button 
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-medium transition-colors p-2"
                  >
                    {showSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="space-y-2 flex flex-col justify-center">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">Security protocol <InfoTooltip text={t('info_security_protocol')} /></label>
                <div className="flex items-center gap-6 mt-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="securityProtocol" value="TLS" defaultChecked className="w-4 h-4 text-brand-medium border-brand-medium focus:ring-brand-medium" />
                    <span className="text-sm font-medium text-brand-dark dark:text-white">TLS</span>
                   <InfoTooltip text="Additional information about this configuration field." /></label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="securityProtocol" value="SSL" className="w-4 h-4 text-brand-medium border-brand-medium focus:ring-brand-medium" />
                    <span className="text-sm font-medium text-brand-dark dark:text-white">SSL</span>
                   <InfoTooltip text="Additional information about this configuration field." /></label>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Verification Message */}
        <div className="flex items-center gap-6 pt-2">
          <Button variant="outline" className="px-10">{t('verify_connection')}</Button>
          <div className="flex items-center gap-3 text-orange-500 animate-pulse bg-orange-500/5 dark:bg-orange-500/10 px-4 py-2 rounded-lg border border-orange-500/10 dark:border-orange-500/20">
            <AlertCircle size={18} />
            <span className="text-[11px] font-black">{t('verification_pending')}</span>
          </div>
        </div>

        {/* Delivery Config Section */}
        <div className="pt-10 border-t border-gray-100 dark:border-white/5 space-y-8">
          <h3 className="text-[11px] font-black text-brand-dark dark:text-white">{t('email_delivery_config')}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8 items-end">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('emails_per_day')} * <InfoTooltip text={t('info_emails_per_day')} /></label>
              <Input type="text" defaultValue="2000" />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('sender_email')} * <InfoTooltip text={t('info_sender_email')} /></label>
              <Input 
                type="email" 
                defaultValue="iomarket@octosuite.com" 
              />
            </div>
          </div>
        </div>

        {/* Attachment Section */}
        <div className="pt-10 border-t border-gray-100 dark:border-white/5 space-y-8">
          <h3 className="text-[11px] font-black text-brand-dark dark:text-white">{t('attachment_standard')}</h3>
          <div className="flex flex-wrap items-center gap-12">
            <button 
              onClick={() => setFileType('pdf')}
              className="flex items-center gap-4 group"
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${fileType === 'pdf' ? 'border-brand-medium' : 'border-gray-300 dark:border-white/20 group-hover:border-brand-medium'}`}>
                {fileType === 'pdf' && <div className="w-3 h-3 rounded-full bg-brand-medium animate-in zoom-in-50" />}
              </div>
              <span className="text-sm font-black text-brand-dark dark:text-white">{t('standard_pdf')}</span>
            </button>
            
            <button 
              onClick={() => setFileType('zugferd')}
              className="flex items-center gap-4 group"
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${fileType === 'zugferd' ? 'border-brand-medium' : 'border-gray-300 dark:border-white/20 group-hover:border-brand-medium'}`}>
                {fileType === 'zugferd' && <div className="w-3 h-3 rounded-full bg-brand-medium animate-in zoom-in-50" />}
              </div>
              <div className={`flex items-center gap-4 px-6 py-3 rounded-[6px] border transition-all ${
                fileType === 'zugferd' 
                  ? 'bg-brand-light/20 border-brand-medium/50' 
                  : 'bg-gray-50/50 dark:bg-white/5 border-gray-200 dark:border-white/10 group-hover:border-gray-300'
              }`}>
                <span className="text-xl font-black text-brand-dark dark:text-white tracking-tighter">ZUGFeRD</span>
                <div className="w-1.5 h-6 bg-brand-medium rounded-full" />
                <p className="max-w-xs text-[10px] text-gray-500 dark:text-gray-400 font-bold leading-relaxed italic">
                  {t('hybrid_pdf_xml')}
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-10 border-t border-gray-100 dark:border-white/5">
          <Button variant="ghost" onClick={goBack} className="px-10">{t('discard_changes')}</Button>
          <Button 
            onClick={() => {
              if (isOnboarding) {
                handleFinish();
              } else {
                recordEmailUpdate();
                setShowSuccess(true);
              }
            }} 
            className="px-10"
          >
            {t('establish_gateway')}
          </Button>
        </div>
      </Card>

      {/* Success Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-brand-dark/40 dark:bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <Card className="w-full max-w-md p-12 text-center shadow-2xl animate-in zoom-in-95 duration-300 border-none bg-white dark:bg-[#111111]">
            <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/20 shadow-inner">
              <Check size={48} className="text-green-500" strokeWidth={3} />
            </div>
            <h2 className="text-3xl font-black text-brand-dark dark:text-white tracking-tight mb-4">{t('gateway_established')}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 font-bold leading-relaxed mb-10 opacity-70">{t('email_gateway_verified')}</p>
            <Button 
              onClick={() => {
                setShowSuccess(false);
                handleFinish();
              }} 
              className="w-full py-5 !bg-brand-dark dark:!bg-brand-medium hover:!bg-brand-medium shadow-2xl"
            >
              {isOnboarding ? 'Continue Onboarding' : t('continue_dashboard')}
            </Button>
          </Card>
        </div>
      )}
    </div>
  );
};

export default EmailConfiguration;
