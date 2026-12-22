/**
 * User and profile screens rendered by the shared web component library.
 */
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { isWcLibraryAvailable } from '../core';
import { useLibraryT } from '../hooks';
import { useAuth } from '../../contexts/AuthContext';
import { usersData } from '../../data/users';
import { DEFAULT_ENTITY_ID, toCompanyUser, toProfileUser, userInvoices } from '../adapters';
import { Button } from '../../components/UI';
import { LibraryPage, LibrarySlot, useConfigNavigation, WcLoading } from './LibraryPage';
import { Wc } from '../library';
import LocalMyProfile from '../../pages/settings/MyProfile';
import LocalUserDetail from '../../pages/settings/UserDetail';

const USERS_PATH = '/settings/organization?tab=USERS';

/** TODO(backend): ProfilePage saves through services/userService and then calls refetchAuth(). */
export const ProfileScreen: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  if (!isWcLibraryAvailable()) return <LocalMyProfile />;

  // ProfilePage draws its own page header.
  return (
    <Wc
      name="ProfilePage"
      user={toProfileUser(user)}
      loginType="admin"
      onBack={() => navigate('/dashboard')}
      onNavigate={(path: string) => navigate(path)}
      fallback={<WcLoading />}
      errorFallback={<LocalMyProfile />}
    />
  );
};

/**
 * User detail (library UserDetailPage) with an edit mode (library UserForm).
 * TODO(backend): UserForm creates/updates users through /cdm; UserDetailPage still gets mock data here.
 */
export const UserDetailScreen: React.FC = () => {
  const { userId } = useParams();
  const t = useLibraryT();
  const [editing, setEditing] = useState(false);
  const { goBack, unsavedModal, formProps } = useConfigNavigation(USERS_PATH);
  if (!isWcLibraryAvailable()) return <LocalUserDetail />;

  const user = usersData.find((u) => u.id === userId);
  const libraryUser = user ? toCompanyUser(user) : null;

  return (
    <LibraryPage
      title={user ? user.name : 'User'}
      breadcrumbs={['Settings', 'Users', user?.name ?? '']}
      onBack={editing ? () => setEditing(false) : goBack}
      actions={
        !editing && user ? (
          <Button onClick={() => setEditing(true)}>Edit user</Button>
        ) : undefined
      }
    >
      {editing ? (
        <LibrarySlot
          name="UserForm"
          isUserEditMode
          userId={userId}
          companyId={DEFAULT_ENTITY_ID}
          initialData={libraryUser ?? undefined}
          t={t}
          onSuccess={() => setEditing(false)}
          onCancel={() => setEditing(false)}
          onDirtyChange={formProps.onDirtyChange}
        />
      ) : (
        <LibrarySlot name="UserDetailPage" user={libraryUser} invoices={userId ? userInvoices(userId) : []} t={t} />
      )}
      {unsavedModal}
    </LibraryPage>
  );
};
