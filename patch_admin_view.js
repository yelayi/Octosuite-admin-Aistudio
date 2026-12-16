const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  "const uploadedFile = queryParams.get('file');",
  "const uploadedFile = queryParams.get('file');\n  const isAdminView = !!uploadedFile;"
);

c = c.replace(
  /<button onClick=\{\(\) => updateFinancialInterface\(fi.id, 'fileName', null\)\} className="text-red-500 hover:text-red-400 transition-colors" title="Remove file">\s*<Trash2 size=\{16\} \/>\s*<\/button>/g,
  `{!isAdminView && (
                          <button onClick={() => updateFinancialInterface(fi.id, 'fileName', null)} className="text-red-500 hover:text-red-400 transition-colors" title="Remove file">
                            <Trash2 size={16} />
                          </button>
                        )}`
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("Admin view patched");
