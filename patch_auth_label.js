const fs = require('fs');

let c = fs.readFileSync('pages/settings/EBillConfiguration.tsx', 'utf8');

const oldLabel = '<label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">AUTHORIZATION FILE *</label>';
const newLabel = '<label className="text-[10px] font-bold text-gray-400 flex items-center uppercase tracking-wider">AUTHORIZATION FILE * <InfoTooltip text={t("info_authorization_file")} /></label>';

c = c.replace(oldLabel, newLabel);
fs.writeFileSync('pages/settings/EBillConfiguration.tsx', c, 'utf8');
console.log("added info tooltip to authorization file label");
