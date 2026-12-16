const fs = require('fs');
const file = 'components/FlowDiagram.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/>COMPLETED</g, '>Completed<');
content = content.replace(/>PENDING</g, '>Pending<');
content = content.replace(/>FAILED</g, '>Failed<');
content = content.replace(/>REJECTED</g, '>Rejected<');
content = content.replace(/>DELIVERED</g, '>Delivered<');
content = content.replace(/>BOUNCED</g, '>Bounced<');
content = content.replace(/>PRINTED</g, '>Printed<');
content = content.replace(/>MAILED</g, '>Mailed<');
content = content.replace(/>RETURNED</g, '>Returned<');
content = content.replace(/effectiveLabel = 'EFFECTIVE'/g, "effectiveLabel = 'Effective'");
content = content.replace(/chanStatus : 'EFFECTIVE'/g, "chanStatus : 'Effective'");
content = content.replace(/>INCOMING FILES</g, '>Incoming files<');
content = content.replace(/>TOTAL</g, '>Total<');
content = content.replace(/'EBILL NETWORK'/g, "'eBill network'");
content = content.replace(/'DIGITAL EMAIL'/g, "'Digital email'");
content = content.replace(/'PHYSICAL PRINT'/g, "'Physical print'");

fs.writeFileSync(file, content, 'utf8');
console.log("Done");
