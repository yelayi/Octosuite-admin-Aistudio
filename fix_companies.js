const fs = require('fs');
let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

c = c.replace(
  /<div className="px-6 py-4 border-b border-gray-200 dark:border-\[#393939\] bg-white dark:bg-\[#161616\] flex flex-wrap items-center justify-between gap-4">\s*\{activeTab === 'directory' \? \(\s*<>\s*\{\/\* Filters with Common Tab Style \*\/\}/g,
  `{activeTab === 'directory' ? (
        <>
          <div className="px-6 py-4 border-b border-gray-200 dark:border-[#393939] bg-white dark:bg-[#161616] flex flex-wrap items-center justify-between gap-4">
            {/* Filters with Common Tab Style */}`
);

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
