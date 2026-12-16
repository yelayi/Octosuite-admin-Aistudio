const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Remove importmap
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, '');

// Fix script src
html = html.replace(/src="index\.tsx"/, 'src="/index.tsx"');

fs.writeFileSync('index.html', html, 'utf8');
