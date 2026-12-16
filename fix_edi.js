const fs = require('fs');
let c = fs.readFileSync('pages/settings/EdiConfiguration.tsx', 'utf8');

c = c.replace(
    "import { useLanguage } from '../../context/LanguageContext';",
    "import { useTranslation } from '../../contexts/LanguageContext';"
);

c = c.replace(
    "const { t } = useLanguage();",
    "const { t } = useTranslation();"
);

fs.writeFileSync('pages/settings/EdiConfiguration.tsx', c, 'utf8');
console.log('Fixed EdiConfiguration');
