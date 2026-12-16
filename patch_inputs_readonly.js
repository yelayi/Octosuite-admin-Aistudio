const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

// Replace standard inputs with readOnly={isAdminView}
c = c.replace(/<Input\s+value=\{formData.legalName\}/g, `<Input readOnly={isAdminView} value={formData.legalName}`);
c = c.replace(/<Input\s+value=\{formData.enterpriseId\}/g, `<Input readOnly={isAdminView} value={formData.enterpriseId}`);
// Selects might be a bit tricky, but let's assume they can't be changed. Or we can just leave Selects as is, or pass disabled={isAdminView} if supported.
c = c.replace(/<Select\s+value=\{formData.language\}/g, `<Select disabled={isAdminView} value={formData.language}`);
c = c.replace(/<Select\s+value=\{formData.sector\}/g, `<Select disabled={isAdminView} value={formData.sector}`);
c = c.replace(/<Input\s+value=\{fi.iban\}/g, `<Input readOnly={isAdminView} value={fi.iban}`);
c = c.replace(/<Input\s+value=\{fi.iid\}/g, `<Input readOnly={isAdminView} value={fi.iid}`);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("inputs readonly patched");
