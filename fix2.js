const fs = require('fs');
const file = 'components/FlowDiagram.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/>Raw Input</g, '>Raw input<');
content = content.replace(/>Processing Count</g, '>Processing count<');
content = content.replace(/>Net Processed</g, '>Net processed<');

// Also update FlowDiagram.tsx filters labels
content = content.replace(/>Channels & statuses</g, '>Channels & statuses<');
// They are already in sentence case, e.g. "Channels & statuses"
content = content.replace(/>Channel</g, '>Channel<');
content = content.replace(/>Status</g, '>Status<');

fs.writeFileSync(file, content, 'utf8');
console.log("Done");
