const fs = require('fs');
const path = require('path');

// Safe list of dynamic keys
const WHITELIST = [
  'active', 'inactive', 'draft', 'status', 'error', 'failed', 'completed', 'pending_count',
  'received', 'sent', 'new', 'in_progress', 'rejected', 'archived', 'success', 'warning', 'info',
  'company', 'customer', 'due_date', 'amount', 'last_updated', 'channel'
];

function getFiles(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      if (!['node_modules', 'dist', '.git'].includes(file)) {
         results = results.concat(getFiles(filePath));
      }
    } else {
      if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
         results.push(filePath);
      }
    }
  });
  return results;
}

const allFiles = [...getFiles('pages'), ...getFiles('components'), ...getFiles('contexts'), ...getFiles('src')].filter(Boolean);

const usedKeys = new Set();
const keySources = {}; 

const tRegex = /t\(['"]([a-zA-Z0-9_]+)['"]\)/g;

for (const file of allFiles) {
  const content = fs.readFileSync(file, 'utf8');
  let match;
  
  let category = 'Common';
  if (file.includes('pages/settings')) category = 'Settings';
  else if (file.includes('pages/Dashboard')) category = 'Dashboard';
  else if (file.includes('pages/Login')) category = 'Authentication';
  else if (file.includes('pages/Companies') || file.includes('CompanyDetail')) category = 'Companies';
  else if (file.includes('pages/Creditor') || file.includes('Debtor')) category = 'Invoices & Orders';
  else if (file.includes('pages/Onboarding')) category = 'Onboarding';
  
  while ((match = tRegex.exec(content)) !== null) {
    const key = match[1];
    usedKeys.add(key);
    if (!keySources[key]) keySources[key] = new Set();
    keySources[key].add(category);
  }
}

WHITELIST.forEach(k => {
  usedKeys.add(k);
  if (!keySources[k]) keySources[k] = new Set(['Common']);
});

const originalLocales = fs.readFileSync('data/locales_backup.ts', 'utf8');
const enMatch = originalLocales.match(/en:\s*\{([\s\S]*?)\n\s*\},\n\s*de:/);
const deMatch = originalLocales.match(/de:\s*\{([\s\S]*?)\n\s*\}\n}/);

const parseKeys = (block) => {
  const keys = {};
  const lines = block.split('\n');
  for (const line of lines) {
    const match = line.match(/^\s*([a-zA-Z0-9_]+):\s*['"](.*?)['"],?\s*$/);
    if (match) {
      keys[match[1]] = match[2];
    }
  }
  return keys;
}

const enDict = parseKeys(enMatch ? enMatch[1] : '');
const deDict = parseKeys(deMatch ? deMatch[1] : '');

const categories = {};
for (const key of usedKeys) {
  if (!enDict[key]) continue; 
  const cats = Array.from(keySources[key] || ['Common']);
  const mainCat = cats[0];
  if (!categories[mainCat]) categories[mainCat] = [];
  categories[mainCat].push(key);
}

function buildLangObject(dict) {
  let lines = [];
  for (const cat of Object.keys(categories).sort()) {
    lines.push(`    // ${cat}`);
    for (const key of categories[cat].sort()) {
      if (dict[key] || enDict[key]) {
        lines.push(`    ${key}: "${dict[key] || enDict[key]}",`);
      }
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

const finalEn = buildLangObject(enDict);
const finalDe = buildLangObject(deDict);

const finalFileContent = `export const translations = {
  en: {
${finalEn}
  },
  de: {
${finalDe}
  }
};
`;

fs.writeFileSync('data/locales.ts', finalFileContent);
console.log('Cleanup completed!');
