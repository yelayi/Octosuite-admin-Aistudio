const fs = require('fs');

const filesToUpdate = ['pages/Companies.tsx', 'pages/settings/EBillConfiguration.tsx'];

const oldPreview = `<div className="p-6 bg-gray-50 dark:bg-[#1A1A1A] rounded-b-lg h-[600px] flex items-center justify-center border-t border-gray-100 dark:border-white/5">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl mx-auto flex items-center justify-center shadow-sm">
                <FileText size={40} className="text-brand-medium" />
              </div>
              <p className="font-bold text-gray-800 dark:text-gray-200">{previewFile}</p>
              <p className="text-sm text-gray-500">Preview not available in this demo environment.</p>
            </div>
          </div>`;

const newPreview = `<div className="bg-gray-50 dark:bg-[#1A1A1A] rounded-b-lg h-[80vh] min-h-[600px] w-full flex items-center justify-center border-t border-gray-100 dark:border-white/5 overflow-hidden">
            <iframe 
              src="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" 
              className="w-full h-full border-0"
              title="PDF Preview"
            />
          </div>`;

for (const file of filesToUpdate) {
  let c = fs.readFileSync(file, 'utf8');
  c = c.replace(oldPreview, newPreview);
  fs.writeFileSync(file, c, 'utf8');
}
console.log('PDF preview patched');
