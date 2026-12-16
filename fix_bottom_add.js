const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  /\{formData\.financialInterfaces\.length > 1 && \(\s*<button \s*onClick=\{addFinancialInterface\}/,
  `{!isAdminView && formData.financialInterfaces.length > 1 && (
            <button 
              onClick={addFinancialInterface}`
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("bottom add fixed");
