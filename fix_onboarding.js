const fs = require('fs');
let c = fs.readFileSync('pages/Onboarding.tsx', 'utf8');
c = c.replace(
  "(() => { try { localStorage.setItem(ONBOARDING_STATE_KEY, JSON.stringify({ ...current, ...updates }); } catch (e) {} })());",
  "(() => { try { localStorage.setItem(ONBOARDING_STATE_KEY, JSON.stringify({ ...current, ...updates })); } catch (e) {} })();"
);
fs.writeFileSync('pages/Onboarding.tsx', c, 'utf8');
