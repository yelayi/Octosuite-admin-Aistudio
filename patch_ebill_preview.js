const fs = require('fs');
let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  "import { Card, Button, PageHeader, Input, Select , InfoTooltip } from '../../components/UI';",
  "import { Card, Button, PageHeader, Input, Select , InfoTooltip, Modal } from '../../components/UI';"
);

c = c.replace(
  "const [activeLang, setActiveLang] = useState<LangType>('ENGLISH');",
  "const [activeLang, setActiveLang] = useState<LangType>('ENGLISH');\n  const [previewFile, setPreviewFile] = useState<string | null>(null);"
);

c = c.replace(
  /<span className="text-sm truncate hover:underline cursor-pointer">\{fi.fileName\}<\/span>/g,
  `<span className="text-sm truncate hover:underline cursor-pointer" onClick={() => setPreviewFile(fi.fileName)}>{fi.fileName}</span>`
);

c = c.replace(
  /<button className="text-gray-400 hover:text-white transition-colors" title="View file">/g,
  `<button onClick={() => setPreviewFile(fi.fileName)} className="text-gray-400 hover:text-white transition-colors" title="View file">`
);

const modalStr = `
      {previewFile && (
        <Modal
          isOpen={true}
          onClose={() => setPreviewFile(null)}
          title="File Preview"
          maxWidth="max-w-4xl"
        >
          <div className="p-6 bg-gray-50 dark:bg-[#1A1A1A] rounded-b-lg h-[600px] flex items-center justify-center border-t border-gray-100 dark:border-white/5">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-white dark:bg-[#262626] border border-gray-200 dark:border-gray-800 rounded-xl mx-auto flex items-center justify-center shadow-sm">
                <FileText size={40} className="text-brand-medium" />
              </div>
              <p className="font-bold text-gray-800 dark:text-gray-200">{previewFile}</p>
              <p className="text-sm text-gray-500">Preview not available in this demo environment.</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
`;

c = c.replace(
  "    </div>\n  );\n};\n\nexport default EBillConfiguration;",
  modalStr + "\nexport default EBillConfiguration;"
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("ebill preview patched");
