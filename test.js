const fs = require('fs');
const content = fs.readFileSync('pages/Dashboard.tsx', 'utf8');
const matches = content.match(/>\s*([^<]+)\s*</g);
if (matches) {
  matches.forEach(m => console.log(m.trim()));
}
