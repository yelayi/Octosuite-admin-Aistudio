const fs = require('fs');

let flow = fs.readFileSync('components/FlowDiagram.tsx', 'utf8');
flow = flow.replace(/SFTP Upload/g, 'SFTP upload');
flow = flow.replace(/Email Gateway/g, 'Email gateway');
flow = flow.replace(/API Interface/g, 'API interface');
fs.writeFileSync('components/FlowDiagram.tsx', flow, 'utf8');

let dash = fs.readFileSync('pages/Dashboard.tsx', 'utf8');
dash = dash.replace(/Print \(Legacy\)/g, 'Print (legacy)');
fs.writeFileSync('pages/Dashboard.tsx', dash, 'utf8');

console.log("Done");
