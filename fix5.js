const fs = require('fs');
let dash = fs.readFileSync('pages/Dashboard.tsx', 'utf8');
dash = dash.replace(/Physical vs\. Digital Volume \& Adoption Rate/g, 'Physical vs. digital volume & adoption rate');
fs.writeFileSync('pages/Dashboard.tsx', dash, 'utf8');
console.log("Done");
