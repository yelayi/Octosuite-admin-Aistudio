const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// The import map
const start = html.indexOf('<script type="importmap">');
if (start !== -1) {
  const end = html.indexOf('</script>', start);
  html = html.substring(0, start) + html.substring(end + 9);
}

// Remove any lingering /@vite/client if it exists
html = html.replace(/<script[^>]*src="\/@vite\/client"[^>]*><\/script>/g, '');

fs.writeFileSync('index.html', html, 'utf8');
