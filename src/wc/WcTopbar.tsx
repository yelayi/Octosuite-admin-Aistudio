import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import LocalTopbar from '../components/Topbar';
import { useAuth } from '../contexts/AuthContext';
import { useTour } from '../contexts/TourContext';
import { getTourStepsForPath } from '../constants/tourSteps';
import { Wc } from './library';

interface ShellTopbarProps {
  toggleSidebar: () => void;
  collapsed: boolean;
}

/** App header from the shared web component library, wired to the admin's auth, routing and tour. */
const WcTopbar: React.FC<ShellTopbarProps> = ({ toggleSidebar, collapsed }) => {
  const { user, logout } = useAuth();
  const { startTour } = useTour();
  const navigate = useNavigate();
  const location = useLocation();

  const [firstName = '', ...rest] = (user?.name ?? '').split(' ');
  const libraryUser = user ? { firstName, lastName: rest.join(' '), email: user.email } : null;

  return (
    <Wc
      name="Topbar"
      fallback={<LocalTopbar toggleSidebar={toggleSidebar} collapsed={collapsed} />}
      toggleSidebar={toggleSidebar}
      collapsed={collapsed}
      user={libraryUser}
      loginType="admin"
      onSignOut={() => {
        logout();
        navigate('/login');
      }}
      onNavigateProfile={() => navigate('/settings/profile')}
      onStartTour={() => startTour(getTourStepsForPath(location.pathname))}
      // TODO(backend): set to true once the search API (/search) is reachable; it then also finds
      // transactions and companies. Until then only the built-in page list is searched.
      enableApiSearch={false}
    />
  );
};

export default WcTopbar;
