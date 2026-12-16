const fs = require('fs');

let locales = fs.readFileSync('data/locales.ts', 'utf8');
locales = locales.replace('info_email_gateway: "The email address used as the gateway.",', 'info_email_gateway: "The email address used as the gateway.",\n    info_print_partner: "Select the external print partner for document processing.",');
fs.writeFileSync('data/locales.ts', locales, 'utf8');

let printConf = fs.readFileSync('pages/settings/PrintConfiguration.tsx', 'utf8');
printConf = printConf.replace('<InfoTooltip text={t(\'info_default\')} />', '<InfoTooltip text={t(\'info_print_partner\')} />');
fs.writeFileSync('pages/settings/PrintConfiguration.tsx', printConf, 'utf8');

console.log("Patched print partner tooltip");
