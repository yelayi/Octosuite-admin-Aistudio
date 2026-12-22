
import React, { useState } from 'react';
import { 
  Send, Download, Printer, ArrowLeft, Check, Terminal
} from './Icons';
import { FileText, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Modal, Button } from './UI';
import { useToast } from '../contexts/ToastContext';

interface DocumentPreviewProps {
  document: any;
  type: 'INVOICE' | 'ORDER';
  onBack: () => void;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({ document: doc, type, onBack }) => {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [viewMode, setViewMode] = useState<'pdf' | 'xml'>('pdf');
  const { success } = useToast();

  if (!doc) return null;

  const docNumber = doc.number || doc.orderNumber;
  const docDate = doc.date || doc.orderDate;

  const handleDownloadPdf = () => {
    const filename = `${docNumber || 'Document'}.pdf`;
    const pdfContent = `%PDF-1.4
% OctoSuite Document PDF
% Document ID: ${docNumber}
% Date: ${docDate || '2026-08-10'}
% Type: ${type}
% Status: ${doc.status}
`;
    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    success(`PDF for ${docNumber} downloaded successfully`);
  };

  const handleDownloadXml = () => {
    const filename = `${docNumber || 'Document'}.xml`;
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:oasis:names:specification:ubl:schema:xsd:Document-2">
  <ID>${docNumber}</ID>
  <IssueDate>${docDate || new Date().toISOString().split('T')[0]}</IssueDate>
  <Type>${type}</Type>
  <Status>${doc.status}</Status>
</Document>`;
    const blob = new Blob([xmlContent], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    success(`XML for ${docNumber} downloaded successfully`);
  };
  
  const parseAmount = (val: any) => {
    if (typeof val === 'number') return val;
    if (typeof val === 'string') {
       const clean = val.replace(/[^0-9.-]/g, '');
       return parseFloat(clean) || 0;
    }
    return 0;
  };

  const amountNet = parseAmount(doc.net);
  const amountGross = parseAmount(doc.gross);

  const formatSwiss = (val: number) => {
    return new Intl.NumberFormat('de-CH', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    }).format(val);
  };

  return (
    // Changed from fixed overlay to h-full w-full to fit within the main content area
    <div className="flex flex-col h-full w-full bg-[#f4f4f4] dark:bg-black animate-in fade-in duration-300 tour-step-doc-preview-container">
      
      {/* Document Action Header - Black Bar */}
      <div className="h-14 border-b border-[#393939] flex items-center justify-between px-0 shrink-0 bg-[#161616] text-white shadow-md z-30 relative">
        <div className="flex items-center h-full">
          <button 
            onClick={onBack}
            className="h-full px-6 flex items-center gap-3 hover:bg-[#262626] border-r border-[#393939] transition-colors group tour-step-doc-preview-back"
          >
            <ArrowLeft size={16} className="text-gray-400 group-hover:text-white transition-colors" /> 
            <span className="text-xs font-bold text-white">Back to List</span>
          </button>
          
          <div className="px-6 flex items-center gap-4">
            <h2 className="text-xl font-bold text-white tracking-tight">{docNumber}</h2>
            {/* Status Badge - Matching specific color codes */}
            <span className={`px-2.5 py-1 text-[10px] font-black rounded-[2px] ${
              (doc.status === 'completed' || doc.status === 'DONE' || doc.status === 'Sent') 
                ? 'bg-[#198038] text-white' // Success Green
                : (doc.status === 'failed' || doc.status === 'ERROR' || doc.status === 'Failed' || doc.status === 'FAILED') 
                  ? 'bg-[#DA1E28] text-white' // Error Red
                  : 'bg-[#F1C21B] text-[#161616]' // Warning Yellow
            }`}>
              {doc.status || 'Draft'}
            </span>
          </div>
        </div>

        <div className="flex items-center h-full tour-step-doc-preview-actions">
           {/* Minimalist PDF / XML Toggle */}
           <div className="flex items-center h-full border-l border-[#393939] px-3 gap-1 bg-[#1A1A1A]">
             <button
               onClick={() => setViewMode('pdf')}
               className={`px-3 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                 viewMode === 'pdf'
                   ? 'bg-[#717C26] text-white shadow'
                   : 'text-gray-400 hover:text-white'
               }`}
             >
               PDF
             </button>
             <button
               onClick={() => setViewMode('xml')}
               className={`px-3 py-1 text-xs font-bold rounded transition-all cursor-pointer ${
                 viewMode === 'xml'
                   ? 'bg-[#717C26] text-white shadow'
                   : 'text-gray-400 hover:text-white'
               }`}
             >
               XML
             </button>
           </div>
           <div className="relative h-full">
             <button 
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="h-full px-6 flex items-center gap-2 hover:bg-[#262626] border-l border-[#393939] text-xs font-bold transition-colors text-white cursor-pointer"
             >
                <Download size={16} /> Download
             </button>

             {showDownloadMenu && (
               <>
                 <div 
                   className="fixed inset-0 z-40" 
                   onClick={() => setShowDownloadMenu(false)} 
                 />
                 <div className="absolute right-0 top-full mt-1 w-48 bg-[#1A1A1A] border border-[#333] shadow-2xl rounded-sm py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                   <button
                     onClick={() => {
                       handleDownloadPdf();
                       setShowDownloadMenu(false);
                     }}
                     className="w-full px-4 py-2.5 flex items-center gap-3 text-xs font-semibold text-gray-200 hover:bg-[#262626] hover:text-white transition-colors cursor-pointer text-left"
                   >
                     <FileText size={15} className="text-red-400 shrink-0" />
                     <span>PDF Download</span>
                   </button>
                   <button
                     onClick={() => {
                       handleDownloadXml();
                       setShowDownloadMenu(false);
                     }}
                     className="w-full px-4 py-2.5 flex items-center gap-3 text-xs font-semibold text-gray-200 hover:bg-[#262626] hover:text-white transition-colors cursor-pointer text-left border-t border-[#2B2B2B]"
                   >
                     <Terminal size={15} className="text-blue-400 shrink-0" />
                     <span>XML Download</span>
                   </button>
                 </div>
               </>
             )}
           </div>

           <button 
            onClick={() => window.print()}
            className="h-full px-6 flex items-center gap-2 hover:bg-[#262626] border-l border-[#393939] text-xs font-bold transition-colors text-white cursor-pointer"
           >
              <Printer size={16} /> Print
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Document Area */}
        <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar flex justify-center bg-[#F5F7FA] dark:bg-[#0A0A0A]">
           
           {viewMode === 'xml' ? (
             <div className="w-full max-w-4xl h-fit bg-[#111111] text-emerald-400 font-mono text-xs p-8 shadow-2xl relative overflow-x-auto shrink-0 rounded-sm border border-[#333]">
               <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#333] text-gray-400">
                 <span className="text-[10px] font-bold uppercase tracking-wider">UBL 2.1 XML Invoice Payload</span>
                 <button 
                   onClick={handleDownloadXml}
                   className="px-3 py-1 bg-[#262626] hover:bg-[#333] text-white rounded text-[10px] font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                 >
                   <Download size={12} /> Download XML
                 </button>
               </div>
               <pre className="whitespace-pre leading-relaxed text-xs">
{`<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0</cbc:CustomizationID>
  <cbc:ID>${docNumber}</cbc:ID>
  <cbc:IssueDate>${docDate || new Date().toISOString().split('T')[0]}</cbc:IssueDate>
  <cbc:DueDate>${doc.dueBy || new Date().toISOString().split('T')[0]}</cbc:DueDate>
  <cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>CHF</cbc:DocumentCurrencyCode>
  
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>OctoSuite Enterprise AG</cbc:Name></cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>Bahnhofstrasse 22</cbc:StreetName>
        <cbc:CityName>Buchs SG</cbc:CityName>
        <cbc:PostalZone>9470</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>CH</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
      <cac:PartyTaxScheme>
        <cbc:CompanyID>CHE-112.334.556</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>

  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${doc.customer || 'Customer AG'}</cbc:Name></cac:PartyName>
      <cac:PostalAddress>
        <cbc:StreetName>Corporate Gateway North</cbc:StreetName>
        <cbc:CityName>Zürich</cbc:CityName>
        <cbc:PostalZone>8001</cbc:PostalZone>
        <cac:Country><cbc:IdentificationCode>CH</cbc:IdentificationCode></cac:Country>
      </cac:PostalAddress>
    </cac:Party>
  </cac:AccountingCustomerParty>

  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="CHF">${formatSwiss(amountGross - amountNet)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="CHF">${formatSwiss(amountNet)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="CHF">${formatSwiss(amountGross - amountNet)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:ID>S</cbc:ID>
        <cbc:Percent>8.1</cbc:Percent>
        <cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>

  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="CHF">${formatSwiss(amountNet)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="CHF">${formatSwiss(amountNet)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="CHF">${formatSwiss(amountGross)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="CHF">${formatSwiss(amountGross)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>

  <cac:InvoiceLine>
    <cbc:ID>1</cbc:ID>
    <cbc:InvoicedQuantity unitCode="EA">1.00</cbc:InvoicedQuantity>
    <cbc:LineExtensionAmount currencyID="CHF">${formatSwiss(amountNet)}</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Name>${doc.title || 'Product Fulfillment'}</cbc:Name>
      <cbc:Description>Automated batch processing delivery</cbc:Description>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="CHF">${formatSwiss(amountNet)}</cbc:PriceAmount>
    </cac:Price>
  </cac:InvoiceLine>
</Invoice>`}
               </pre>
             </div>
           ) : (doc.status === 'completed' || doc.status === 'DONE' || doc.status === 'Sent') ? (
             <div className="w-full max-w-4xl h-fit bg-white dark:bg-[#161616] text-gray-800 dark:text-white p-16 shadow-2xl relative overflow-hidden shrink-0 rounded-sm">
                {/* Subtle Watermark */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                   <div className="opacity-[0.03] scale-150 grayscale">
                     <BrandLogo type="main" size={500} />
                   </div>
                </div>
                
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start mb-24 relative z-10">
                   <div className="mb-10 md:mb-0">
                      <div className="mb-6">
                        <BrandLogo type="main" size={48} />
                      </div>
                      <p className="text-[15px] font-bold text-gray-900 dark:text-white mb-1.5">OctoSuite Enterprise AG</p>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-[1.6]">
                         <p>Bahnhofstrasse 22, 9470 Buchs SG</p>
                         <p>Switzerland &bull; UID: CHE-112.334.556</p>
                      </div>
                   </div>
                   <div className="md:text-right">
                      <h1 className="text-4xl font-light text-gray-300 dark:text-[#3C3C3C] mb-6">INVOICE</h1>
                      <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5 flex justify-between md:justify-end gap-3">
                         <span>DATE:</span> <span className="text-gray-900 dark:text-white">{docDate}</span>
                      </div>
                      <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex justify-between md:justify-end gap-3">
                         <span>NUMBER:</span> <span className="text-gray-900 dark:text-white">{docNumber}</span>
                      </div>
                   </div>
                </div>

                {/* Recipient & Terms */}
                <div className="flex flex-col md:flex-row justify-between items-start mb-20 relative z-10 gap-10 md:gap-0">
                   <div className="md:w-1/2">
                      <p className="text-[9px] font-bold text-[#717C26] mb-4">Recipient</p>
                      <p className="text-base font-bold text-gray-900 dark:text-white mb-1.5">{doc.customer}</p>
                      <div className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-[1.6]">
                         <p>Corporate Gateway North</p>
                         <p>8001 Zürich, CH</p>
                      </div>
                   </div>
                   <div className="w-full md:w-[280px] bg-gray-50 dark:bg-[#1A1A1A] p-5 rounded-sm">
                      <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 mb-4">Terms</p>
                      <div className="space-y-2.5">
                         <div className="text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center justify-between">
                            <span>Due Date:</span> <span className="font-bold text-gray-900 dark:text-white">{doc.dueBy || 'Immediate'}</span>
                         </div>
                         <div className="text-xs font-medium text-gray-900 dark:text-white flex items-center justify-between">
                            <span>Net 30 Days</span>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Line Items Table */}
                <div className="relative z-10 w-full mb-8">
                   <div className="grid grid-cols-12 gap-4 border-b border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1A1A1A]/50 pb-3 p-4 mb-5 text-[9px] font-bold text-gray-500 dark:text-gray-400">
                      <div className="col-span-6">Description</div>
                      <div className="col-span-2 text-right">Qty</div>
                      <div className="col-span-2 text-right">Price</div>
                      <div className="col-span-2 text-right">Total</div>
                   </div>
                   
                   <div className="grid grid-cols-12 gap-4 border-b border-gray-200 dark:border-[#333] pb-6 px-4">
                      <div className="col-span-6">
                         <p className="text-[13px] font-bold text-gray-900 dark:text-white mb-1.5">{doc.title || 'Product Fulfillment'}</p>
                         <p className="text-[11px] text-gray-500">Automated batch processing delivery</p>
                      </div>
                      <div className="col-span-2 text-right text-[13px] font-medium text-gray-600 dark:text-gray-300">1.00</div>
                      <div className="col-span-2 text-right text-[13px] font-medium text-gray-600 dark:text-gray-300">{formatSwiss(amountNet)}</div>
                      <div className="col-span-2 text-right text-[13px] font-bold text-gray-900 dark:text-white">{formatSwiss(amountNet)}</div>
                   </div>
                </div>

                {/* Totals */}
                <div className="flex justify-end relative z-10 px-4">
                   <div className="w-full md:w-64 space-y-4">
                      <div className="flex justify-between items-center text-[11px] font-medium text-gray-500 dark:text-gray-400 pb-1">
                         <span>Net Total</span>
                         <span>{formatSwiss(amountNet)} CHF</span>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-medium text-gray-500 dark:text-gray-400 pb-5 border-b border-gray-200 dark:border-[#333]">
                         <span>VAT 8.1%</span>
                         <span>{formatSwiss(amountGross - amountNet)} CHF</span>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                         <span className="text-[10px] font-bold text-gray-900 dark:text-white">Grand Total</span>
                         <span className="text-[18px] font-bold text-gray-900 dark:text-white tracking-tight">{formatSwiss(amountGross)}</span>
                      </div>
                   </div>
                </div>
             </div>
           ) : (
             <div className="w-full h-full flex flex-col items-center justify-center relative bg-gray-200 dark:bg-[#0A0A0A] rounded-lg shadow-xl overflow-hidden border border-gray-300 dark:border-[#333]">
               {/* Fake PDF Toolbar */}
               <div className="absolute top-0 left-0 right-0 h-14 bg-gray-800 dark:bg-[#161616] border-b border-gray-900 dark:border-[#333] flex items-center justify-between px-4 z-20 text-white shadow-xl">
                  <div className="flex items-center gap-3">
                     <FileText size={18} className="text-gray-300" />
                     <span className="text-sm font-medium tracking-tight text-gray-200">{docNumber}_original.pdf</span>
                  </div>
                  <div className="flex items-center gap-4 text-gray-300">
                     <span className="text-xs font-mono">Page 1 / 1</span>
                     <div className="w-px h-4 bg-gray-500 mx-2"></div>
                     <button className="hover:text-white p-2 rounded hover:bg-white/10 transition-colors"><ZoomOut size={16} /></button>
                     <span className="text-xs font-mono">100%</span>
                     <button className="hover:text-white p-2 rounded hover:bg-white/10 transition-colors"><ZoomIn size={16} /></button>
                     <button className="hover:text-white ml-2 p-2 rounded hover:bg-white/10 transition-colors"><Maximize size={16} /></button>
                  </div>
               </div>
               
               {/* PDF Content Area */}
               <div className="w-[calc(100%+32px)] h-full pt-20 pb-8 px-4 overflow-y-auto flex items-start justify-center custom-scrollbar bg-gray-300 dark:bg-[#0A0A0A]">
                 <div className="w-full max-w-4xl h-fit bg-white dark:bg-[#161616] text-gray-800 dark:text-white p-16 shadow-2xl relative overflow-hidden shrink-0 rounded-sm">
                   {/* Subtle Watermark */}
                   <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                      <div className="opacity-[0.03] scale-150 grayscale">
                        <BrandLogo type="main" size={500} />
                      </div>
                   </div>
                   
                   {/* Header */}
                   <div className="flex flex-col md:flex-row justify-between items-start mb-24 relative z-10">
                      <div className="mb-10 md:mb-0">
                         <div className="mb-6">
                           <BrandLogo type="main" size={48} />
                         </div>
                         <p className="text-[15px] font-bold text-gray-900 dark:text-white mb-1.5">OctoSuite Enterprise AG</p>
                         <div className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-[1.6]">
                            <p>Bahnhofstrasse 22, 9470 Buchs SG</p>
                            <p>Switzerland &bull; UID: CHE-112.334.556</p>
                         </div>
                      </div>
                      <div className="md:text-right">
                         <h1 className="text-4xl font-light text-gray-300 dark:text-[#3C3C3C] mb-6">INVOICE</h1>
                         <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 mb-1.5 flex justify-between md:justify-end gap-3">
                            <span>DATE:</span> <span className="text-gray-900 dark:text-white">{docDate}</span>
                         </div>
                         <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 flex justify-between md:justify-end gap-3">
                            <span>NUMBER:</span> <span className="text-gray-900 dark:text-white">{docNumber}</span>
                         </div>
                      </div>
                   </div>

                   {/* Recipient & Terms */}
                   <div className="flex flex-col md:flex-row justify-between items-start mb-20 relative z-10 gap-10 md:gap-0">
                      <div className="md:w-1/2">
                         <p className="text-[9px] font-bold text-[#717C26] mb-4">Recipient</p>
                         <p className="text-base font-bold text-gray-900 dark:text-white mb-1.5">{doc.customer}</p>
                         <div className="text-xs text-gray-500 dark:text-gray-400 font-medium leading-[1.6]">
                            <p>Corporate Gateway North</p>
                            <p>8001 Zürich, CH</p>
                         </div>
                      </div>
                      <div className="w-full md:w-[280px] bg-gray-50 dark:bg-[#1A1A1A] p-5 rounded-sm">
                         <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 mb-4">Terms</p>
                         <div className="space-y-2.5">
                            <div className="text-xs font-medium text-gray-600 dark:text-gray-300 flex items-center justify-between">
                               <span>Due Date:</span> <span className="font-bold text-gray-900 dark:text-white">{doc.dueBy || 'Immediate'}</span>
                            </div>
                            <div className="text-xs font-medium text-gray-900 dark:text-white flex items-center justify-between">
                               <span>Net 30 Days</span>
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Line Items Table */}
                   <div className="relative z-10 w-full mb-8">
                      <div className="grid grid-cols-12 gap-4 border-b border-gray-200 dark:border-[#333] bg-gray-50 dark:bg-[#1A1A1A]/50 pb-3 p-4 mb-5 text-[9px] font-bold text-gray-500 dark:text-gray-400">
                         <div className="col-span-6">Description</div>
                         <div className="col-span-2 text-right">Qty</div>
                         <div className="col-span-2 text-right">Price</div>
                         <div className="col-span-2 text-right">Total</div>
                      </div>
                      
                      <div className="grid grid-cols-12 gap-4 border-b border-gray-200 dark:border-[#333] pb-6 px-4">
                         <div className="col-span-6">
                            <p className="text-[13px] font-bold text-gray-900 dark:text-white mb-1.5">{doc.title || 'Product Fulfillment'}</p>
                            <p className="text-[11px] text-gray-500">Automated batch processing delivery</p>
                         </div>
                         <div className="col-span-2 text-right text-[13px] font-medium text-gray-600 dark:text-gray-300">1.00</div>
                         <div className="col-span-2 text-right text-[13px] font-medium text-gray-600 dark:text-gray-300">{formatSwiss(amountNet)}</div>
                         <div className="col-span-2 text-right text-[13px] font-bold text-gray-900 dark:text-white">{formatSwiss(amountNet)}</div>
                      </div>
                   </div>

                   {/* Totals */}
                   <div className="flex justify-end relative z-10 px-4">
                      <div className="w-full md:w-64 space-y-4">
                         <div className="flex justify-between items-center text-[11px] font-medium text-gray-500 dark:text-gray-400 pb-1">
                            <span>Net Total</span>
                            <span>{formatSwiss(amountNet)} CHF</span>
                         </div>
                         <div className="flex justify-between items-center text-[11px] font-medium text-gray-500 dark:text-gray-400 pb-5 border-b border-gray-200 dark:border-[#333]">
                            <span>VAT 8.1%</span>
                            <span>{formatSwiss(amountGross - amountNet)} CHF</span>
                         </div>
                         <div className="flex justify-between items-center pt-2">
                            <span className="text-[10px] font-bold text-gray-900 dark:text-white">Grand Total</span>
                            <span className="text-[18px] font-bold text-gray-900 dark:text-white tracking-tight">{formatSwiss(amountGross)}</span>
                         </div>
                      </div>
                   </div>
                 </div>
               </div>
             </div>
           )}
        </div>

        {/* Sidebar Log */}
        <div className="w-80 border-l border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-col shrink-0 z-20 tour-step-doc-preview-audit">
           <div className="h-14 border-b border-gray-200 dark:border-[#393939] px-6 flex items-center bg-gray-50 dark:bg-[#1A1A1A]">
              <h3 className="text-[10px] font-bold text-gray-600 dark:text-gray-300">Audit Trail</h3>
           </div>
           <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {[
                { label: 'Imported', date: docDate + ', 09:00', icon: Check, active: true },
                { label: 'Validated', date: docDate + ', 09:05', icon: Check, active: true },
                { label: 'Queue Entry', date: docDate + ', 09:10', icon: Check, active: true },
                { label: 'Processing', date: docDate + ', 09:11', icon: Check, active: doc.status !== 'Failed' && doc.status !== 'FAILED' && doc.status !== 'ERROR' }
              ].map((step, i) => (
                <div key={i} className={`flex gap-4 group relative ${!step.active ? 'opacity-50 grayscale' : ''}`}>
                   {i !== 3 && <div className="absolute left-3 top-6 bottom-[-32px] w-px bg-gray-200 dark:bg-gray-800"></div>}
                   <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${step.active ? 'bg-[#717C26]' : 'bg-gray-300 dark:bg-gray-700'}`}>
                      <step.icon size={12} className="text-white" />
                   </div>
                   <div>
                      <p className="text-xs font-bold text-[#161616] dark:text-gray-200">{step.label}</p>
                      <p className="text-[10px] text-gray-500 mt-1 font-mono">{step.date}</p>
                   </div>
                </div>
              ))}
              
              {(doc.status === 'failed' || doc.status === 'FAILED' || doc.status === 'ERROR') && (
                 <div className="flex gap-4 group relative">
                    <div className="w-6 h-6 rounded-full bg-[#DA1E28] flex items-center justify-center shrink-0 z-10">
                       <span className="text-white font-bold text-[10px]">!</span>
                    </div>
                    <div>
                       <p className="text-xs font-bold text-[#DA1E28]">Failed</p>
                       <p className="text-[10px] text-gray-500 mt-1 font-mono">{docDate}, 09:12</p>
                       <p className="text-[10px] text-red-700 bg-red-50 p-2 mt-2 rounded border border-red-100 leading-snug">
                          Error: Connection timeout at endpoint gateway.
                       </p>
                    </div>
                 </div>
              )}
           </div>
        </div>
      </div>

    </div>
  );
};
