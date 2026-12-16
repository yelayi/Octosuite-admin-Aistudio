const fs = require('fs');

const files = [
  'components/FlowDiagram.tsx',
  'pages/Dashboard.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/eBill/g, 'Ebill');
  content = content.replace(/eMail/g, 'Email');
  content = content.replace(/EBILL/g, 'Ebill');
  content = content.replace(/EMAIL/g, 'Email');
  fs.writeFileSync(file, content, 'utf8');
});

console.log("Done");
