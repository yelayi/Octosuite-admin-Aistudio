const fs = require('fs');
let c = fs.readFileSync('pages/Companies.tsx', 'utf8');
c = c.replace(
  `  const handleApprove = (id: string) => {
    setVerificationRequests(prev => prev.filter(r => r.id !== id));
  };
  
  const handleReject = (id: string) => {
    setVerificationRequests(prev => prev.filter(r => r.id !== id));
  };`,
  ""
);
fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log("patched 3");
