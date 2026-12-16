const fs = require('fs');
let c = fs.readFileSync('contexts/AuthContext.tsx', 'utf8');
c = c.replace(
  "(() => { try { localStorage.setItem('octosuite_user', JSON.stringify(userData); } catch (e) {} })());",
  "(() => { try { localStorage.setItem('octosuite_user', JSON.stringify(userData)); } catch (e) {} })();"
);
fs.writeFileSync('contexts/AuthContext.tsx', c, 'utf8');
