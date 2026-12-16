const fs = require('fs');

// 1. Update Companies.tsx
let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

if (!c.includes('Eye,')) {
  c = c.replace(
    "import { Search, Building, MoreHorizontal, Filter, Plus, ArrowUpRight, FileText, Zap, Mail, Printer, Archive, Server } from '../components/Icons';",
    "import { Search, Building, MoreHorizontal, Filter, Plus, ArrowUpRight, FileText, Zap, Mail, Printer, Archive, Server, Eye } from '../components/Icons';"
  );
}

c = c.replace(
  /<div className="flex items-center gap-2 text-brand-medium hover:underline cursor-pointer">\s*<FileText size=\{14\} \/>\s*<span className="text-xs">\{req.fileName\}<\/span>\s*<\/div>/g,
  `<div className="flex items-center gap-2 text-brand-medium cursor-pointer">
                        <FileText size={14} />
                        <span className="text-xs hover:underline">{req.fileName}</span>
                        <button className="text-gray-400 hover:text-brand-medium transition-colors ml-1" title="View file">
                          <Eye size={14} />
                        </button>
                      </div>`
);

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');

// 2. Update EBillConfiguration.tsx
let e = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

if (!e.includes('Eye')) {
  e = e.replace(
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2 } from '../../components/Icons';",
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2, Eye } from '../../components/Icons';"
  );
}

e = e.replace(
  /<div className="h-10 px-3 border border-\[#333\] bg-transparent rounded flex items-center justify-between text-brand-bright">\s*<span className="text-sm truncate">\{fi.fileName\}<\/span>\s*<button onClick=\{\(\) => updateFinancialInterface\(fi.id, 'fileName', null\)\} className="text-red-500 hover:text-red-400 transition-colors ml-2 flex-shrink-0">\s*<Trash2 size=\{16\} \/>\s*<\/button>\s*<\/div>/g,
  `<div className="h-10 px-3 border border-[#333] bg-transparent rounded flex items-center justify-between text-brand-bright">
                      <span className="text-sm truncate hover:underline cursor-pointer">{fi.fileName}</span>
                      <div className="flex items-center gap-3 ml-2 flex-shrink-0">
                        <button className="text-gray-400 hover:text-white transition-colors" title="View file">
                          <Eye size={16} />
                        </button>
                        <button onClick={() => updateFinancialInterface(fi.id, 'fileName', null)} className="text-red-500 hover:text-red-400 transition-colors" title="Remove file">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>`
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', e, 'utf8');
console.log("eye buttons added");
