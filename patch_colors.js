const fs = require('fs');

// Patch components/UI.tsx InfoTooltip color
let ui = fs.readFileSync('components/UI.tsx', 'utf8');
ui = ui.replace(
  '<Info size={12} className="text-gray-400 hover:text-brand-medium transition-colors" />',
  '<Info size={12} className="text-brand-medium hover:text-brand-dark transition-colors" />'
);
fs.writeFileSync('components/UI.tsx', ui, 'utf8');

// Patch pages/settings/EBillConfiguration.tsx Info box color
let ebill = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');
ebill = ebill.replace(
  '<Info size={14} className="text-gray-400" />',
  '<Info size={14} className="text-brand-medium" />'
);
fs.writeFileSync('pages/settings/EBillConfiguration.tsx', ebill, 'utf8');

console.log("Colors patched");
