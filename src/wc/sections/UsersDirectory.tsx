import React, { ReactNode, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/UI';
import { Plus } from '../../components/Icons';
import { Wc } from '../library';
import { isWcLibraryAvailable } from '../core';
import { useLibraryT } from '../hooks';
import { companyOptions } from '../adapters';

/**
 * User directory from the shared library: DirectoryUserList, plus AddUserModal for "Add user".
 *
 * TODO(backend): DirectoryUserList loads the role list from /rbac and deletes users via /cdm;
 * AddUserModal loads roles and creates users via /cdm. Until then the list shows `users` (mock data)
 * and the modal reports success through `onAddUser` only.
 */
export const UsersDirectory: React.FC<{
  users: any[];
  companyId: string;
  /** The admin's original users section, shown when the library is unavailable. */
  fallback: ReactNode;
}> = ({ users, companyId, fallback }) => {
  const navigate = useNavigate();
  const t = useLibraryT();
  const [search, setSearch] = useState('');
  const [company, setCompany] = useState<string | null>(companyId);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const companies = useMemo(companyOptions, []);

  const visibleUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter(
      (u) =>
        (!company || u.companyId === company) &&
        (!term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)),
    );
  }, [users, search, company]);

  if (!isWcLibraryAvailable()) return <>{fallback}</>;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-end">
        <Button onClick={() => setIsAddOpen(true)} className="flex items-center gap-2 shadow-lg">
          <Plus size={16} /> {t('add_user')}
        </Button>
      </div>

      <Wc
        name="DirectoryUserList"
        fallback={fallback}
        users={visibleUsers}
        searchTerm={search}
        onSearchChange={setSearch}
        companiesList={companies}
        company={company}
        setCompany={setCompany}
        onRowClick={(user: any) => navigate(`/settings/users/${user.id}`)}
        onManage={(user: any) => navigate(`/settings/users/${user.id}`)}
        // TODO(backend): remove to let the library delete through /cdm.
        canDelete={false}
      />

      <Wc
        name="AddUserModal"
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        entityId={companyId}
        companyId={companyId}
        companies={companies}
        onAddUser={() => setIsAddOpen(false)}
        onSuccess={() => setIsAddOpen(false)}
        t={t}
      />
    </div>
  );
};

export default UsersDirectory;
