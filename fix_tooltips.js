const fs = require('fs');
const path = require('path');

const dir = 'pages/settings';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Replace <InfoTooltip text={t('some_key', 'some text')} />
  // with <InfoTooltip text="some text" />
  content = content.replace(/<InfoTooltip text=\{t\('[^']+', '([^']+)'\)\} \/>/g, (match, p1) => {
    return `<InfoTooltip text="${p1}" />`;
  });

  fs.writeFileSync(filePath, content, 'utf8');
});
console.log("Done fixing tooltips.");
