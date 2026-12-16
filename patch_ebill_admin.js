const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  /<button onClick=\{addFinancialInterface\} className="w-10 h-10 bg-\[#474D22\] text-white rounded flex items-center justify-center hover:opacity-90 transition-opacity">\s*<Plus size=\{20\} \/>\s*<\/button>/,
  `{!isAdminView && (
                     <button onClick={addFinancialInterface} className="w-10 h-10 bg-[#474D22] text-white rounded flex items-center justify-center hover:opacity-90 transition-opacity">
                       <Plus size={20} />
                     </button>
                   )}`
);

c = c.replace(
  /<button onClick=\{\(\) => removeFinancialInterface\(fi.id\)\} className="w-10 h-10 bg-\[#251010\] text-\[#ff4d4f\] border border-\[#ff4d4f\]\/20 rounded flex items-center justify-center hover:bg-\[#ff4d4f\] hover:text-white transition-colors">\s*<X size=\{20\} \/>\s*<\/button>/g,
  `{!isAdminView && (
                     <button onClick={() => removeFinancialInterface(fi.id)} className="w-10 h-10 bg-[#251010] text-[#ff4d4f] border border-[#ff4d4f]/20 rounded flex items-center justify-center hover:bg-[#ff4d4f] hover:text-white transition-colors">
                       <X size={20} />
                     </button>
                   )}`
);

c = c.replace(
  /\{formData.financialInterfaces.length > 1 && \(\s*<button \s*onClick=\{addFinancialInterface\}\s*className="flex items-center gap-2 text-\[10px\] font-bold text-brand-medium hover:text-brand-dark transition-colors"\s*>\s*<Plus size=\{14\} \/>\s*Add Financial Interface\s*<\/button>\s*\)\}/,
  `{!isAdminView && formData.financialInterfaces.length > 1 && (
            <button 
              onClick={addFinancialInterface}
              className="flex items-center gap-2 text-[10px] font-bold text-brand-medium hover:text-brand-dark transition-colors"
            >
               <Plus size={14} />
               Add Financial Interface
            </button>
          )}`
);

// also the uploaded file container
c = c.replace(
  /<div className="h-10 border border-\[#333\] border-dashed rounded flex items-center justify-center text-xs text-gray-400 hover:text-white cursor-pointer relative overflow-hidden transition-colors">\s*<input \s*type="file" \s*className="absolute inset-0 opacity-0 cursor-pointer" \s*onChange=\{\(e\) => \{\s*if \(e.target.files && e.target.files\[0\]\) \{\s*updateFinancialInterface\(fi.id, 'fileName', e.target.files\[0\].name\);\s*\}\s*\}\}\s*\/>\s*<Upload size=\{16\} className="mr-2" \/>\s*Upload file\s*<\/div>/,
  `{!isAdminView ? (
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
                      <Upload size={16} className="mr-2" />
                      Upload file
                    </div>
                  ) : (
                    <div className="h-10 border border-[#333] bg-[#111] rounded flex items-center justify-center text-xs text-gray-500">
                      No file uploaded
                    </div>
                  )}`
);


fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("admin UI patched");
