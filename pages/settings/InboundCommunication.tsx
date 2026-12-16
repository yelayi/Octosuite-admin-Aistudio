
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Button, Table, Thead, Tbody, Tr, Th, Td, Input, Select } from '../../components/UI';
import { Pagination } from '../../components/Pagination';
import { Plus, Search, RefreshCw, SlidersHorizontal, Info, ChevronLeft, ChevronRight, User, Eye, EyeOff, Key, Monitor, Mail, Minus } from '../../components/Icons';
import { useTranslation } from '../../contexts/LanguageContext';

const InboundCommunication: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [view, setView] = useState<'LIST' | 'FORM'>('LIST');
  const [globalSearch, setGlobalSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Mock Data
  const communications = [
    { id: 1, interface: 'EMAIL', status: 'Active', userName: '', sendEmail: 'kodab50454@biowey.com, swisspost@swiss.com', receiveEmail: '', module: 'PDF2XML' },
    { id: 2, interface: 'EMAIL', status: 'Active', userName: '', sendEmail: 'kodab50454@biowey.com, swisspost@swiss.com', receiveEmail: '', module: 'PDF2XML' },
    { id: 3, interface: 'INTERCON', status: 'Active', userName: '', sendEmail: '', receiveEmail: '', module: 'EDI' },
    { id: 4, interface: 'EMAIL', status: 'Active', userName: '', sendEmail: 'kodab50454@biowey.com, swisspost@swiss.com', receiveEmail: '', module: 'PDF2XML' },
    { id: 5, interface: 'EMAIL', status: 'Active', userName: '', sendEmail: '', receiveEmail: 'a.raj@iomarket.in', module: 'EDI' },
    { id: 6, interface: 'INTERCON', status: 'Active', userName: '', sendEmail: '', receiveEmail: '', module: 'EDI' },
    { id: 7, interface: 'OTHER', status: 'Active', userName: '', sendEmail: '', receiveEmail: '', module: 'EDI' },
    { id: 8, interface: 'SFTP', status: 'Active', userName: 'sftp_41420-0000411462-84', sendEmail: '', receiveEmail: '', module: 'EDI' },
  ];

  // Form State
  const [commType, setCommType] = useState('SFTP');
  const [isActive, setIsActive] = useState(true);
  const [senderEmail, setSenderEmail] = useState('');
  const [showError, setShowError] = useState(false);
  
  // SFTP specific state
  const [sftpUser, setSftpUser] = useState('sftp_41420-0000411462-84');
  const [sftpPass, setSftpPass] = useState('');
  const [sftpKey, setSftpKey] = useState('');
  const [showSftpPass, setShowSftpPass] = useState(false);

  const filteredCommunications = communications.filter(c => {
    if (!globalSearch) return true;
    const lowerSearch = globalSearch.toLowerCase();
    return c.interface.toLowerCase().includes(lowerSearch) || 
           c.module.toLowerCase().includes(lowerSearch) ||
           c.sendEmail.toLowerCase().includes(lowerSearch);
  });
  const totalPages = Math.ceil(filteredCommunications.length / itemsPerPage);
  const paginatedCommunications = filteredCommunications.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const goBack = () => navigate('/dashboard');

  const handleSubmit = () => {
    // Simulate validation
    if (!senderEmail && commType === 'EMAIL') {
      setShowError(true);
    } else if (commType === 'SFTP' && !sftpUser) {
       setShowError(true);
    } else {
      setShowError(false);
      setView('LIST');
    }
  };

  const renderList = () => (
    <div className="space-y-6">
      <PageHeader 
        title={t('channel_configuration')} 
        breadcrumbs={[{ label: t('settings') }, { label: t('inbound_channels') }]}
        onBack={goBack}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button onClick={() => setView('FORM')} className="flex items-center gap-2 bg-[#474D22] text-white px-6 h-10 text-[11px]">
          <Plus size={16} strokeWidth={4} /> {t('add_channel')}
        </Button>
      </div>

      <Card className="overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-wrap items-center justify-between gap-4">
          <div className="text-[10px] font-bold text-gray-500">
             {t('active_channels')}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
              <input 
                type="text" 
                placeholder={t('search_resources')} 
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="h-9 pl-9 pr-4 bg-[#F5F7FA] dark:bg-[#262626] border border-transparent focus:border-brand-medium focus:bg-white dark:focus:bg-[#1F1F1F] rounded-sm text-xs w-64 outline-none transition-all"
              />
            </div>
            <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:bg-brand-medium hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors">
              <SlidersHorizontal size={14} />
            </button>
            <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:text-brand-dark dark:hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <Table>
          <Thead>
            <Tr isHeader>
              <Th>{t('communication')}</Th>
              <Th>{t('status')}</Th>
              <Th>{t('user_name')}</Th>
              <Th>{t('sender_email')}</Th>
              <Th>{t('receiver_email')}</Th>
              <Th>Module</Th>
            </Tr>
          </Thead>
          <Tbody>
            {paginatedCommunications.map((comm) => (
              <Tr key={comm.id}>
                <Td className="text-[#161616] dark:text-white font-medium">{comm.interface}</Td>
                <Td>
                   <span className={`inline-block px-2 py-0.5 rounded-sm text-[9px] font-bold ${comm.status === 'Active' ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400' : 'bg-gray-100 text-gray-500'}`}>
                     {comm.status}
                   </span>
                </Td>
                <Td className="text-gray-500 dark:text-gray-400 font-mono text-[11px]">{comm.userName}</Td>
                <Td className="text-gray-500 dark:text-gray-400 max-w-[200px] truncate" title={comm.sendEmail}>{comm.sendEmail}</Td>
                <Td className="text-gray-500 dark:text-gray-400">{comm.receiveEmail}</Td>
                <Td className="text-[#161616] dark:text-white font-medium">{comm.module}</Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
        
        <div className="px-6 py-4 border-t border-gray-200 dark:border-[#393939] flex items-center justify-between gap-2 bg-gray-50/50 dark:bg-[#161616]">
          <div className="text-[10px] font-bold text-gray-400">
            Showing {paginatedCommunications.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filteredCommunications.length)} of {filteredCommunications.length} entries
          </div>
          <Pagination 
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      </Card>
    </div>
  );

  const renderForm = () => (
    <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
      <PageHeader 
        title={t('channel_configuration')}
        breadcrumbs={[{ label: t('settings') }, { label: t('inbound_channels') }, { label: 'New' }]}
        onBack={() => setView('LIST')}
      />

      <div className="text-red-500 text-sm font-medium mb-2 h-5">
         {showError && `${commType} already exists`}
      </div>

      <Card className="p-8 bg-[#161616] border-[#393939] text-gray-200">
         <div className="grid grid-cols-12 gap-8">
            {/* Top Row: Comm Type, Status, Contact */}
            <div className="col-span-12 lg:col-span-4 space-y-2">
               <label className="text-[10px] font-bold text-gray-400">{t('communication')} *</label>
               <div className="relative">
                 <select 
                    value={commType}
                    onChange={(e) => setCommType(e.target.value)}
                    className="w-full bg-black border border-[#393939] text-white h-10 px-3 text-sm focus:border-brand-medium outline-none appearance-none rounded-[2px]"
                 >
                    <option value="SFTP">SFTP</option>
                    <option value="EMAIL">EMAIL</option>
                    <option value="API">API</option>
                 </select>
                 <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-white">
                    <Monitor size={16} />
                 </div>
               </div>
            </div>

            <div className="col-span-12 lg:col-span-4 space-y-2">
               <label className="text-[10px] font-bold text-gray-400">{t('status')} *</label>
               <div className="h-10 flex items-center px-4 bg-black border border-[#393939] justify-between rounded-[2px]">
                  <span className="text-sm text-white">{t('active')}</span>
                  <button 
                    onClick={() => setIsActive(!isActive)}
                    className={`w-8 h-4 rounded-full relative transition-colors ${isActive ? 'bg-white' : 'bg-gray-600'}`}
                  >
                     <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-black transition-transform ${isActive ? 'left-[18px]' : 'left-0.5'}`} />
                  </button>
               </div>
            </div>

            <div className="col-span-12 lg:col-span-4 flex flex-col justify-end items-end space-y-2">
                <span className="text-[10px] text-gray-400">{t('different_communication')}</span>
                <button className="h-9 px-4 border border-brand-medium text-brand-medium hover:bg-brand-medium hover:text-white text-xs font-bold rounded-[14px] transition-colors">
                   {t('contact_us')}
                </button>
            </div>

            {/* SFTP Credentials Section (Conditionally Rendered) */}
            {commType === 'SFTP' && (
              <>
                <div className="col-span-12 pt-4">
                   <h3 className="text-sm font-bold text-white">{"Sftp User Credentials"}</h3>
                </div>

                <div className="col-span-12 lg:col-span-4 space-y-2">
                   <label className="text-[10px] font-bold text-gray-400">{t('user_name')}</label>
                   <div className="relative">
                      <input 
                        type="text" 
                        value={sftpUser}
                        onChange={(e) => setSftpUser(e.target.value)}
                        className="w-full h-10 bg-black border border-[#393939] text-white pl-3 pr-10 text-sm focus:outline-none focus:border-brand-medium rounded-[2px]"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                         <User size={16} />
                      </div>
                   </div>
                </div>

                <div className="col-span-12 lg:col-span-4 space-y-2">
                   <label className="text-[10px] font-bold text-gray-400">Password *</label>
                   <div className="relative">
                      <input 
                        type={showSftpPass ? 'text' : 'password'} 
                        value={sftpPass}
                        placeholder="Password"
                        onChange={(e) => setSftpPass(e.target.value)}
                        className="w-full h-10 bg-black border border-[#393939] text-white pl-3 pr-10 text-sm focus:outline-none focus:border-brand-medium rounded-[2px]"
                      />
                      <button 
                        onClick={() => setShowSftpPass(!showSftpPass)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
                      >
                         {showSftpPass ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                   </div>
                </div>

                <div className="col-span-12 lg:col-span-4 space-y-2">
                   <label className="text-[10px] font-bold text-gray-400">Public key *</label>
                   <div className="relative">
                      <input 
                        type="text" 
                        value={sftpKey}
                        placeholder={"Public Key"}
                        onChange={(e) => setSftpKey(e.target.value)}
                        className="w-full h-10 bg-black border border-[#393939] text-white pl-3 pr-10 text-sm focus:outline-none focus:border-brand-medium rounded-[2px]"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                         <Key size={16} />
                      </div>
                   </div>
                </div>
              </>
            )}

            {/* Sender Email Section - HIDDEN FOR SFTP */}
            {commType !== 'SFTP' && (
              <>
                <div className="col-span-12 lg:col-span-6 space-y-2">
                   <label className="text-[10px] font-bold text-gray-400">{t('sender_email')} *</label>
                   <div className="flex gap-2">
                      <div className={`flex-1 relative ${showError ? 'border border-red-500 rounded-[2px]' : ''}`}>
                         <input 
                            type="email" 
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            placeholder={t('sender_email')}
                            className="w-full h-10 bg-black border border-[#393939] text-white px-3 text-sm focus:outline-none focus:border-brand-medium rounded-[2px]"
                         />
                      </div>
                      <button className="w-10 h-10 rounded-full border border-brand-medium text-brand-medium flex items-center justify-center hover:bg-brand-medium hover:text-white transition-colors">
                         <Plus size={18} />
                      </button>
                   </div>
                   {showError && <p className="text-red-500 text-[10px]">These details are required</p>}
                </div>

                <div className="col-span-12 lg:col-span-6">
                   <div className="border border-[#393939] rounded-[2px] p-4 text-xs text-gray-400 leading-relaxed bg-black/20 relative h-full flex flex-col justify-center">
                      <p className="mb-2">{t('structured_data_info')}</p>
                      <ul className="list-disc pl-5 space-y-1">
                         <li>
                            {t('structured_data_point')} <br/>
                            <span className="text-brand-medium">edigateway@io-market.com</span>
                         </li>
                      </ul>
                   </div>
                </div>
              </>
            )}
         </div>

         <div className="flex justify-end gap-4 mt-12">
            <button 
               onClick={() => setView('LIST')}
               className="h-10 px-8 border border-brand-medium text-brand-medium hover:bg-brand-medium/10 rounded-[18px] text-xs font-bold transition-colors"
            >
               {t('cancel')}
            </button>
            <button 
               onClick={handleSubmit}
               className="h-10 px-8 bg-brand-medium text-white hover:bg-brand-dark rounded-[18px] text-xs font-bold transition-colors shadow-lg"
            >
               {t('save_changes')}
            </button>
         </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 max-w-6xl mx-auto animate-in fade-in duration-500 min-h-screen">
       {view === 'LIST' ? renderList() : renderForm()}
    </div>
  );
};

export default InboundCommunication;
