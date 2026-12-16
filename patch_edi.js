const fs = require('fs');

let c = fs.readFileSync('pages/settings/EdiConfiguration.tsx', 'utf8');
if (!c.includes("import { useLanguage }")) {
    c = c.replace(
        "import { useNavigate, useLocation } from 'react-router-dom';",
        "import { useNavigate, useLocation } from 'react-router-dom';\nimport { useLanguage } from '../../context/LanguageContext';"
    );
}

if (!c.includes("const { t } = useLanguage();")) {
    c = c.replace(
        "const navigate = useNavigate();",
        "const { t } = useLanguage();\n  const navigate = useNavigate();"
    );
}

fs.writeFileSync('pages/settings/EdiConfiguration.tsx', c, 'utf8');
console.log('Edi patched');
