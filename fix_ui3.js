const fs = require('fs');
let c = fs.readFileSync('components/UI.tsx', 'utf8');
const search = /overflow-hidden">\s*export const InfoTooltip = /;
const replace = `overflow-hidden">
        <TableSkeleton />
    </div>
  </div>
);

export const InfoTooltip = `;
c = c.replace(search, replace);
fs.writeFileSync('components/UI.tsx', c, 'utf8');
