const fs = require('fs');
const execSync = require('child_process').execSync;

function safeLocalStorage(code) {
  // Replace localStorage.getItem
  return code.replace(/localStorage\.getItem\(([^)]+)\)/g, "(() => { try { return localStorage.getItem($1); } catch (e) { return null; } })()")
             .replace(/localStorage\.setItem\(([^,]+),\s*([^)]+)\)/g, "(() => { try { localStorage.setItem($1, $2); } catch (e) {} })()")
             .replace(/localStorage\.removeItem\(([^)]+)\)/g, "(() => { try { localStorage.removeItem($1); } catch (e) {} })()");
}

const files = execSync('grep -rl "localStorage" . --exclude-dir=node_modules --exclude=fix_localstorage.js --exclude=package-lock.json').toString().trim().split('\n');
files.forEach(f => {
  if (!f) return;
  let c = fs.readFileSync(f, 'utf8');
  let newC = safeLocalStorage(c);
  if (c !== newC) {
    fs.writeFileSync(f, newC, 'utf8');
    console.log('Fixed', f);
  }
});
