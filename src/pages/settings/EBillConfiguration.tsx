
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, Button, PageHeader, Input, Select , InfoTooltip, Modal, CustomSelect } from '../../components/UI';
import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2, Eye, Download, Search, ChevronDown } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';
import { useLogs } from '../../contexts/LogsContext';
import { useToast } from '../../contexts/ToastContext';
import { useAuth } from '../../contexts/AuthContext';
import { BillerSearchModal, BillerDirectoryRecord } from '../../components/BillerSearchModal';
import { companiesData, Company } from '../../data/companies';
import { ConfirmModal } from '../../components/ConfirmModal';

type TabType = 'DETAILS' | 'BRANDING';
type LangType = 'GERMAN' | 'FRENCH' | 'ITALIAN' | 'ENGLISH';

const EBillConfiguration: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { addSettingsLog } = useLogs();
  const { success } = useToast();
  const { user } = useAuth();
  
  const queryParams = new URLSearchParams(location.search);
  const isOnboarding = queryParams.get('onboarding') === 'true';
  const initialReadOnly = queryParams.get('readOnly') === 'true';
  const obStep = queryParams.get('step');
  const obType = queryParams.get('type');
  const obCategory = queryParams.get('category');

  const [activeTab, setActiveTab] = useState<TabType>('DETAILS');
  const [activeLang, setActiveLang] = useState<LangType>('ENGLISH');
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [logoFileName, setLogoFileName] = useState<string | null>(null);
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string | null>(null);
  const logoInputRef = React.useRef<HTMLInputElement | null>(null);


  const [isBillerSearchOpen, setIsBillerSearchOpen] = useState<boolean>(false);
  const [isConfigureChoiceModalOpen, setIsConfigureChoiceModalOpen] = useState<boolean>(false);
  const [isSwitchAsCurrentModalOpen, setIsSwitchAsCurrentModalOpen] = useState<boolean>(false);
  const [pendingSwitchBiller, setPendingSwitchBiller] = useState<{ name: string; uid?: string } | null>(null);
  const [isSwitchConfirmModalOpen, setIsSwitchConfirmModalOpen] = useState<boolean>(false);
  const [isReadOnlyState, setIsReadOnlyState] = useState<boolean>(initialReadOnly);
  const [isNewBiller, setIsNewBiller] = useState<boolean>(initialReadOnly ? false : true);

  const handleCreateNewBiller = () => {
    setIsReadOnlyState(false);
    setIsNewBiller(true);
    setFormData({
      legalName: '',
      enterpriseId: '',
      language: 'English',
      sector: 'Miscellaneous',
      displayNameEn: '',
      financialInterfaces: [
        { id: Math.random().toString(), iban: '', iid: '', currency: 'CHF', fileName: '' }
      ]
    });
    setLogoFileName(null);
    setLogoPreviewUrl(null);
    success('New empty eBill configuration created. Fill in details and click Save.');
  };

  const handleSelectBillerRecord = (record: BillerDirectoryRecord) => {
    setIsReadOnlyState(true);
    setIsNewBiller(false);
    setFormData(prev => ({
      ...prev,
      legalName: record.companyName,
      enterpriseId: record.uid,
      displayNameEn: record.companyName,
      financialInterfaces: prev.financialInterfaces.map((fi, idx) => 
        idx === 0 ? { ...fi, iid: record.billerId.slice(-5) } : fi
      )
    }));
    success(`Connected to existing biller: ${record.companyName} (${record.billerId}) in read-only mode`);
    setIsBillerSearchOpen(false);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoPreviewUrl(event.target?.result as string);
        success(`Company logo ${file.name} uploaded successfully.`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteLogo = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLogoFileName(null);
    setLogoPreviewUrl(null);
    if (logoInputRef.current) logoInputRef.current.value = '';
    success('Company logo removed.');
  };

  // Form State
  const uploadedFile = queryParams.get('file');
  const companyParam = queryParams.get('company');
  const isAdminView = !!uploadedFile || (isReadOnlyState && !isNewBiller);

  const [formData, setFormData] = useState({
    legalName: companyParam || 'BX-IOM-01 AG',
    enterpriseId: 'CHE-123.456.789',
    language: 'English',
    sector: 'Miscellaneous',
    displayNameEn: companyParam || 'BX-IOM-01 AG',
    financialInterfaces: [
      { id: '1', iban: '', iid: '00000', currency: 'CHF', fileName: uploadedFile || 'authorization_form.pdf' }
    ]
  });

  React.useEffect(() => {
    if (uploadedFile || companyParam) {
      setFormData(prev => ({
        ...prev,
        legalName: companyParam || prev.legalName,
        displayNameEn: companyParam || prev.displayNameEn,
        financialInterfaces: prev.financialInterfaces.map((fi, idx) =>
          idx === 0 && uploadedFile ? { ...fi, fileName: uploadedFile } : fi
        ),
      }));
    }
  }, [uploadedFile, companyParam]);

  const addFinancialInterface = () => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: [
        ...prev.financialInterfaces,
        { id: Math.random().toString(), iban: '', iid: '00000', currency: 'CHF', fileName: 'authorization_form.pdf' }
      ]
    }));
  };

  const updateFinancialInterface = (id: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: prev.financialInterfaces.map(fi => 
        fi.id === id ? { ...fi, [field]: value } : fi
      )
    }));
  };

  const removeFinancialInterface = (id: string) => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: prev.financialInterfaces.filter(fi => fi.id !== id)
    }));
  };

  const handleDownloadAuthFile = (e: React.MouseEvent, fileName: string) => {
    e.stopPropagation();
    const pdfContent = `%PDF-1.4
% Doc Split eBill Authorization Form
% Document: ${fileName || 'authorization_form.pdf'}
% Organization: ${formData.legalName}
% Enterprise ID: ${formData.enterpriseId}
% Status: Authorized
`;
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'authorization_form.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  const goBack = () => {
    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}`);
    } else {
        navigate('/dashboard');
    }
  };

  const handleFinish = () => {
    setIsSwitchAsCurrentModalOpen(true);
  };

  const confirmFinishSave = (shouldSwitch: boolean) => {
    const primaryFile = formData.financialInterfaces[0]?.fileName || 'authorization_form.pdf';
    const fileList = formData.financialInterfaces.map(f => f.fileName).join(', ');
    addSettingsLog({
      source: 'ebill-auth',
      user: user?.name || 'Admin User',
      company: formData.legalName,
      category: 'eBill Authorization',
      action: isAdminView ? 'Verified' : 'Updated',
      title: `eBill Auth · ${primaryFile}`,
      fileName: primaryFile,
      details: `eBill authorization (${fileList}) and biller configuration updated for ${formData.legalName}.`,
      status: 'success',
      targetPath: `/settings/channels/ebill?file=${encodeURIComponent(primaryFile)}&company=${encodeURIComponent(formData.legalName)}`,
      notify: true,
    });

    if (shouldSwitch) {
      success(`eBill configuration saved and set as current active biller (${formData.legalName}).`);
    } else {
      success('eBill configuration updated successfully.');
    }

    setIsSwitchAsCurrentModalOpen(false);

    if (isOnboarding) {
        navigate(`/onboarding?step=${obStep}&finished=${obType}&category=${obCategory}`);
    } else {
        navigate('/dashboard');
    }
  };

  const renderBillerDetails = () => (
    <div className="space-y-10 animate-in fade-in duration-300">
      {/* Requirements Box */}
      <div className="flex items-start gap-4 p-6 bg-white dark:bg-[#1A1A1A] border-l-4 border-brand-medium">
         <div className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center shrink-0 mt-0.5">
            <Info size={14} className="text-brand-medium" />
         </div>
         <div className="space-y-1">
            <h4 className="text-[10px] font-black text-brand-dark dark:text-white">{t('requirements')}</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
               Images must be in JPEG/PNG format, max 1024x1024px and under 100 KB.
            </p>
         </div>
      </div>

      <div className="space-y-8">
        <h3 className="text-[11px] font-black tracking-[0.05em] text-brand-dark dark:text-brand-bright">{t('biller_details')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('legal_name')} * <InfoTooltip text={t('info_legal_name')} /></label>
              <Input readOnly={isAdminView} value={formData.legalName} onChange={(e) => setFormData({...formData, legalName: e.target.value})} />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('enterprise_id')} <InfoTooltip text={t('info_enterprise_id')} /></label>
              <Input readOnly={isAdminView} value={formData.enterpriseId} onChange={(e) => setFormData({...formData, enterpriseId: e.target.value})} />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('default_language')} * <InfoTooltip text={t('info_default_language')} /></label>
              <Select disabled={isAdminView} value={formData.language} onChange={(e) => setFormData({...formData, language: e.target.value})}>
                 <option>English</option>
                 <option>German</option>
                 <option>French</option>
                 <option>Italian</option>
              </Select>
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('sector')} * <InfoTooltip text={t('info_sector')} /></label>
              <Select disabled={isAdminView} value={formData.sector} onChange={(e) => setFormData({...formData, sector: e.target.value})}>
                 <option>Miscellaneous</option>
                 <option>Manufacturing</option>
                 <option>Logistics</option>
                 <option>Financial</option>
              </Select>
           </div>
        </div>
      </div>

      <div className="space-y-8 pb-4">
        <h3 className="text-[11px] font-black text-brand-dark dark:text-brand-bright uppercase tracking-wider">{t('financial_interface')}</h3>
        
        <div className="space-y-6">
          {formData.financialInterfaces.map((fi, index) => (
            <div key={fi.id} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1.5fr_auto] gap-6 items-end">
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('iban')} * <InfoTooltip text={t('info_iban')} /></label>
                  <Input placeholder="CH..." value={fi.iban} onChange={(e) => updateFinancialInterface(fi.id, 'iban', e.target.value)} />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('iid_clearing')} <InfoTooltip text={t('info_iid_clearing')} /></label>
                  <Input readOnly={isAdminView} value={fi.iid} onChange={(e) => updateFinancialInterface(fi.id, 'iid', e.target.value)} />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('currency')} <InfoTooltip text={t('info_currency')} /></label>
                  <Input value={fi.currency} readOnly className="bg-[#111111] dark:bg-[#111111] text-gray-400 border-gray-800" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">AUTHORIZATION FILE * <InfoTooltip text={t("info_authorization_file")} /></label>
                  <div className="flex items-center justify-between w-full h-10 px-3 border border-gray-200 dark:border-[#333] bg-gray-50/50 dark:bg-[#161616] rounded text-brand-bright">
                    <button 
                      type="button"
                      onClick={() => setPreviewFile(fi.fileName || 'authorization_form.pdf')} 
                      className="flex items-center gap-2 hover:opacity-80 transition-opacity cursor-pointer"
                      title="Preview Authorization File"
                    >
                      <FileText size={16} className="text-brand-medium dark:text-brand-bright" />
                      <span className="font-semibold text-xs text-brand-dark dark:text-brand-bright">PDF</span>
                    </button>
                    <div className="flex items-center gap-3">
                      <button 
                        type="button"
                        onClick={(e) => handleDownloadAuthFile(e, fi.fileName || 'authorization_form.pdf')} 
                        className="text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors cursor-pointer" 
                        title="Download file"
                      >
                        <Download size={15} />
                      </button>
                      <button 
                        type="button"
                        onClick={() => setPreviewFile(fi.fileName || 'authorization_form.pdf')} 
                        className="text-gray-400 hover:text-brand-dark dark:hover:text-white transition-colors cursor-pointer" 
                        title="View file"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
               </div>
               <div className="pb-0">
                 {index === 0 && formData.financialInterfaces.length === 1 ? (
                   !isAdminView ? (
                     <button onClick={addFinancialInterface} className="w-10 h-10 bg-[#474D22] text-white rounded flex items-center justify-center hover:opacity-90 transition-opacity">
                       <Plus size={20} />
                     </button>
                   ) : null
                 ) : (
                   !isAdminView ? (
                     <button onClick={() => removeFinancialInterface(fi.id)} className="w-10 h-10 bg-[#251010] text-[#ff4d4f] border border-[#ff4d4f]/20 rounded flex items-center justify-center hover:bg-[#ff4d4f] hover:text-white transition-colors">
                       <X size={20} />
                     </button>
                   ) : null
                 )}
               </div>
            </div>
          ))}
          
          {!isAdminView && formData.financialInterfaces.length > 1 && (
            <button 
              onClick={addFinancialInterface}
              className="flex items-center gap-2 text-[10px] font-bold text-brand-medium hover:text-brand-dark transition-colors"
            >
               <Plus size={14} />
               ADD ANOTHER
            </button>
          )}
        </div>
      </div>
    </div>
  );

  const renderBranding = () => (
    <div className="space-y-12 animate-in slide-in-from-right-2 duration-300">
      {/* Sub tabs for languages */}
      <div className="flex border-b border-gray-100 dark:border-white/5">
         {(['GERMAN', 'FRENCH', 'ITALIAN', 'ENGLISH'] as LangType[]).map(lang => (
           <button
             key={lang}
             onClick={() => setActiveLang(lang)}
             className={`px-8 py-3 text-[10px] font-black transition-all ${
               activeLang === lang 
               ? 'bg-brand-dark text-white' 
               : 'text-gray-400 hover:text-brand-dark dark:hover:text-white'
             }`}
           >
             {lang}
           </button>
         ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
         {/* Logo Box */}
         <div className="md:col-span-1">
            <input 
              type="file" 
              accept="image/png, image/jpeg, image/jpg" 
              ref={logoInputRef} 
              onChange={handleLogoUpload} 
              className="hidden" 
            />
            <div 
              onClick={() => logoInputRef.current?.click()}
              className="aspect-square border-2 border-dashed border-gray-200 dark:border-gray-800 flex flex-col items-center justify-center gap-4 text-center p-8 hover:border-brand-medium transition-colors cursor-pointer group relative overflow-hidden bg-gray-50/50 dark:bg-[#161616]"
            >
               {logoPreviewUrl ? (
                 <>
                   <img src={logoPreviewUrl} alt="Company Logo" className="w-full h-full object-contain rounded" />
                   <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1">
                     <Camera size={16} /> Change Logo
                   </div>
                   <button 
                     type="button"
                     onClick={handleDeleteLogo}
                     className="absolute top-2 right-2 w-7 h-7 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-md transition-colors z-20 cursor-pointer"
                     title="Remove logo"
                   >
                     <Trash2 size={13} />
                   </button>
                 </>
               ) : (
                 <>
                   <div className="w-12 h-12 flex items-center justify-center text-gray-400 group-hover:text-brand-medium transition-colors">
                      <Camera size={32} strokeWidth={1.5} />
                   </div>
                   <div>
                      <p className="text-[10px] font-black text-gray-400">{t('company_logo')}</p>
                      <p className="text-[9px] text-gray-400 font-bold mt-1">PNG/JPG</p>
                   </div>
                 </>
               )}
            </div>
            {logoFileName && (
              <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium mt-2 truncate text-center">
                {logoFileName}
              </p>
            )}
         </div>

         {/* Form Fields */}
         <div className="md:col-span-2 space-y-8">
            <div className="space-y-2">
               <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('display_name')} ({activeLang}) * <InfoTooltip text={t('info_display_name')} /></label>
               <Input 
                 value={activeLang === 'ENGLISH' ? formData.displayNameEn : ''} 
                 placeholder={activeLang === 'ENGLISH' ? '' : `Enter ${activeLang.toLowerCase()} name`}
                 onChange={(e) => activeLang === 'ENGLISH' && setFormData({...formData, displayNameEn: e.target.value})}
               />
               <p className="text-[10px] text-gray-400 font-medium italic mt-2">
                 This name will be visible to end-customers in their eBill portal.
               </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('email_address')} <InfoTooltip text={t('info_email_address')} /></label>
                  <Input placeholder="" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('website')} <InfoTooltip text={t('info_website')} /></label>
                  <Input placeholder="" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('phone_country_code')} <InfoTooltip text={t('info_phone_country_code')} /></label>
                  <Input placeholder="" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('phone_number')} <InfoTooltip text={t('info_phone_number')} /></label>
                  <Input placeholder="" />
               </div>
            </div>

            <div className="border-t border-gray-100 dark:border-white/5 pt-8 space-y-8">
               <h4 className="text-[11px] font-black text-brand-dark dark:text-brand-bright">{t('physical_address')}</h4>
               
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('street')} * * <InfoTooltip text={t('info_street')} /></label>
                     <Input placeholder="" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('street_number')} <InfoTooltip text={t('info_street_number')} /></label>
                     <Input placeholder="" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('postal_code')} * <InfoTooltip text={t('info_postal_code')} /></label>
                     <Input placeholder="" />
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('city')} * <InfoTooltip text={t('info_city')} /></label>
                     <Input placeholder="" />
                  </div>
               </div>

               <div className="space-y-2 w-full">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('country')} * <InfoTooltip text={t('info_country')} /></label>
                  <Input placeholder="" />
               </div>
            </div>
         </div>
      </div>
    </div>
  );

  return (
    <div className={`p-10 max-w-5xl mx-auto min-h-screen space-y-10 animate-in fade-in duration-500 ${isOnboarding ? 'pt-24' : ''}`}>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <PageHeader 
          title={t('ebill_configuration')}
          breadcrumbs={[{ label: 'SETTINGS' }, { label: 'CHANNELS' }, { label: 'EBILL' }]}
          onBack={goBack}
        />
        <div className="flex items-center gap-3">
          <Button
            onClick={() => setIsBillerSearchOpen(true)}
            className="bg-[#474D22] hover:bg-[#3a3f1c] text-white text-xs font-semibold gap-1.5 shadow-sm h-11 px-6"
          >
            <Search size={15} />
            Search & Switch
          </Button>
        </div>
      </div>

      <Card className="p-0 overflow-hidden shadow-sm border-gray-200 dark:border-white/10">
        {/* Top Tab Bar */}
        <div className="flex border-b border-gray-100 dark:border-white/5 bg-[#f4f4f4] dark:bg-[#1A1A1A]">
           <button 
             onClick={() => setActiveTab('DETAILS')}
             className={`flex-1 py-4 text-[10px] font-black transition-all border-t-2 ${
               activeTab === 'DETAILS' 
               ? 'bg-white dark:bg-[#111111] text-brand-dark dark:text-white border-brand-medium' 
               : 'text-gray-400 border-transparent hover:text-brand-dark dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
             }`}
           >
             {t('biller_details')}
           </button>
           <button 
             onClick={() => setActiveTab('BRANDING')}
             className={`flex-1 py-4 text-[10px] font-black transition-all border-t-2 ${
               activeTab === 'BRANDING' 
               ? 'bg-white dark:bg-[#111111] text-brand-dark dark:text-white border-brand-medium' 
               : 'text-gray-400 border-transparent hover:text-brand-dark dark:hover:text-white hover:bg-white/50 dark:hover:bg-white/5'
             }`}
           >
             {t('branding')}
           </button>
        </div>

        {/* Content Area */}
        <div className="p-10 min-h-[500px] bg-white dark:bg-[#111111]">
           {activeTab === 'DETAILS' ? renderBillerDetails() : renderBranding()}
        </div>

        {/* Footer Actions */}
        <div className="px-10 py-6 border-t border-gray-100 dark:border-white/5 flex justify-between items-center bg-gray-50/50 dark:bg-[#1A1A1A]">
           {isReadOnlyState && !isNewBiller ? (
              <div className="flex items-center gap-4 flex-wrap">
                 <span className="text-xs text-gray-400 font-medium">Read-Only View</span>
                 <button
                   type="button"
                   onClick={() => {
                     setIsReadOnlyState(false);
                     success('Configuration unlocked for editing.');
                   }}
                   className="text-xs text-gray-400 hover:text-gray-200 underline underline-offset-4 transition-colors cursor-pointer"
                 >
                   Edit this configuration
                 </button>
                 <Button
                   type="button"
                   onClick={() => {
                     setPendingSwitchBiller({ name: formData.legalName, uid: formData.enterpriseId });
                     setIsSwitchConfirmModalOpen(true);
                   }}
                   className="bg-[#474D22] hover:bg-[#3a3f1c] text-white text-xs px-5 h-9"
                 >
                   Change to this biller
                 </Button>
              </div>
           ) : <span />}

           <div className="flex gap-3">
             {isReadOnlyState && !isNewBiller ? (
                <Button onClick={goBack} className="px-10 bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200">
                  Back
                </Button>
             ) : activeTab === 'DETAILS' ? (
               <>
                  <Button variant="ghost" onClick={goBack} className="px-10 bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800">
                    Cancel
                  </Button>
                  <Button onClick={() => setActiveTab('BRANDING')} className="px-14 shadow-lg !bg-brand-dark hover:!bg-brand-medium">
                    Save Next
                  </Button>
               </>
             ) : (
               <>
                  <Button variant="ghost" onClick={() => setActiveTab('DETAILS')} className="px-10 bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800">
                    Back
                  </Button>
                  <Button onClick={handleFinish} className="px-14 shadow-lg !bg-brand-dark hover:!bg-brand-medium">
                    Save
                  </Button>
               </>
             )}
           </div>
        </div>
      </Card>





      <ConfirmModal
        isOpen={isSwitchAsCurrentModalOpen}
        onClose={() => confirmFinishSave(false)}
        onConfirm={() => confirmFinishSave(true)}
        title="Set as Current Biller?"
        message={`Do you want to switch and set "${formData.legalName || 'this biller'}" as your current active biller?`}
        confirmText="Yes, Switch"
        cancelText="No, Save Only"
        destructive={false}
      />

      <ConfirmModal
        isOpen={isSwitchConfirmModalOpen}
        onClose={() => {
          setIsSwitchConfirmModalOpen(false);
          setPendingSwitchBiller(null);
        }}
        onConfirm={() => {
          if (pendingSwitchBiller) {
            const selectedName = pendingSwitchBiller.name;
            const isGeberit = selectedName.toLowerCase().includes('geberit');
            const isSika = selectedName.toLowerCase().includes('sika');
            const isLonza = selectedName.toLowerCase().includes('lonza');

            setIsReadOnlyState(false);
            setIsNewBiller(false);
            setFormData({
              legalName: selectedName,
              enterpriseId: pendingSwitchBiller.uid || (isGeberit ? 'CHE-101.234.567' : isSika ? 'CHE-222.333.444' : isLonza ? 'CHE-333.444.555' : 'CHE-123.456.789'),
              language: 'English',
              sector: isGeberit ? 'Manufacturing' : isSika ? 'Chemicals' : isLonza ? 'Pharma' : 'Miscellaneous',
              displayNameEn: selectedName,
              financialInterfaces: [
                { id: '1', iban: isGeberit ? 'CH9300000000000000001' : 'CH9300000000000000009', iid: '41010', currency: 'CHF', fileName: `${selectedName.toLowerCase().replace(/[^a-z0-9]/g, '_')}_auth.pdf` }
              ]
            });
            success(`Switched active biller to ${selectedName}. Existing biller paused; routing continues with new biller.`);
          }
          setIsSwitchConfirmModalOpen(false);
          setPendingSwitchBiller(null);
        }}
        title="Switch Active Biller?"
        message={`Are you sure you want to switch to "${pendingSwitchBiller?.name}"? Your existing biller will be paused and eBill routing will continue with this new biller.`}
        confirmText="Yes, Switch"
        cancelText="Cancel"
        destructive={false}
      />

      <Modal
        isOpen={isConfigureChoiceModalOpen}
        onClose={() => setIsConfigureChoiceModalOpen(false)}
        title="Configure eBill Biller"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 py-4">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Choose how you would like to configure your eBill biller:
          </p>
          <div className="grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={() => {
                setIsConfigureChoiceModalOpen(false);
                setIsBillerSearchOpen(true);
              }}
              className="w-full text-left p-4 rounded border border-gray-200 dark:border-[#333] hover:border-brand-medium dark:hover:border-brand-bright bg-gray-50/50 dark:bg-[#161616] hover:bg-white dark:hover:bg-[#1f1f1f] transition-all cursor-pointer group"
            >
              <p className="text-xs font-bold text-brand-dark dark:text-white group-hover:text-brand-medium">
                Search Biller
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                Search the eBill network directory to view or switch to an existing biller.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsConfigureChoiceModalOpen(false);
                handleCreateNewBiller();
              }}
              className="w-full text-left p-4 rounded border border-gray-200 dark:border-[#333] hover:border-brand-medium dark:hover:border-brand-bright bg-gray-50/50 dark:bg-[#161616] hover:bg-white dark:hover:bg-[#1f1f1f] transition-all cursor-pointer group"
            >
              <p className="text-xs font-bold text-brand-dark dark:text-white group-hover:text-brand-medium">
                Configure New
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
                Create a brand new empty eBill configuration and fill in custom details.
              </p>
            </button>
          </div>
        </div>
      </Modal>

      <BillerSearchModal
        isOpen={isBillerSearchOpen}
        onClose={() => setIsBillerSearchOpen(false)}
        existingCompanies={companiesData}
        onSelectCompany={(companyId, mode) => {
          const comp = companiesData.find(c => c.id === companyId);
          const name = comp ? comp.name : (typeof companyId === 'string' ? companyId : 'Company');
          setIsBillerSearchOpen(false);

          const isGeberit = name.toLowerCase().includes('geberit');
          const isSika = name.toLowerCase().includes('sika');
          const isLonza = name.toLowerCase().includes('lonza');
          const isSwisscom = name.toLowerCase().includes('swisscom');
          const isMigros = name.toLowerCase().includes('migros');

          const filledData = {
            legalName: name,
            enterpriseId: comp?.uid || (isGeberit ? 'CHE-101.234.567' : isSika ? 'CHE-222.333.444' : isLonza ? 'CHE-333.444.555' : isSwisscom ? 'CHE-111.222.333' : isMigros ? 'CHE-999.888.777' : 'CHE-123.456.789'),
            language: 'English',
            sector: isGeberit ? 'Manufacturing' : isSika ? 'Chemicals' : isLonza ? 'Pharma' : isSwisscom ? 'Telecommunications' : isMigros ? 'Retail' : (comp?.sector || 'Miscellaneous'),
            displayNameEn: name,
            financialInterfaces: [
              { id: '1', iban: isGeberit ? 'CH9300000000000000001' : isSika ? 'CH4400000000000000002' : 'CH1200000000000000003', iid: '41010', currency: 'CHF', fileName: `${name.toLowerCase().replace(/[^a-z0-9]/g, '_')}_auth.pdf` }
            ]
          };

          if (mode === 'switch') {
            setPendingSwitchBiller({ name, uid: filledData.enterpriseId });
            setIsSwitchConfirmModalOpen(true);
          } else {
            setIsReadOnlyState(true);
            setIsNewBiller(false);
            setFormData(filledData);
            success(`Viewing ${name} in Read-Only Mode`);
          }
        }}
        onAddBillerCompany={(record) => {
          handleSelectBillerRecord(record);
        }}
        cancelLabel="Cancel"
      />

      {previewFile && (
        <Modal
          isOpen={true}
          onClose={() => setPreviewFile(null)}
          title={`Authorization File Preview - ${previewFile}`}
          maxWidth="max-w-4xl"
        >
          <div className="bg-gray-50 dark:bg-[#1A1A1A] rounded-b-lg h-[80vh] min-h-[600px] w-full flex items-center justify-center border-t border-gray-100 dark:border-white/5 overflow-hidden">
            <iframe 
              src="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" 
              className="w-full h-full border-0"
              title="PDF Preview"
            />
          </div>
        </Modal>
      )}
    </div>
  );
};

export default EBillConfiguration;
