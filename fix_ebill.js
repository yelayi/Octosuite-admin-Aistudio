const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

// 1. Add imports
c = c.replace(
  "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon } from '../../components/Icons';",
  "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText } from '../../components/Icons';"
);

// 2. Update formData
c = c.replace(
  /const \[formData, setFormData\] = useState\(\{[\s\S]*?displayNameEn: 'BX-IOM-01 AG'\s*\}\);/,
  `const [formData, setFormData] = useState({
    legalName: 'BX-IOM-01 AG',
    enterpriseId: 'CHE-123.456.789',
    language: 'English',
    sector: 'Miscellaneous',
    displayNameEn: 'BX-IOM-01 AG',
    financialInterfaces: [
      { id: '1', iban: '', iid: '00000', currency: 'CHF', fileName: null }
    ]
  });

  const addFinancialInterface = () => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: [
        ...prev.financialInterfaces,
        { id: Math.random().toString(), iban: '', iid: '00000', currency: 'CHF', fileName: null }
      ]
    }));
  };

  const updateFinancialInterface = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: prev.financialInterfaces.map(fi => 
        fi.id === id ? { ...fi, [field]: value } : fi
      )
    }));
  };

  const removeFinancialInterface = (id) => {
    setFormData(prev => ({
      ...prev,
      financialInterfaces: prev.financialInterfaces.filter(fi => fi.id !== id)
    }));
  };
`
);

// 3. Update the financial_interface section
const oldFinancialSection = `<div className="space-y-8 pb-4">
        <h3 className="text-[11px] font-black text-brand-dark dark:text-brand-bright">{t('financial_interface')}</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('iban')} * <InfoTooltip text="Additional information about this configuration field." /></label>
              <Input placeholder="CH..." value={formData.iban} onChange={(e) => setFormData({...formData, iban: e.target.value})} />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('iid_clearing')} <InfoTooltip text="Additional information about this configuration field." /></label>
              <Input value={formData.iid} onChange={(e) => setFormData({...formData, iid: e.target.value})} />
           </div>
           <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('currency')} <InfoTooltip text="Additional information about this configuration field." /></label>
              <Input value={formData.currency} readOnly className="bg-gray-50/50 cursor-not-allowed opacity-60" />
           </div>
           <div className="pb-0.5">
              <button className="w-10 h-10 bg-brand-dark text-white rounded flex items-center justify-center hover:bg-brand-medium transition-colors">
                 <Plus size={20} />
              </button>
           </div>
        </div>
      </div>`;

const newFinancialSection = `<div className="space-y-4 pb-4">
        <h3 className="text-[11px] font-black text-brand-dark dark:text-brand-bright">{t('financial_interface')}</h3>
        
        <div className="space-y-4">
          {formData.financialInterfaces.map((fi, index) => (
            <div key={fi.id} className="p-4 border border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-[#1A1A1A] rounded-md space-y-4 relative">
              {formData.financialInterfaces.length > 1 && (
                <button 
                  onClick={() => removeFinancialInterface(fi.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('iban')} * <InfoTooltip text="Additional information about this configuration field." /></label>
                    <Input placeholder="CH..." value={fi.iban} onChange={(e) => updateFinancialInterface(fi.id, 'iban', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('iid_clearing')} <InfoTooltip text="Additional information about this configuration field." /></label>
                    <Input value={fi.iid} onChange={(e) => updateFinancialInterface(fi.id, 'iid', e.target.value)} />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 flex items-center">{t('currency')} <InfoTooltip text="Additional information about this configuration field." /></label>
                    <Input value={fi.currency} readOnly className="bg-gray-50/50 cursor-not-allowed opacity-60" />
                 </div>
              </div>
              <div className="flex items-center gap-4 pt-2">
                {fi.fileName ? (
                  <div className="flex items-center gap-2 bg-white dark:bg-[#262626] px-3 py-1.5 rounded border border-gray-200 dark:border-[#333] shadow-sm">
                    <FileText size={14} className="text-brand-medium" />
                    <span className="text-xs font-medium">{fi.fileName}</span>
                    <button 
                      onClick={() => updateFinancialInterface(fi.id, 'fileName', null)}
                      className="ml-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#262626] border border-dashed border-gray-300 dark:border-gray-600 rounded-md text-xs font-bold text-gray-500 hover:border-brand-medium hover:text-brand-medium cursor-pointer transition-all shadow-sm">
                    <Upload size={14} />
                    Upload Approval File
                    <input 
                      type="file" 
                      className="hidden" 
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          updateFinancialInterface(fi.id, 'fileName', e.target.files[0].name);
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
          
          <button 
            onClick={addFinancialInterface}
            className="flex items-center gap-2 text-[10px] font-bold text-brand-medium hover:text-brand-dark transition-colors pt-2"
          >
             <Plus size={14} />
             Add Another Financial Interface
          </button>
        </div>
      </div>`;

c = c.replace(oldFinancialSection, newFinancialSection);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("ebill patched");
