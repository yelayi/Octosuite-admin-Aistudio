const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

// Ensure Trash2 is imported
if (!c.includes('Trash2')) {
  c = c.replace(
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText } from '../../components/Icons';",
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2 } from '../../components/Icons';"
  );
}

const oldStrStart = '<div className="space-y-4 pb-4">';
const oldStrEnd = 'Add Another Financial Interface\n          </button>\n        </div>\n      </div>';

const startIdx = c.indexOf(oldStrStart);
const endIdx = c.indexOf(oldStrEnd, startIdx) + oldStrEnd.length;

const replacement = `<div className="space-y-8 pb-4">
        <h3 className="text-[11px] font-black text-brand-dark dark:text-brand-bright uppercase tracking-wider">{t('financial_interface')}</h3>
        
        <div className="space-y-6">
          {formData.financialInterfaces.map((fi, index) => (
            <div key={fi.id} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_1.5fr_auto] gap-6 items-end">
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('iban')} * <InfoTooltip text="Additional information about this configuration field." /></label>
                  <Input placeholder="CH..." value={fi.iban} onChange={(e) => updateFinancialInterface(fi.id, 'iban', e.target.value)} />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('iid_clearing')} <InfoTooltip text="Additional information about this configuration field." /></label>
                  <Input value={fi.iid} onChange={(e) => updateFinancialInterface(fi.id, 'iid', e.target.value)} />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">{t('currency')} <InfoTooltip text="Additional information about this configuration field." /></label>
                  <Input value={fi.currency} readOnly className="bg-[#111111] dark:bg-[#111111] text-gray-400 border-gray-800" />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">AUTHORIZATION FILE *</label>
                  {fi.fileName ? (
                    <div className="h-10 px-3 border border-[#333] bg-transparent rounded flex items-center justify-between text-brand-bright">
                      <span className="text-sm truncate">{fi.fileName}</span>
                      <button onClick={() => updateFinancialInterface(fi.id, 'fileName', null)} className="text-red-500 hover:text-red-400 transition-colors ml-2 flex-shrink-0">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="h-10 border border-[#333] border-dashed rounded flex items-center justify-center text-xs text-gray-400 hover:text-white cursor-pointer relative overflow-hidden transition-colors">
                      <input 
                        type="file" 
                        className="absolute inset-0 opacity-0 cursor-pointer" 
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            updateFinancialInterface(fi.id, 'fileName', e.target.files[0].name);
                          }
                        }}
                      />
                      <span className="pointer-events-none">Click to upload</span>
                    </div>
                  )}
               </div>
               <div className="pb-0">
                 {index === 0 && formData.financialInterfaces.length === 1 ? (
                   <button onClick={addFinancialInterface} className="w-10 h-10 bg-[#474D22] text-white rounded flex items-center justify-center hover:opacity-90 transition-opacity">
                     <Plus size={20} />
                   </button>
                 ) : (
                   <button onClick={() => removeFinancialInterface(fi.id)} className="w-10 h-10 bg-[#251010] text-[#ff4d4f] border border-[#ff4d4f]/20 rounded flex items-center justify-center hover:bg-[#ff4d4f] hover:text-white transition-colors">
                     <X size={20} />
                   </button>
                 )}
               </div>
            </div>
          ))}
          
          {formData.financialInterfaces.length > 1 && (
            <button 
              onClick={addFinancialInterface}
              className="flex items-center gap-2 text-[10px] font-bold text-brand-medium hover:text-brand-dark transition-colors"
            >
               <Plus size={14} />
               ADD ANOTHER
            </button>
          )}
        </div>
      </div>`;

const newC = c.substring(0, startIdx) + replacement + c.substring(endIdx);
fs.writeFileSync('pages/settings/EBillConfiguration.tsx', newC, 'utf8');
console.log("ebill design patched");
