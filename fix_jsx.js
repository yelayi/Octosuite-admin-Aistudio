const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  /\{index === 0 && formData\.financialInterfaces\.length === 1 \? \(\s*\{!isAdminView && \(\s*<button onClick=\{addFinancialInterface\}/g,
  `{index === 0 && formData.financialInterfaces.length === 1 ? (
                   !isAdminView ? (
                     <button onClick={addFinancialInterface}`
);

c = c.replace(
  /<Plus size=\{20\} \/>\s*<\/button>\s*\)\}\s*\) : \(\s*\{!isAdminView && \(/g,
  `<Plus size={20} />
                     </button>
                   ) : null
                 ) : (
                   !isAdminView ? (`
);

c = c.replace(
  /<X size=\{20\} \/>\s*<\/button>\s*\)\}\s*\)\}/g,
  `<X size={20} />
                     </button>
                   ) : null
                 )}`
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("JSX fixed");
