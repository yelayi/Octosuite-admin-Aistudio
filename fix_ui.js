const fs = require('fs');
let c = fs.readFileSync('components/UI.tsx', 'utf8');

c = c.replace(/<div className="bg-white dark:bg-\[#161616\] border border-gray-100 dark:border-\[#333\] rounded-\[6px\] shadow-sm flex flex-col mt-6 overflow-hidden">export const InfoTooltip/, `<div className="bg-white dark:bg-[#161616] border border-gray-100 dark:border-[#333] rounded-[6px] shadow-sm flex flex-col mt-6 overflow-hidden">
        <TableSkeleton />
    </div>
  </div>
);

export const InfoTooltip`);

fs.writeFileSync('components/UI.tsx', c, 'utf8');
