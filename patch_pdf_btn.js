const fs = require('fs');

const file = 'pages/settings/EBillConfiguration.tsx';
let c = fs.readFileSync(file, 'utf8');

if (!c.includes('Download')) {
  c = c.replace(
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2, Eye } from '../../components/Icons';",
    "import { Info, ArrowLeft, Check, Camera, Plus, ImageIcon, X, Upload, FileText, Trash2, Eye, Download } from '../../components/Icons';"
  );
}

const oldSpan = `<span className="text-sm truncate hover:underline cursor-pointer" onClick={() => setPreviewFile(fi.fileName)}>{fi.fileName}</span>`;

const newBtn = `<button 
                        onClick={() => setPreviewFile(fi.fileName)} 
                        className="flex items-center gap-2 bg-[#1A1A1A] hover:bg-[#262626] border border-[#333] px-3 py-1.5 rounded text-xs font-medium text-gray-200 transition-colors"
                      >
                        <FileText size={14} className="text-brand-bright" />
                        <span className="truncate max-w-[150px]">{fi.fileName}</span>
                        <Download size={14} className="text-gray-400 ml-1" />
                      </button>`;

c = c.replace(oldSpan, newBtn);

fs.writeFileSync(file, c, 'utf8');
console.log('PDF btn patched');
