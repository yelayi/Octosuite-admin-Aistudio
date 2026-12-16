const fs = require('fs');

for (const file of ['pages/DebtorsInvoice.tsx', 'pages/CreditorInvoice.tsx']) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(
    /const displayTotalPages = Math\.max\(totalPages, 2\);/g,
    "const displayTotalPages = Math.max(totalPages, 1);"
  );
  fs.writeFileSync(file, content, 'utf8');
}
console.log('Fixed pagination');
