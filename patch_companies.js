const fs = require('fs');

let c = fs.readFileSync('pages/Companies.tsx', 'utf8');

// 1. Add activeTab state
c = c.replace(
  "const [isLoading, setIsLoading] = useState(true);",
  "const [isLoading, setIsLoading] = useState(true);\n  const [activeTab, setActiveTab] = useState<'directory' | 'verification'>('directory');"
);

// 2. Add mock requests
c = c.replace(
  "// New Company Form State",
  `// Mock Verification Requests
  const [verificationRequests, setVerificationRequests] = useState([
    { id: '1', companyName: 'Acme Corp', fileName: 'ebill_auth_acme.pdf', date: '2026-07-23', status: 'Pending' },
    { id: '2', companyName: 'Globex Inc', fileName: 'mandate_globex.pdf', date: '2026-07-22', status: 'Pending' }
  ]);
  
  const handleApprove = (id: string) => {
    setVerificationRequests(prev => prev.filter(r => r.id !== id));
  };
  
  const handleReject = (id: string) => {
    setVerificationRequests(prev => prev.filter(r => r.id !== id));
  };

  // New Company Form State`
);

// 3. Add tab bar before Card
c = c.replace(
  "<Card className=\"overflow-hidden border-t-4 border-t-brand-medium p-0\">",
  `<div className="flex border-b border-gray-200 dark:border-[#393939] mb-6">
        <button 
          className={\`pb-3 px-4 text-sm font-medium border-b-2 transition-colors \${activeTab === 'directory' ? 'border-brand-medium text-brand-medium' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}\`}
          onClick={() => setActiveTab('directory')}
        >
          Companies Directory
        </button>
        <button 
          className={\`pb-3 px-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 \${activeTab === 'verification' ? 'border-brand-medium text-brand-medium' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}\`}
          onClick={() => setActiveTab('verification')}
        >
          Verification Requests
          {verificationRequests.length > 0 && (
            <span className="bg-brand-medium text-white text-[10px] px-1.5 py-0.5 rounded-full">{verificationRequests.length}</span>
          )}
        </button>
      </div>

      <Card className="overflow-hidden border-t-4 border-t-brand-medium p-0">`
);

// 4. Wrap existing table in conditional and add new table
c = c.replace(
  "{/* Filters with Common Tab Style */}",
  `{activeTab === 'directory' ? (
          <>
            {/* Filters with Common Tab Style */}`
);

// Need to replace the end of the table
c = c.replace(
  "        </Table>\n        </div>\n      </Card>",
  `        </Table>
        </div>
        </>
        ) : (
          <div className="tour-step-company-table">
            <Table>
              <Thead>
                <Tr isHeader>
                  <Th>Company Name</Th>
                  <Th>Uploaded File</Th>
                  <Th>Date</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Actions</Th>
                </Tr>
              </Thead>
              <Tbody>
                {verificationRequests.length === 0 ? (
                  <Tr>
                    <Td colSpan={5} className="text-center py-8 text-gray-500">No pending verification requests.</Td>
                  </Tr>
                ) : verificationRequests.map(req => (
                  <Tr key={req.id}>
                    <Td>
                      <span className="text-sm font-medium">{req.companyName}</span>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2 text-brand-medium hover:underline cursor-pointer">
                        <FileText size={14} />
                        <span className="text-xs">{req.fileName}</span>
                      </div>
                    </Td>
                    <Td>
                      <span className="text-xs text-gray-500">{req.date}</span>
                    </Td>
                    <Td>
                      <span className="px-2 py-0.5 rounded text-[10px] font-black border bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-900/30">
                        {req.status}
                      </span>
                    </Td>
                    <Td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="outline" className="h-7 text-xs px-3" onClick={() => navigate('/settings/channels/ebill')}>
                          Open Configuration
                        </Button>
                        <Button variant="outline" className="h-7 text-xs px-3 text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleReject(req.id)}>
                          Reject
                        </Button>
                        <Button className="h-7 text-xs px-3" onClick={() => handleApprove(req.id)}>
                          Approve
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </div>
        )}
      </Card>`
);

fs.writeFileSync('pages/Companies.tsx', c, 'utf8');
console.log('patched');
