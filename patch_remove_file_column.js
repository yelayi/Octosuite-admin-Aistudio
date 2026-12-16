const fs = require('fs');
let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

c = c.replace(
  /<Th>Uploaded File<\/Th>/,
  ""
);

c = c.replace(
  /<Td colSpan=\{5\}/,
  "<Td colSpan={4}"
);

const tdToReplace = `<Td>
                      <div className="flex items-center gap-2 text-brand-medium cursor-pointer">
                        <FileText size={14} />
                        <span className="text-xs hover:underline">{req.fileName}</span>
                        <button className="text-gray-400 hover:text-brand-medium transition-colors ml-1" title="View file">
                          <Eye size={14} />
                        </button>
                      </div>
                    </Td>`;

c = c.replace(tdToReplace, "");

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log("column removed");
