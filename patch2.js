const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

c = c.replace(
  "const [formData, setFormData] = useState({",
  `const uploadedFile = queryParams.get('file');

  const [formData, setFormData] = useState({`
);

c = c.replace(
  "{ id: '1', iban: '', iid: '00000', currency: 'CHF', fileName: null }",
  "{ id: '1', iban: '', iid: '00000', currency: 'CHF', fileName: uploadedFile || null }"
);

fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("ebill patched");
