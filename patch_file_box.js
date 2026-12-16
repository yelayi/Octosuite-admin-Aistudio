const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

const oldHtml = `<div className="flex items-center">
                      <div className="inline-flex items-center border border-[#333] bg-[#1A1A1A] rounded overflow-hidden h-10">
                        <button 
                          onClick={() => setPreviewFile(fi.fileName)} 
                          className="flex items-center gap-2 px-4 h-full hover:bg-[#262626] text-gray-200 transition-colors border-r border-[#333]"
                        >
                          <FileText size={14} className="text-brand-bright" />
                          <span className="font-medium text-xs">PDF</span>
                          <Download size={14} className="text-gray-400 ml-1" />
                        </button>
                        
                        <button onClick={() => setPreviewFile(fi.fileName)} className="px-3 h-full flex items-center text-gray-400 hover:text-white hover:bg-[#262626] transition-colors" title="View file">
                          <Eye size={16} />
                        </button>
                        
                        {!isAdminView && (
                          <button onClick={() => updateFinancialInterface(fi.id, 'fileName', null)} className="px-3 h-full flex items-center text-red-500 hover:text-red-400 hover:bg-[#262626] transition-colors border-l border-[#333]" title="Remove file">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>`;

const newHtml = `<div className="flex items-center justify-between w-full h-10 px-3 border border-[#333] bg-transparent rounded text-brand-bright">
                      <button 
                        onClick={() => setPreviewFile(fi.fileName)} 
                        className="flex items-center gap-2 hover:text-white transition-colors"
                      >
                        <FileText size={16} className="text-brand-bright" />
                        <span className="font-medium text-xs">PDF</span>
                        <Download size={14} className="text-gray-400 ml-1" />
                      </button>
                      <div className="flex items-center gap-3">
                        <button onClick={() => setPreviewFile(fi.fileName)} className="text-gray-400 hover:text-white transition-colors" title="View file">
                          <Eye size={16} />
                        </button>
                        {!isAdminView && (
                          <button onClick={() => updateFinancialInterface(fi.id, 'fileName', null)} className="text-red-500 hover:text-red-400 transition-colors" title="Remove file">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>`;

c = c.replace(oldHtml, newHtml);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log('File box patched');
