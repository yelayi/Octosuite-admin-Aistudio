const fs = require('fs');

let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

c = c.replace(
  "<Button variant=\"outline\" className=\"h-7 text-xs px-3\" onClick={() => navigate('/settings/channels/ebill')}>",
  "<Button variant=\"outline\" className=\"h-7 text-xs px-3\" onClick={() => navigate(`/settings/channels/ebill?file=\${encodeURIComponent(req.fileName)}`)}>"
);

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log("companies patched");
