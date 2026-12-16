const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  "const updateFinancialInterface = (id, field, value) => {",
  "const updateFinancialInterface = (id: string, field: string, value: any) => {"
);

c = c.replace(
  "const removeFinancialInterface = (id) => {",
  "const removeFinancialInterface = (id: string) => {"
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
