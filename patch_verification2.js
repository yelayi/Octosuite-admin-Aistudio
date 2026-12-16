const fs = require('fs');

let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

const target = `<Button variant="outline" className="h-7 text-xs px-3 text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleReject(req.id)}>
                          Reject
                        </Button>
                        <Button className="h-7 text-xs px-3" onClick={() => handleApprove(req.id)}>
                          Approve
                        </Button>`;

c = c.replace(target, "");

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log("patched 2");
