import React, { useState } from 'react';
import { 
  Upload, FileText, Check, AlertCircle, RefreshCw, Search, Shield, Server, ArrowRight, ArrowUpRight, Download, Trash2, SlidersHorizontal, Layers, Calendar
} from '../components/Icons';
import { Card, Table, Thead, Tbody, Tr, Th, Button, Modal, Input, PageHeader } from '../components/UI';
import { useTranslation } from '../contexts/LanguageContext';
import { useLogs } from '../contexts/LogsContext';

interface UploadItem {
  id: string;
  fileName: string;
  fileSize: string;
  channel: 'eBill' | 'SFTP' | 'API' | 'Email';
  status: 'Success' | 'Processing' | 'Error' | 'Verified';
  progressStep: number; // 1 to 4
  timestamp: string;
  company: string;
  details: string;
}

export const UploadProcess: React.FC = () => {
  const { t } = useTranslation();
  const { addLog } = useLogs();

  const [uploads, setUploads] = useState<UploadItem[]>([
    {
      id: 'UP-9481',
      fileName: 'ebill_batch_december_2026.xml',
      fileSize: '4.2 MB',
      channel: 'eBill',
      status: 'Success',
      progressStep: 4,
      timestamp: '07.12.2026, 10:14',
      company: 'Sika Schweiz AG',
      details: 'All 342 invoices parsed, validated, and dispatched to eBill network.',
    },
    {
      id: 'UP-9480',
      fileName: 'sftp_inbound_invoices_04.edi',
      fileSize: '1.8 MB',
      channel: 'SFTP',
      status: 'Verified',
      progressStep: 4,
      timestamp: '07.12.2026, 09:32',
      company: 'Geberit AG',
      details: 'EDIFACT D.96A syntax verified against Swiss IG standards.',
    },
    {
      id: 'UP-9479',
      fileName: 'authorization_form_acme.pdf',
      fileSize: '840 KB',
      channel: 'Email',
      status: 'Success',
      progressStep: 4,
      timestamp: '06.12.2026, 17:45',
      company: 'Acme Corp',
      details: 'Signed eBill authorization PDF verified by operator.',
    },
    {
      id: 'UP-9478',
      fileName: 'legacy_import_unsupported.csv',
      fileSize: '350 KB',
      channel: 'API',
      status: 'Error',
      progressStep: 2,
      timestamp: '06.12.2026, 14:20',
      company: 'Unknown Biller',
      details: 'Schema validation failed: Missing mandatory Biller ID column.',
    },
  ]);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadChannel, setUploadChannel] = useState<'eBill' | 'SFTP' | 'API' | 'Email'>('eBill');
  const [uploadingCompany, setUploadingCompany] = useState('Swisscom (Schweiz) AG');
  const [isProcessingUpload, setIsProcessingUpload] = useState(false);
  const [uploadStep, setUploadStep] = useState(0);

  const handleStartUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setIsProcessingUpload(true);
    setUploadStep(1);

    // Simulate 4-step upload pipeline
    setTimeout(() => setUploadStep(2), 600);
    setTimeout(() => setUploadStep(3), 1200);
    setTimeout(() => {
      setUploadStep(4);
      const batchId = `UP-${Math.floor(1000 + Math.random() * 9000)}`;
      const newUpload: UploadItem = {
        id: batchId,
        fileName: selectedFile.name,
        fileSize: `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        channel: uploadChannel,
        status: 'Success',
        progressStep: 4,
        timestamp: new Date().toLocaleDateString('de-CH') + ', ' + new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' }),
        company: uploadingCompany,
        details: `Successfully uploaded via ${uploadChannel} gateway. Validated and queued.`,
      };

      setUploads([newUpload, ...uploads]);

      // Add log with correct NewLogInput
      addLog({
        documentNumber: batchId,
        documentType: 'Batch Upload',
        customer: uploadingCompany,
        company: uploadingCompany,
        action: 'Uploaded',
        details: `File ${selectedFile.name} processed through 4-stage pipeline via ${uploadChannel}.`,
        status: 'success',
        channel: uploadChannel,
        notify: true,
      });

      setIsProcessingUpload(false);
      setIsUploadModalOpen(false);
      setSelectedFile(null);
      setUploadStep(0);
    }, 1800);
  };

  return (
    <div className="p-6 space-y-6 max-w-[1920px] mx-auto animate-in fade-in duration-500">
      <PageHeader 
        title="Upload Process & Pipeline" 
        breadcrumbs={[
          { label: 'Settings' },
          { label: 'Channel Settings' },
          { label: 'Upload Process' }
        ]}
      />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5 border-l-4 border-l-brand-medium flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Total Processed Today</p>
            <p className="text-2xl font-bold text-[#161616] dark:text-white mt-1 tabular-nums">1,428 Files</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-brand-medium/10 text-brand-medium flex items-center justify-center">
            <Layers size={20} />
          </div>
        </Card>
        <Card className="p-5 border-l-4 border-l-emerald-500 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Pipeline Success Rate</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 tabular-nums">99.4%</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <Check size={20} strokeWidth={3} />
          </div>
        </Card>
        <Card className="p-5 border-l-4 border-l-amber-500 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Active Gateways</p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1 tabular-nums">4 Channels</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Server size={20} />
          </div>
        </Card>
        <Card className="p-5 border-l-4 border-l-blue-500 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400">Avg Processing Time</p>
            <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1 tabular-nums">0.42s</p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <Calendar size={20} />
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="overflow-hidden border-t-4 border-t-brand-medium">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-bold text-[#161616] dark:text-white">Recent Upload Batches & Pipeline Activity</h3>
            <span className="px-2 py-0.5 bg-brand-medium/10 text-brand-medium dark:bg-brand-medium/20 rounded text-[10px] font-bold">
              {uploads.length} Records
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center gap-2 text-xs"
            >
              <Upload size={14} />
              Upload New Batch
            </Button>
            <button className="h-9 w-9 flex items-center justify-center bg-[#F5F7FA] dark:bg-[#262626] hover:text-brand-dark dark:hover:text-white text-gray-500 dark:text-gray-400 rounded-sm transition-colors">
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        <Table>
          <Thead>
            <Tr isHeader>
              <Th>Batch ID</Th>
              <Th>File Name & Size</Th>
              <Th>Channel</Th>
              <Th>Company</Th>
              <Th>Pipeline Stage</Th>
              <Th>Status</Th>
              <Th>Timestamp</Th>
              <Th className="text-right">Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {uploads.map((item) => (
              <Tr key={item.id}>
                <td className="py-3 px-4 font-mono text-xs font-bold text-brand-dark dark:text-[#B4C23E]">
                  {item.id}
                </td>
                <td className="py-3 px-4">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-[#161616] dark:text-white flex items-center gap-1.5">
                      <FileText size={13} className="text-gray-400 shrink-0" />
                      {item.fileName}
                    </p>
                    <p className="text-[10px] text-gray-400 font-mono">{item.fileSize}</p>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-white/10">
                    {item.channel}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs font-medium text-gray-700 dark:text-gray-200">
                  {item.company}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div 
                        key={step} 
                        className={`w-5 h-2 rounded-sm transition-all ${
                          step <= item.progressStep 
                            ? item.status === 'Error' && step === 2 
                              ? 'bg-red-500' 
                              : 'bg-brand-medium dark:bg-[#B4C23E]'
                            : 'bg-gray-200 dark:bg-[#262626]'
                        }`}
                        title={`Stage ${step}/4`}
                      />
                    ))}
                    <span className="text-[10px] font-mono font-bold text-gray-500 ml-1">
                      {item.progressStep}/4
                    </span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold ${
                    item.status === 'Success' || item.status === 'Verified'
                      ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30'
                      : item.status === 'Error'
                      ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-900/30'
                      : 'bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30'
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="py-3 px-4 text-xs text-gray-500 font-mono">
                  {item.timestamp}
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => alert(item.details)}
                      className="text-[11px] h-7 px-2"
                    >
                      Details
                    </Button>
                  </div>
                </td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Card>

      {/* Upload Modal with 4-stage Live Process */}
      <Modal
        isOpen={isUploadModalOpen}
        onClose={() => !isProcessingUpload && setIsUploadModalOpen(false)}
        title="Upload & Process Document Batch"
        maxWidth="max-w-lg"
        footer={
          !isProcessingUpload && (
            <>
              <Button 
                variant="outline" 
                onClick={() => setIsUploadModalOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleStartUpload}
                disabled={!selectedFile}
                className="flex items-center gap-2"
              >
                <Upload size={14} />
                Start Upload Pipeline
              </Button>
            </>
          )
        }
      >
        <form onSubmit={handleStartUpload} className="space-y-4">
          {!isProcessingUpload ? (
            <>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Target Company *</label>
                <Input 
                  value={uploadingCompany} 
                  onChange={(e) => setUploadingCompany(e.target.value)} 
                  placeholder="e.g. Swisscom (Schweiz) AG"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Ingestion Channel *</label>
                <select 
                  value={uploadChannel} 
                  onChange={(e: any) => setUploadChannel(e.target.value)}
                  className="w-full bg-[#F5F7FA] dark:bg-[#262626] border border-gray-200 dark:border-[#393939] rounded-md h-9 text-xs px-3 focus:outline-none focus:border-brand-medium text-gray-800 dark:text-gray-200"
                >
                  <option value="eBill">eBill Network Gateway</option>
                  <option value="SFTP">SFTP Secure Batch</option>
                  <option value="API">REST API Inbound</option>
                  <option value="Email">Email Gateway</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Select Document / Batch File *</label>
                <div className="border-2 border-dashed border-gray-300 dark:border-[#393939] rounded-lg p-6 text-center hover:border-brand-medium transition-colors bg-gray-50/50 dark:bg-white/5">
                  <input 
                    type="file" 
                    onChange={(e) => {
                      if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
                    }}
                    className="block w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-brand-medium file:text-white hover:file:opacity-95 cursor-pointer"
                  />
                  {selectedFile ? (
                    <p className="mt-3 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </p>
                  ) : (
                    <p className="mt-2 text-[11px] text-gray-400">
                      Supports XML, EDI, PDF, CSV up to 50MB
                    </p>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="py-8 space-y-6 text-center animate-in fade-in">
              <div className="w-16 h-16 mx-auto bg-brand-medium/10 text-brand-medium rounded-full flex items-center justify-center animate-spin-slow">
                <RefreshCw size={28} />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-bold text-[#161616] dark:text-white">
                  Executing Upload Pipeline...
                </h4>
                <p className="text-xs text-gray-400">
                  Processing <span className="font-semibold text-gray-700 dark:text-gray-200">{selectedFile?.name}</span>
                </p>
              </div>

              <div className="space-y-3 max-w-xs mx-auto text-left">
                {[
                  { step: 1, label: 'Stage 1: File Integrity & Virus Scan' },
                  { step: 2, label: 'Stage 2: Schema & Metadata Extraction' },
                  { step: 3, label: 'Stage 3: Biller Directory & Routing Check' },
                  { step: 4, label: 'Stage 4: Queueing & Operator Notification' },
                ].map((st) => (
                  <div key={st.step} className="flex items-center gap-3 text-xs">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      uploadStep > st.step 
                        ? 'bg-emerald-500 text-white' 
                        : uploadStep === st.step 
                        ? 'bg-brand-medium text-white animate-pulse' 
                        : 'bg-gray-200 dark:bg-gray-800 text-gray-400'
                    }`}>
                      {uploadStep > st.step ? <Check size={12} strokeWidth={3} /> : st.step}
                    </div>
                    <span className={uploadStep >= st.step ? 'text-[#161616] dark:text-white font-medium' : 'text-gray-400'}>
                      {st.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
};

export default UploadProcess;
