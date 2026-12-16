
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, PageHeader, Button, Toggle, Radio, CustomSelect, Input, Select , InfoTooltip } from '../../components/UI';
import { 
  FileText, Settings, ArrowLeft, AlignLeft, AlignRight, Check, 
  Printer, Mail, Package, User, MapPin, TrendingUp
} from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';

const PrintConfiguration: React.FC = () => {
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

  const [view, setView] = useState<'selection' | 'form'>('selection');
  const [activeTab, setActiveTab] = useState('Print & Envelop Settings');
  
  // Tab 1 State
  const [paperSize, setPaperSize] = useState('Letter');
  const [paperWeight, setPaperWeight] = useState('80');
  const [paperType, setPaperType] = useState('White');
  const [colorEnabled, setColorEnabled] = useState(false);
  const [doubleSided, setDoubleSided] = useState(false);
  const [orientation, setOrientation] = useState('Landscape');
  const [envelopeType, setEnvelopeType] = useState('C5');
  const [windowPos, setWindowPos] = useState('Right');
  const [customWindow, setCustomWindow] = useState(true);
  const [prePrintedLogo, setPrePrintedLogo] = useState(true);
  const [insertAddDocs, setInsertAddDocs] = useState(false);
  const [printPartner, setPrintPartner] = useState('swiss_post');
  
  // Tab 2 State
  const [postageService, setPostageService] = useState('B2');
  const [rrn, setRrn] = useState('234324345');
  const [addressLine1, setAddressLine1] = useState('rfdfvbhfghfg');
  const [addressLine2, setAddressLine2] = useState('weeeee');
  const [streetName, setStreetName] = useState('teststreet');
  const [streetNumber, setStreetNumber] = useState('1215');
  const [postalCode, setPostalCode] = useState('1221423');
  const [countryCode, setCountryCode] = useState('DE');
  const [city, setCity] = useState('test city');

  const goBack = () => {
    if (view === 'form') {
        setView('selection');
    } else if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}`);
    } else {
        navigate('/dashboard');
    }
  };

  const handleFinish = () => {
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: 'iomarket AG',
      category: 'Channel Configuration',
      action: 'Updated',
      title: `Print Config · ${printPartner}`,
      details: `Updated Print configuration (${paperSize}, ${envelopeType}, partner: ${printPartner}).`,
      status: 'success',
      targetPath: '/settings/channels/print',
      notify: false,
    });
    success('Print configuration updated.');
    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}&finished=${obType}&category=${obCategory}`);
    } else {
        navigate('/dashboard');
    }
  };

  const handlePrimaryAction = () => {
    if (activeTab === 'Print & Envelop Settings') {
      setActiveTab('Return Address');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleFinish();
    }
  };

  const paperSizes = ['A4', 'A5', 'A3', 'Letter', 'Legal'];
  const paperWeights = ['70', '80', '90', '100', '120'];
  const paperTypes = ['White', 'Recycled', 'Premium', 'Matte'];
  const envelopeTypes = ['C4', 'C5', 'C6', 'DL'];
  const windowPositions = ['Left', 'Right', 'Top', 'Bottom'];

  const renderTab1 = () => (
    <div className="p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-2 gap-16 animate-in fade-in duration-500">
      <div className="space-y-10">
        <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4">
          <Printer className="text-brand-medium" size={20} />
          <h5 className="text-sm font-bold text-brand-dark dark:text-white">{t('print_settings')}</h5>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center">{t('paper_size')} <InfoTooltip text={t('info_print_partner')} /></label>
          <div className="flex flex-wrap gap-x-8 gap-y-4 bg-[#f4f4f4] dark:bg-[#262626] p-4 border border-gray-300 dark:border-gray-600">
            {paperSizes.map(size => (
              <Radio key={size} label={size} checked={paperSize === size} onClick={() => setPaperSize(size)} />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <CustomSelect label={t('paper_weight')} value={paperWeight} options={paperWeights} onSelect={setPaperWeight} />
          <CustomSelect label={t('paper_type')} value={paperType} options={paperTypes} onSelect={setPaperType} />
        </div>

        <div className="grid grid-cols-2 gap-6 pt-2">
          <Toggle label={t('color_printing')} enabled={colorEnabled} onChange={setColorEnabled} />
          <Toggle label={t('double_sided')} enabled={doubleSided} onChange={setDoubleSided} />
        </div>

        <div className="space-y-4 pt-2">
          <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 flex items-center">{t('page_orientation')} <InfoTooltip text={t('info_page_orientation')} /></label>
          <div className="flex gap-10 bg-[#f4f4f4] dark:bg-[#262626] p-4 border border-gray-300 dark:border-gray-600 w-fit">
            <Radio label="Landscape" checked={orientation === 'Landscape'} onClick={() => setOrientation('Landscape')} icon={<AlignLeft size={14} className="rotate-90 opacity-40" />} />
            <Radio label="Portrait" checked={orientation === 'Portrait'} onClick={() => setOrientation('Portrait')} icon={<AlignLeft size={14} className="opacity-40" />} />
          </div>
        </div>
      </div>

      <div className="space-y-10">
        <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4">
          <Mail className="text-brand-medium" size={20} />
          <h5 className="text-sm font-bold text-brand-dark dark:text-white">{t('envelope_attachments')}</h5>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <CustomSelect label={t('envelope_type')} value={envelopeType} options={envelopeTypes} onSelect={setEnvelopeType} />
          <CustomSelect label={t('window_position')} value={windowPos} options={windowPositions} onSelect={setWindowPos} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          <Toggle label={t('custom_window')} enabled={customWindow} onChange={setCustomWindow} />
          <Toggle label={t('pre_printed_logo')} enabled={prePrintedLogo} onChange={setPrePrintedLogo} />
        </div>

        <div className="pt-4 p-6 bg-[#f4f4f4] dark:bg-[#262626] border border-gray-300 dark:border-gray-600 space-y-6">
           <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Package size={16} className="text-brand-medium" />
                <span className="text-[10px] font-bold text-brand-dark dark:text-white">{t('additional_inserts')}</span>
              </div>
              <Toggle label="ON" enabled={insertAddDocs} onChange={setInsertAddDocs} />
           </div>
           
           {insertAddDocs && (
             <div className="grid grid-cols-2 gap-6 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-1.5">
                   <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('insert_name')} * <InfoTooltip text={t('info_insert_name')} /></label>
                   <Input value="TEST" onChange={()=>{}} />
                </div>
                <div className="space-y-1.5">
                   <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('quantity')} * <InfoTooltip text={t('info_quantity')} /></label>
                   <Input value="510" onChange={()=>{}} />
                </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );

  const renderTab2 = () => (
    <div className="p-8 lg:p-12 space-y-12 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-1 space-y-4">
           <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4">
            <TrendingUp size={18} className="text-brand-medium" />
            <h5 className="text-sm font-bold text-brand-dark dark:text-white">{t('postage_service')}</h5>
          </div>
          <CustomSelect label={`${t('service_type')} *`} value={postageService} options={['B2', 'B1', 'A', 'Priority']} onSelect={setPostageService} />
          <div className="space-y-1.5">
             <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('reference_number')} * <InfoTooltip text={t('info_reference_number')} /></label>
             <Input value={rrn} onChange={(e) => setRrn(e.target.value)} />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center gap-3 border-b border-gray-200 dark:border-white/10 pb-4">
            <MapPin size={18} className="text-brand-medium" />
            <h5 className="text-sm font-bold text-brand-dark dark:text-white">{t('return_address')}</h5>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('address_line_1')} * <InfoTooltip text={t('info_address_line_1')} /></label>
              <Input value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('address_line_2')} <InfoTooltip text={t('info_address_line_2')} /></label>
              <Input value={addressLine2} onChange={(e) => setAddressLine2(e.target.value)} />
            </div>
            <div className="md:col-span-2 grid grid-cols-3 gap-4">
              <div className="space-y-1.5 col-span-2">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('street')} * <InfoTooltip text={t('info_street')} /></label>
                <Input value={streetName} onChange={(e) => setStreetName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('street_number')} * <InfoTooltip text={t('info_street_number')} /></label>
                <Input value={streetNumber} onChange={(e) => setStreetNumber(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 md:col-span-2">
               <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('postal_code')} * <InfoTooltip text={t('info_postal_code')} /></label>
                <Input value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
              </div>
              <Select label={`${t('country')} *`} value={countryCode} onChange={(e) => setCountryCode(e.target.value)}>
                <option value="DE" className="dark:bg-black">DE - Germany</option>
                <option value="CH" className="dark:bg-black">CH - Switzerland</option>
                <option value="AT" className="dark:bg-black">AT - Austria</option>
                <option value="FR" className="dark:bg-black">FR - France</option>
              </Select>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1 flex items-center">{t('city')} * <InfoTooltip text={t('info_city')} /></label>
                <Input value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (view === 'selection') {
    return (
      <div className={`p-10 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500 ${isOnboarding ? 'pt-24' : ''}`}>
        <PageHeader 
          title={t('print_configuration')} 
          breadcrumbs={[{ label: t('settings') }, { label: t('channel_settings') }, { label: 'Print' }]} 
          onBack={goBack}
        />
        <div className="space-y-6">
          <h4 className="text-[10px] font-bold text-gray-500 mb-4">{t('available_layouts')}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div onClick={() => setView('form')} className="aspect-[1.1/1] bg-white dark:bg-[#161616] border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col items-center justify-center gap-6 cursor-pointer hover:border-brand-medium transition-all group">
              <div className="flex flex-col items-center gap-3">
                <div className="w-16 h-16 bg-gray-100 dark:bg-[#262626] flex items-center justify-center mb-1 group-hover:bg-brand-medium group-hover:text-white transition-colors duration-200">
                  <FileText size={32} className="text-gray-600 group-hover:text-white transition-colors" />
                </div>
                <span className="text-sm font-bold text-brand-dark dark:text-white">{t('invoice')}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-brand-dark text-white text-[9px] font-bold">
                 <Settings size={12} strokeWidth={3} /> {t('configure_output')}
              </div>
            </div>
            
            <div className="aspect-[1.1/1] bg-[#f4f4f4] dark:bg-[#161616] border border-dashed border-gray-300 dark:border-gray-700 flex flex-col items-center justify-center gap-3 opacity-50 cursor-not-allowed">
                <Printer size={32} className="text-gray-400" strokeWidth={1.5} />
                <span className="text-[10px] font-bold text-gray-500">{t('add_template')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-10 space-y-8 max-w-5xl mx-auto animate-in slide-in-from-right-4 duration-500 ${isOnboarding ? 'pt-24' : ''}`}>
      <PageHeader 
        title={t('print_configuration')} 
        breadcrumbs={[{ label: t('settings') }, { label: t('channel_settings') }, { label: 'Print' }, { label: t('invoice') }]} 
        onBack={() => setView('selection')}
        actions={
          <div className="flex items-center gap-3 w-72 justify-end">
             <label className="text-[10px] font-bold text-gray-500 whitespace-nowrap flex items-center">Print partner <InfoTooltip text={t('info_print_partner')} /></label>
             <div className="flex-1 max-w-[200px]">
               <Select 
                 value={printPartner}
                 onChange={(e) => setPrintPartner(e.target.value)}
                 className="h-9 py-0 !text-xs"
               >
                 <option value="swiss_post">Swiss Post</option>
                 <option value="dhl_print">DHL Print</option>
                 <option value="iron_mountain">Iron Mountain</option>
               </Select>
             </div>
          </div>
        }
      />
      
      <Card className="p-0 border-gray-200 dark:border-gray-700 shadow-none overflow-hidden">
        <div className="flex bg-[#f4f4f4] dark:bg-[#262626] border-b border-gray-200 dark:border-gray-700">
          {[
            { id: t('print_settings'), icon: Printer, value: 'Print & Envelop Settings' }, 
            { id: t('return_address'), icon: MapPin, value: 'Return Address' }
          ].map(tab => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`flex-1 py-6 flex items-center justify-center gap-3 text-xs font-bold relative transition-all ${
                activeTab === tab.value 
                  ? 'bg-white dark:bg-[#161616] text-brand-dark dark:text-white border-t-2 border-brand-medium' 
                  : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-[#353535]'
              }`}
            >
              <tab.icon size={16} className={activeTab === tab.value ? 'text-brand-medium' : 'text-gray-400'} />
              {tab.id}
            </button>
          ))}
        </div>

        <div className="min-h-[600px] bg-white dark:bg-[#161616]">
          {activeTab === 'Print & Envelop Settings' ? renderTab1() : renderTab2()}
        </div>

        <div className="p-8 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-0 bg-[#f4f4f4] dark:bg-[#262626]">
          <Button 
            variant="ghost" 
            onClick={() => {
              if (activeTab === 'Return Address') {
                setActiveTab('Print & Envelop Settings');
              } else {
                setView('selection');
              }
            }} 
            className="px-10 mr-4 border border-gray-300 dark:border-gray-600"
          >
            {activeTab === 'Print & Envelop Settings' ? t('discard') : t('back')}
          </Button>
          <Button onClick={handlePrimaryAction} className="px-16">
            {activeTab === 'Print & Envelop Settings' ? t('save_continue') : t('finish_config')}
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default PrintConfiguration;
