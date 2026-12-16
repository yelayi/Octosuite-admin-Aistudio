import React, { useState, useMemo } from 'react';
import { Modal, Input, Button } from './UI';
import { Search, ArrowUpRight, Plus, AlertCircle } from './Icons';
import { Company } from '../data/companies';
import { ChannelType } from '../types';

export interface BillerDirectoryRecord {
  billerId: string;
  companyName: string;
  uid: string;
  sector: string;
  city: string;
  country: string;
  email: string;
  ebillStatus: 'Active' | 'Verified';
}

const NETWORK_BILLER_CATALOG: BillerDirectoryRecord[] = [
  {
    billerId: '41010000000000000',
    companyName: 'Geberit AG',
    uid: 'CHE-101.234.567',
    sector: 'Manufacturing',
    city: 'Jona',
    country: 'CH',
    email: 'invoice.ch@geberit.com',
    ebillStatus: 'Active',
  },
  {
    billerId: '41010000000223344',
    companyName: 'Sika Schweiz AG',
    uid: 'CHE-222.333.444',
    sector: 'Chemicals',
    city: 'Zürich',
    country: 'CH',
    email: 'finance@ch.sika.com',
    ebillStatus: 'Verified',
  },
  {
    billerId: '41010000000334455',
    companyName: 'Lonza AG',
    uid: 'CHE-333.444.555',
    sector: 'Pharma',
    city: 'Basel',
    country: 'CH',
    email: 'ap.ch@lonza.com',
    ebillStatus: 'Active',
  },
  {
    billerId: '41010000000112233',
    companyName: 'Swisscom (Schweiz) AG',
    uid: 'CHE-111.222.333',
    sector: 'Telecommunications',
    city: 'Bern',
    country: 'CH',
    email: 'billing@swisscom.com',
    ebillStatus: 'Active',
  },
  {
    billerId: '41010000000999888',
    companyName: 'Migros-Genossenschafts-Bund',
    uid: 'CHE-999.888.777',
    sector: 'Retail',
    city: 'Zürich',
    country: 'CH',
    email: 'invoice-center@mgb.ch',
    ebillStatus: 'Verified',
  },
  {
    billerId: '41010000000512030',
    companyName: 'Helvetia Versicherungen AG',
    uid: 'CHE-105.844.210',
    sector: 'Insurance',
    city: 'St. Gallen',
    country: 'CH',
    email: 'ebill@helvetia.ch',
    ebillStatus: 'Active',
  },
  {
    billerId: '41010000000778899',
    companyName: 'SBB CFF FFS',
    uid: 'CHE-102.909.703',
    sector: 'Transport & Logistics',
    city: 'Bern',
    country: 'CH',
    email: 'billing@sbb.ch',
    ebillStatus: 'Active',
  },
  {
    billerId: '41010000000600100',
    companyName: 'PostFinance AG',
    uid: 'CHE-114.828.513',
    sector: 'Financial Services',
    city: 'Bern',
    country: 'CH',
    email: 'ebill-ops@postfinance.ch',
    ebillStatus: 'Active',
  },
];

interface BillerSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingCompanies: Company[];
  onSelectCompany: (companyId: string, mode: 'view' | 'switch') => void;
  onAddBillerCompany: (record: BillerDirectoryRecord) => void;
  cancelLabel?: string;
}

