const fs = require('fs');
let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

c = c.replace(
  "const [isAddModalOpen, setIsAddModalOpen] = useState(false);",
  "const [isAddModalOpen, setIsAddModalOpen] = useState(false);\n  const [previewFile, setPreviewFile] = useState<string | null>(null);"
);

c = c.replace(
  /<span className="text-xs hover:underline">\{req.fileName\}<\/span>/g,
  `<span className="text-xs hover:underline cursor-pointer" onClick={() => setPreviewFile(req.fileName)}>{req.fileName}</span>`
);

c = c.replace(
  /<button className="text-gray-400 hover:text-brand-medium transition-colors ml-1" title="View file">/g,
  `<button className="text-gray-400 hover:text-brand-medium transition-colors ml-1" title="View file" onClick={() => setPreviewFile(req.fileName)}>`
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
  "    </div>\n  );\n};\n\nexport default Companies;",
  modalStr + "\nexport default Companies;"
);

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log("companies preview patched");
