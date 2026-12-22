
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader, Card, Table, Thead, Tbody, Tr, Th, Td, Input, Button, Modal, PageSkeleton } from '../components/UI';
import { Search, Building, MoreHorizontal, Filter, Plus, ArrowUpRight, FileText, Zap, Mail, Printer, Archive, Server, Eye, Upload } from '../components/Icons';
import { companiesData, Company } from '../data/companies';
import { ChannelType } from '../types';
import { BrandLogo } from '../components/BrandLogo';
import { BillerSearchModal, BillerDirectoryRecord } from '../components/BillerSearchModal';
import { useTranslation } from '../contexts/LanguageContext';
import { useLogs } from '../contexts/LogsContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { Wc } from '../wc/library';
import { companyItems } from '../wc/adapters';
import { Tabs, StatusBadge, DsButton, FileUpload } from '../wc/ds';

const Companies: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { addSettingsLog } = useLogs();
  const { success } = useToast();
  const { user } = useAuth();
  const [companies, setCompanies] = useState<Company[]>(companiesData);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterChannel, setFilterChannel] = useState('All');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isBillerSearchOpen, setIsBillerSearchOpen] = useState(false);
  const [isUploadAuthOpen, setIsUploadAuthOpen] = useState(false);
  const [uploadAuthCompany, setUploadAuthCompany] = useState(companiesData[0]?.name || 'Acme Corp');
  const [uploadAuthFileName, setUploadAuthFileName] = useState('');
  const [previewFile, setPreviewFile] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'directory' | 'verification'>('directory');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);
  
  // Verification Requests
  const [verificationRequests, setVerificationRequests] = useState([
    { id: '1', companyName: 'Acme Corp', fileName: 'ebill_auth_acme.pdf', date: '2026-07-23', status: 'Pending' },
    { id: '2', companyName: 'Globex Inc', fileName: 'mandate_globex.pdf', date: '2026-07-22', status: 'Pending' }
  ]);
  


  // New Company Form State
  const [newCompany, setNewCompany] = useState({
    firstName: '',
    lastName: '',
    streetName: '',
    streetPostalCode: '',
    cityName: '',
    countryCode: '',
    bankIdentification: '',
    iban: '',
    bankCountryKey: '',
    emailAddress: '',
    phoneNumber: '',
    companyCode: '',
    validFrom: '',
    taxNumber: ''
  });

  const handleAddCompany = () => {
    const label = newCompany.companyCode.trim() || `${newCompany.firstName} ${newCompany.lastName}`.trim() || 'New Organization';
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: label,
      category: 'Organization Profile',
      action: 'Created',
      title: `Company Created · ${label}`,
      details: `Added new organization profile for ${label}${newCompany.emailAddress ? ` (${newCompany.emailAddress})` : ''}.`,
      status: 'success',
      targetPath: '/companies',
      notify: false,
    });
    success(`Company "${label}" created.`);
    setIsAddModalOpen(false);
    // Reset form
    setNewCompany({
      firstName: '',
      lastName: '',
      streetName: '',
      streetPostalCode: '',
      cityName: '',
      countryCode: '',
      bankIdentification: '',
      iban: '',
      bankCountryKey: '',
      emailAddress: '',
      phoneNumber: '',
      companyCode: '',
      validFrom: '',
      taxNumber: ''
    });
  };

  const handleUploadAuthorization = () => {
    const finalFileName = (uploadAuthFileName.trim() || `ebill_auth_${uploadAuthCompany.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`);
    const today = new Date().toISOString().slice(0, 10);
    const newReq = {
      id: String(Date.now()),
      companyName: uploadAuthCompany,
      fileName: finalFileName,
      date: today,
      status: 'Pending',
    };
    setVerificationRequests(prev => [newReq, ...prev]);
    addSettingsLog({
      source: 'ebill-auth',
      user: user?.name || 'Admin User',
      company: uploadAuthCompany,
      category: 'eBill Authorization',
      action: 'Uploaded',
      title: `eBill Auth Uploaded · ${finalFileName}`,
      fileName: finalFileName,
      details: `eBill authorization file ${finalFileName} uploaded for ${uploadAuthCompany} and queued for verification.`,
      status: 'info',
      targetPath: `/settings/channels/ebill?file=${encodeURIComponent(finalFileName)}&company=${encodeURIComponent(uploadAuthCompany)}`,
      notify: true,
    });
    success(`Uploaded ${finalFileName} and sent notification.`);
    setUploadAuthFileName('');
    setIsUploadAuthOpen(false);
  };

  const handleNotifyVerification = (req: { id: string; companyName: string; fileName: string; status: string }) => {
    setVerificationRequests(prev =>
      prev.map(item => (item.id === req.id ? { ...item, status: 'Verified' } : item))
    );
    addSettingsLog({
      source: 'ebill-auth',
      user: user?.name || 'Admin User',
      company: req.companyName,
      category: 'eBill Authorization',
      action: 'Verified',
      title: `eBill Auth Verified · ${req.fileName}`,
      fileName: req.fileName,
      details: `eBill authorization file ${req.fileName} for ${req.companyName} verified and partner notified.`,
      status: 'success',
      targetPath: `/settings/channels/ebill?file=${encodeURIComponent(req.fileName)}&company=${encodeURIComponent(req.companyName)}`,
      notify: true,
    });
    success(`Verification notification sent for ${req.companyName}.`);
  };
  
  const handleAddBillerCompany = (record: BillerDirectoryRecord) => {
    const initials = record.companyName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('');

    const addedCompany: Company = {
      id: `c-${Date.now()}`,
      name: record.companyName,
      sector: record.sector,
      uid: record.uid,
      address: '',
      zip: '',
      city: record.city,
      country: record.country,
      contactEmail: record.email,
      status: 'Active',
      logo: initials || 'BL',
      transactionCount: 0,
      automateProcess: true,
      avoidDuplicateFiles: true,
      channels: [
        { type: ChannelType.EBILL, status: 'Active', identifier: record.billerId },
      ],
      inboundChannels: [],
    };

    setCompanies((prev) => [addedCompany, ...prev]);
    addSettingsLog({
      user: user?.name || 'Admin User',
      company: record.companyName,
      category: 'Organization Profile',
      action: 'Created',
      title: `Biller Added · ${record.companyName}`,
      details: `Added eBill biller ${record.companyName} (Biller ID: ${record.billerId}) to Companies directory.`,
      status: 'success',
      targetPath: '/companies',
      notify: false,
    });
    success(`Added "${record.companyName}" (${record.billerId}) to Companies.`);
  };

  // Column Filters
  const [filters, setFilters] = useState<Record<string, string>>({});

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const filteredCompanies = useMemo(() => {
    return companies.filter(company => {
      // Global Search
      const matchesSearch = company.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            company.uid.toLowerCase().includes(searchTerm.toLowerCase());
      
      // Top Tab Channel Filter
      const matchesChannel = filterChannel === 'All' || 
          company.channels.some(c => c.type === filterChannel && c.status === 'Active') || 
          company.inboundChannels?.some(c => c.type === filterChannel && c.status === 'Active');
      
      if (!matchesSearch || !matchesChannel) return false;

      // Column Filters
      return Object.entries(filters).every(([key, value]) => {
        if (!value) return true;
        
        // Special handling for composed or specific fields
        if (key === 'location') {
            const locationStr = `${company.city} ${company.country}`;
            return locationStr.toLowerCase().includes((value as string).toLowerCase());
        }
        
        const itemValue = String(company[key as keyof typeof company] || '').toLowerCase();
        return itemValue.includes((value as string).toLowerCase());
      });
    });
  }, [companies, searchTerm, filterChannel, filters]);

  const getChannelIcon = (type: ChannelType) => {
    switch (type) {
      case ChannelType.EBILL: return <FileText size={13} className="text-white" strokeWidth={2} />;
      case ChannelType.EDI: return <Zap size={13} className="text-white" strokeWidth={2} />;
      case ChannelType.EMAIL: return <Mail size={13} className="text-white" strokeWidth={2} />;
      case ChannelType.PRINT: return <Printer size={13} className="text-white" strokeWidth={2} />;
      case ChannelType.SFTP: return <Archive size={13} className="text-white" strokeWidth={2} />;
      case ChannelType.API: return <Server size={13} className="text-white" strokeWidth={2} />;
      default: return null;
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title={t('companies')} 
        breadcrumbs={[{ label: t('main') }, { label: t('companies') }]}
        actions={
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="flex items-center gap-2 whitespace-nowrap shrink-0"
              onClick={() => setIsBillerSearchOpen(true)}
            >
              <Search size={15} /> Search Biller
            </Button>
            <Button className="flex items-center gap-2 shadow-lg tour-step-company-add whitespace-nowrap shrink-0" onClick={() => setIsAddModalOpen(true)}>
                <Plus size={16} /> {t('new_company')}
            </Button>
          </div>
        }
      />

      <Tabs
        className="mb-6"
        aria-label="Companies"
        value={activeTab}
        onChange={(id) => setActiveTab(id)}
        items={[
          { id: 'directory', label: 'Companies Directory' },
          { id: 'verification', label: 'Verification Requests', count: verificationRequests.length || undefined },
        ]}
      />

      <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">
        {activeTab === 'directory' ? (
        // Company directory from the shared library; the admin's own table is the fallback.
        <Wc
          name="OrganisationList"
          // TODO(backend): drop `companies` and set autoFetch to let the library load /cdm companies.
          companies={companyItems()}
          autoFetch={false}
          onRowClick={(company: any) => navigate(`/companies/${company.id}`)}
          onManage={(company: any) => navigate(`/companies/${company.id}`)}
          fallback={
        <>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-wrap items-center justify-between gap-4">
            {/* Filters with Common Tab Style */}
           <div className="flex items-center gap-1 bg-[#F5F7FA] dark:bg-[#262626] p-1 rounded-md tour-step-company-filters">
              {['All', ChannelType.EBILL, ChannelType.EMAIL, ChannelType.PRINT, ChannelType.API].map(channel => (
                  <button 
                    key={channel}
                    onClick={() => setFilterChannel(channel)}
                    className={`h-8 px-4 text-[10px] font-bold transition-all rounded-sm ${
                        filterChannel === channel 
                        ? 'bg-white dark:bg-[#161616] text-brand-dark dark:text-white shadow-sm' 
                        : 'text-gray-500 hover:text-brand-dark dark:hover:text-white'
                    }`}
                  >
                      {channel === 'All' ? t('all') : channel}
                  </button>
              ))}
           </div>

           <div className="relative group w-64 tour-step-company-search">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-brand-medium transition-colors" />
              <input 
                type="text" 
                placeholder={t('search_companies')} 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9 pl-9 pr-4 bg-[#F5F7FA] dark:bg-[#262626] border border-transparent focus:border-brand-medium focus:bg-white dark:focus:bg-[#1F1F1F] rounded-sm text-xs w-full outline-none transition-all"
              />
           </div>
        </div>

        <div className="tour-step-company-table">
          <Table>
          <Thead>
            <Tr isHeader>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('company_name')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder={t('filter_placeholder')}
                    onChange={(e) => handleFilterChange('name', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('sector')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder={t('filter_placeholder')}
                    onChange={(e) => handleFilterChange('sector', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <div className="flex flex-col gap-1.5 pb-1">
                  <span className="text-[10px] font-bold text-gray-500">{t('location')}</span>
                  <input 
                    className="w-full bg-white dark:bg-[#1F1F1F] border border-gray-200 dark:border-gray-700 rounded-sm h-7 text-[10px] px-2 focus:outline-none focus:border-brand-medium transition-colors"
                    placeholder={t('filter_placeholder')}
                    onChange={(e) => handleFilterChange('location', e.target.value)}
                  />
                </div>
              </Th>
              <Th>
                <span className="text-[10px] font-bold text-gray-500">{t('channels_in_out')}</span>
              </Th>
              <Th>
                <span className="text-[10px] font-bold text-gray-500">{t('status')}</span>
              </Th>
              <Th className="text-right align-bottom pb-3">{t('actions')}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {filteredCompanies.map((company) => (
              <Tr 
                key={company.id} 
                onClick={() => navigate(`/companies/${company.id}`)}
                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1A1A1A] transition-colors"
              >
                <Td>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-brand-light dark:bg-[#262626] border border-gray-200 dark:border-[#333] flex items-center justify-center text-xs font-bold text-brand-dark dark:text-white">
                      {company.logo}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-brand-dark dark:text-white">{company.name}</p>
                      <p className="text-[10px] text-gray-500 font-medium font-mono">{company.uid}</p>
                    </div>
                  </div>
                </Td>
                <Td className="text-sm text-gray-600 dark:text-gray-300">{company.sector}</Td>
                <Td className="text-sm text-gray-600 dark:text-gray-300">{company.city}, {company.country}</Td>
                <Td>
                  <div className="flex items-center gap-2">
                    {/* Inbound Channels */}
                    <div className="flex gap-1">
                        {company.inboundChannels?.filter(c => c.status === 'Active').map((c, i) => (
                            <div key={i} className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center" title={`In: ${c.type}`}>
                                {getChannelIcon(c.type)}
                            </div>
                        ))}
                    </div>
                    <div className="h-4 w-px bg-gray-300 dark:bg-gray-700"></div>
                    {/* Outbound Channels */}
                    <div className="flex gap-1">
                        {company.channels.filter(c => c.status === 'Active').map((c, i) => (
                            <div key={i} className="w-6 h-6 rounded-full bg-brand-medium flex items-center justify-center" title={`Out: ${c.type}`}>
                                {getChannelIcon(c.type)}
                            </div>
                        ))}
                    </div>
                  </div>
                </Td>
                <Td>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                    company.status === 'Active' 
                      ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30' 
                      : company.status === 'Onboarding'
                      ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/30'
                      : 'bg-gray-100 text-gray-500 border-gray-200 dark:bg-[#262626] dark:text-gray-400 dark:border-[#333]'
                  }`}>
                    {company.status}
                  </span>
                </Td>
                <Td className="text-right">
                  <button className="text-brand-medium hover:text-brand-dark transition-colors">
                    <ArrowUpRight size={16} />
                  </button>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
        </div>
        </>
          }
        />
        ) : (
          <div className="tour-step-company-table">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-brand-dark dark:text-white">eBill Authorization &amp; Verification</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">Uploaded eBill authorization files automatically notify operators in Header Notifications.</p>
              </div>
              <Button variant="outline" className="h-8 text-xs px-3 flex items-center gap-2" onClick={() => setIsUploadAuthOpen(true)}>
                <Upload size={14} /> Upload Authorization
              </Button>
            </div>
            <Table>
              <Thead>
                <Tr isHeader>
                  <Th>Company Name</Th>
                  <Th>Authorization File</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {verificationRequests.length === 0 ? (
                  <Tr>
                    <Td colSpan={5} className="text-center py-8 text-gray-500">No pending verification requests.</Td>
                  </Tr>
                ) : verificationRequests.map(req => (
                  <Tr key={req.id}>
                    <Td>
                      <span className="text-sm font-medium">{req.companyName}</span>
                    </Td>
                    <Td>
                      <DsButton variant="link" size="sm" className="text-xs" leftIcon={<FileText size={13} />} onClick={() => setPreviewFile(req.fileName)}>
                        {req.fileName}
                      </DsButton>
                    </Td>
                    <Td>
                      <span className="text-xs text-gray-500 tabular-nums">{req.date}</span>
                    </Td>
                    <Td>
                      <StatusBadge status={req.status} toneMap={{ verified: 'success' }} />
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        {req.status !== 'Verified' && (
                          <Button variant="ghost" className="h-7 text-xs px-3 border border-gray-200 dark:border-[#393939]" onClick={() => handleNotifyVerification(req)}>
                            Verify &amp; Notify
                          </Button>
                        )}
                        <Button variant="outline" className="h-7 text-xs px-3" onClick={() => navigate(`/settings/channels/ebill?file=${encodeURIComponent(req.fileName)}&company=${encodeURIComponent(req.companyName)}`)}>
                          Open Configuration
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </div>
        )}
      </Card>

      {/* "New company" form from the shared library; the admin's own modal is the fallback. */}
      <Wc
        name="CreateCompanyModal"
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={t('new_company')}
        // TODO(backend): remove createCompanyFn to let the library POST to /cdm (createCompany).
        createCompanyFn={async (form: any) => {
          const label = form.customerName1 || 'New Organization';
          addSettingsLog({
            user: user?.name || 'Admin User',
            company: label,
            category: 'Organization Profile',
            action: 'Created',
            title: `Company Created · ${label}`,
            details: `Added new organization profile for ${label}${form.emailAddress ? ` (${form.emailAddress})` : ''}.`,
            status: 'success',
            targetPath: '/companies',
            notify: false,
          });
          return form;
        }}
        onSuccess={() => setIsAddModalOpen(false)}
        fallback={
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={t('new_company')}
        maxWidth="max-w-4xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddModalOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleAddCompany}>
              {t('save')}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 gap-y-6">
          {/* Row 1 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">First name *</label>
            <Input 
              value={newCompany.firstName}
              onChange={(e) => setNewCompany({...newCompany, firstName: e.target.value})}
              placeholder="e.g. John"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Last name *</label>
            <Input 
              value={newCompany.lastName}
              onChange={(e) => setNewCompany({...newCompany, lastName: e.target.value})}
              placeholder="e.g. Doe"
              required
            />
          </div>

          {/* Row 2 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Company code *</label>
            <Input 
              value={newCompany.companyCode}
              onChange={(e) => setNewCompany({...newCompany, companyCode: e.target.value})}
              placeholder="Enter Code"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Valid from *</label>
            <Input 
              type="date"
              value={newCompany.validFrom}
              onChange={(e) => setNewCompany({...newCompany, validFrom: e.target.value})}
              required
            />
          </div>

          {/* Row 3 - Full Width for Street Name */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Street name *</label>
            <Input 
              value={newCompany.streetName}
              onChange={(e) => setNewCompany({...newCompany, streetName: e.target.value})}
              placeholder="123 Business Ave"
              required
            />
          </div>

          {/* Row 4 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Postal code *</label>
            <Input 
              value={newCompany.streetPostalCode}
              onChange={(e) => setNewCompany({...newCompany, streetPostalCode: e.target.value})}
              placeholder="e.g. 10001"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">City name *</label>
            <Input 
              value={newCompany.cityName}
              onChange={(e) => setNewCompany({...newCompany, cityName: e.target.value})}
              placeholder="City"
              required
            />
          </div>

          {/* Row 5 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Country code *</label>
            <Input 
              value={newCompany.countryCode}
              onChange={(e) => setNewCompany({...newCompany, countryCode: e.target.value})}
              placeholder="e.g. LV, US"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Tax number *</label>
            <Input 
              value={newCompany.taxNumber}
              onChange={(e) => setNewCompany({...newCompany, taxNumber: e.target.value})}
              placeholder="Tax ID"
              required
            />
          </div>

          {/* Row 6 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Email address *</label>
            <Input 
              type="email"
              value={newCompany.emailAddress}
              onChange={(e) => setNewCompany({...newCompany, emailAddress: e.target.value})}
              placeholder="contact@company.com"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Phone number *</label>
            <Input 
              type="tel"
              value={newCompany.phoneNumber}
              onChange={(e) => setNewCompany({...newCompany, phoneNumber: e.target.value})}
              placeholder="+1 234 567 890"
              required
            />
          </div>

          {/* Row 7 - Full width for IBAN */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">IBAN *</label>
            <Input 
              className="font-mono"
              value={newCompany.iban}
              onChange={(e) => setNewCompany({...newCompany, iban: e.target.value})}
              placeholder="International Bank Account Number"
              required
            />
          </div>

          {/* Row 8 */}
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Bank identifier *</label>
            <Input 
              value={newCompany.bankIdentification}
              onChange={(e) => setNewCompany({...newCompany, bankIdentification: e.target.value})}
              placeholder="e.g. BIC/SWIFT"
              required
            />
          </div>
          <div className="space-y-1.5 col-span-1">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400 ml-1">Bank country key *</label>
            <Input 
              value={newCompany.bankCountryKey}
              onChange={(e) => setNewCompany({...newCompany, bankCountryKey: e.target.value})}
              placeholder="e.g. US, CH"
              required
            />
          </div>
        </div>
      </Modal>
        }
      />

      {previewFile && (
        <Modal
          isOpen={true}
          onClose={() => setPreviewFile(null)}
          title={`File Preview - ${previewFile}`}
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

      <Modal
        isOpen={isUploadAuthOpen}
        onClose={() => setIsUploadAuthOpen(false)}
        title="Upload eBill Authorization File"
        maxWidth="max-w-lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsUploadAuthOpen(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleUploadAuthorization}>
              Upload &amp; Notify
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-gray-500 dark:text-gray-400">Company *</label>
            <Input
              value={uploadAuthCompany}
              onChange={(e) => setUploadAuthCompany(e.target.value)}
              placeholder="e.g. Acme Corp"
            />
          </div>
          <div className="space-y-1.5">
            <FileUpload
              label="Authorization PDF"
              required
              accept=".pdf"
              onFiles={(files) => {
                if (files[0]) setUploadAuthFileName(files[0].name);
              }}
            />
            {uploadAuthFileName && (
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                Selected: {uploadAuthFileName}
              </p>
            )}
          </div>
        </div>
      </Modal>

      <BillerSearchModal
        isOpen={isBillerSearchOpen}
        onClose={() => setIsBillerSearchOpen(false)}
        existingCompanies={companies}
        onSelectCompany={(companyId) => {
          const comp = companies.find(c => c.id === companyId);
          const name = comp ? comp.name : 'Company';
          navigate(`/settings/channels/ebill?company=${encodeURIComponent(name)}&readOnly=true`);
        }}
        onAddBillerCompany={handleAddBillerCompany}
        cancelLabel={t('cancel')}
      />
    </div>
  );
};

export default Companies;
