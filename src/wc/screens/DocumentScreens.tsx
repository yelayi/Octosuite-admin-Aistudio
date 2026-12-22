/**
 * Invoice screens rendered by the shared web component library.
 *
 * TODO(backend): InvoiceTable loads transactions from /txn/transactions (endpoints/txn)
 * and DocumentPreview loads the PDF/XML of the selected transaction.
 */
import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { isWcLibraryAvailable } from '../core';
import { LibraryPage, LibrarySlot } from './LibraryPage';
import LocalDebtorsInvoice from '../../pages/DebtorsInvoice';
import LocalCreditorInvoice from '../../pages/CreditorInvoice';

type InvoiceSide = 'debtors' | 'creditors';

const InvoicesScreen: React.FC<{ side: InvoiceSide }> = ({ side }) => {
  const [params] = useSearchParams();
  const [selected, setSelected] = useState<any | null>(null);
  const label = side === 'debtors' ? 'Debtors' : 'Creditors';

  if (selected) {
    return (
      <div className="p-6 max-w-[1920px] mx-auto">
        <LibrarySlot name="DocumentPreview" document={selected} type="INVOICE" onBack={() => setSelected(null)} />
      </div>
    );
  }

  return (
    <LibraryPage title={`${label} invoices`} breadcrumbs={[label, 'Invoice']}>
      <LibrarySlot
        name="InvoiceTable"
        isAdmin
        // The Topbar search sends transaction hits here as ?search=<number>.
        searchQuery={params.get('search') ?? undefined}
        onInvoiceSelect={(invoice: any) => setSelected(invoice)}
      />
    </LibraryPage>
  );
};

export const DebtorsInvoiceScreen: React.FC = () =>
  isWcLibraryAvailable() ? <InvoicesScreen side="debtors" /> : <LocalDebtorsInvoice />;

// TODO(backend): InvoiceTable has no debtor/creditor switch yet; creditors use the same table until it does.
export const CreditorInvoiceScreen: React.FC = () =>
  isWcLibraryAvailable() ? <InvoicesScreen side="creditors" /> : <LocalCreditorInvoice />;