export const BillerSearchModal: React.FC<BillerSearchModalProps> = ({
  isOpen,
  onClose,
  existingCompanies,
  onSelectCompany,
  onAddBillerCompany,
  cancelLabel = 'Cancel',
}) => {
  const [query, setQuery] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<
    Array<BillerDirectoryRecord & { existingCompanyId?: string }>
  >([]);

  const mergedCatalog = useMemo(() => {
    const byUidOrName = new Map<string, Company>();
    existingCompanies.forEach((c) => {
      byUidOrName.set(c.name.toLowerCase(), c);
      byUidOrName.set(c.uid.toLowerCase(), c);
    });

    const records: Array<BillerDirectoryRecord & { existingCompanyId?: string }> =
      NETWORK_BILLER_CATALOG.map((item) => {
        const match =
          byUidOrName.get(item.companyName.toLowerCase()) ||
          byUidOrName.get(item.uid.toLowerCase());
        const ebillChannel = match?.channels.find(
          (ch) => ch.type === ChannelType.EBILL && ch.identifier
        );
        return {
          ...item,
          billerId: ebillChannel?.identifier || item.billerId,
          existingCompanyId: match?.id,
        };
      });

    existingCompanies.forEach((company) => {
      const alreadyListed = records.some(
        (r) =>
          r.existingCompanyId === company.id ||
          r.companyName.toLowerCase() === company.name.toLowerCase()
      );
      if (!alreadyListed) {
        const ebillChannel = company.channels.find(
          (ch) => ch.type === ChannelType.EBILL
        );
        records.push({
          billerId: ebillChannel?.identifier || company.uid,
          companyName: company.name,
          uid: company.uid,
          sector: company.sector,
          city: company.city,
          country: company.country,
          email: company.contactEmail,
          ebillStatus: ebillChannel?.status === 'Active' ? 'Active' : 'Verified',
          existingCompanyId: company.id,
        });
      }
    });

    return records;
  }, [existingCompanies]);

  const resetForm = () => {
    setQuery('');
    setErrorMessage(null);
    setHasSearched(false);
    setResults([]);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setErrorMessage('Enter a Company Name or Biller ID to search.');
      setHasSearched(false);
      setResults([]);
      return;
    }

    const qLower = trimmed.toLowerCase();
    const qCompact = trimmed.replace(/\s+/g, '').toLowerCase();

    setErrorMessage(null);
    const matched = mergedCatalog.filter((entry) => {
      const nameMatch = entry.companyName.toLowerCase().includes(qLower);
      const idMatch =
        entry.billerId.replace(/\s+/g, '').toLowerCase().includes(qCompact) ||
        entry.uid.replace(/\s+/g, '').toLowerCase().includes(qCompact);
      return nameMatch || idMatch;
    });

    setResults(matched);
    setHasSearched(true);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Search Biller"
      maxWidth="max-w-lg"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            className="border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-[#333] dark:text-gray-200 dark:hover:bg-[#262626]"
          >
            {cancelLabel}
          </Button>
          <Button
            type="submit"
            form="biller-search-form"
            className="flex items-center gap-2"
          >
            <Search size={15} />
            Search
          </Button>
        </>
      }
    >
      <form id="biller-search-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <label
            htmlFor="biller-search-query"
            className="block text-xs font-semibold text-[#161616] dark:text-white"
          >
            Company Name or Biller ID{' '}
            <span className="text-[#474D22] dark:text-[#B4C23E]" aria-hidden="true">
              *
            </span>
          </label>
          <Input
            id="biller-search-query"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Enter company name or Biller ID"
            autoFocus
          />
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-center gap-2 text-xs font-medium text-red-600 dark:text-red-400 pt-1"
          >
            <AlertCircle size={14} className="shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {hasSearched && (
          <div className="pt-4 mt-2 border-t border-gray-200 dark:border-[#262626] space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
              <span className="font-semibold text-[#161616] dark:text-white">
                Search Results
              </span>
              <span className="tabular-nums">
                {results.length} {results.length === 1 ? 'biller' : 'billers'} found
              </span>
            </div>

            {results.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  No matching biller found in the eBill network.
                </p>
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-[#474D22] dark:text-[#B4C23E] hover:underline cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-[#222222] max-h-56 overflow-y-auto custom-scrollbar">
                {results.map((biller) => (
                  <div
                    key={biller.billerId}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-semibold text-[#161616] dark:text-white truncate">
                        {biller.companyName}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                        <span className="font-mono tabular-nums text-[#474D22] dark:text-[#B4C23E]">
                          {biller.billerId}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {biller.city}, {biller.country}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{biller.sector}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const targetId = biller.existingCompanyId || biller.companyName;
                          handleClose();
                          onSelectCompany(targetId, 'view');
                        }}
                        className="shrink-0 text-xs px-2.5 py-1"
                      >
                        View
                      </Button>
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => {
                          const targetId = biller.existingCompanyId || biller.companyName;
                          handleClose();
                          onSelectCompany(targetId, 'switch');
                        }}
                        className="shrink-0 text-xs px-2.5 py-1 bg-[#474D22] hover:bg-[#3a3f1c] text-white"
                      >
                        Switch
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </form>
    </Modal>
  );
};
