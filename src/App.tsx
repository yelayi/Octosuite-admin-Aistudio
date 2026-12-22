
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import WcTopbar from './wc/WcTopbar';
import WcLanguageBridge from './wc/WcLanguageBridge';
import WcProviders from './wc/WcProviders';
import Dashboard from './pages/Dashboard';
import { DebtorsInvoiceScreen, CreditorInvoiceScreen } from './wc/screens/DocumentScreens';
import DebtorsOrders from './pages/DebtorsOrders';
import CreditorOrders from './pages/CreditorOrders';
import EmptyDocumentPage from './pages/EmptyDocumentPage';
import GeneralSettings from './pages/settings/GeneralSettings';
import { ProfileScreen, UserDetailScreen } from './wc/screens/UserScreens';
import PlanSettings from './pages/settings/PlanSettings';
import { EBillScreen, EmailScreen, PrintScreen, EdiScreen, SftpScreen, EmailInboundScreen, ApiScreen, ProcessScreen } from './wc/screens/ChannelScreens';
import ChannelPriority from './pages/settings/ChannelPriority';
import { LogsScreen, SettingsLogsScreen } from './wc/screens/LogScreens';
import Companies from './pages/Companies';
import CompanyDetail from './pages/CompanyDetail';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import NoAccess from './pages/NoAccess';
import UnexpectedError from './pages/UnexpectedError';
import { LanguageProvider } from './contexts/LanguageContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import { TourProvider } from './contexts/TourContext';
import { LogsProvider } from './contexts/LogsContext';
import { ProductTour } from './components/ProductTour';
import { Wc } from './wc/library';
import { isWcLibraryAvailable } from './wc/core';
// Offline fallback only: the design system lives in the WC library (src/design-system there).
const DesignSystemPage = lazy(() => import('./design-system/showcase/DesignSystemPage'));

const AppContent: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);
  const hideShell = queryParams.get('shell') === 'false';
  
  const isAuthPage = location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/onboarding';

  if (location.pathname === '/unexpected-error') {
    return (
      <Routes>
        <Route path="/unexpected-error" element={<UnexpectedError />} />
      </Routes>
    );
  }

  if (location.pathname === '/design-system') {
    return (
      <Suspense fallback={null}>
        {isWcLibraryAvailable() ? (
          <WcProviders>
            <Wc name="DesignSystemShowcase" errorFallback={<DesignSystemPage />} />
          </WcProviders>
        ) : (
          <DesignSystemPage />
        )}
      </Suspense>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  if (isAuthPage && (hideShell || location.pathname === '/onboarding')) {
    return (
      <Routes>
        <Route path="/login" element={<Navigate to="/dashboard" replace />} />
        <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    );
  }

  return (
    <div className="flex h-screen bg-[#F5F7FA] dark:bg-[#050505] overflow-hidden font-sans text-slate-900 transition-colors duration-300 w-full max-w-full">
      {!hideShell && <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative w-full">
        {!hideShell && <WcTopbar toggleSidebar={() => setCollapsed(!collapsed)} collapsed={collapsed} />}
        
        <main className={`flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar bg-[#F5F7FA] dark:bg-[#050505] w-full`}>
          <div className={`min-w-0 h-full w-full max-w-full ${hideShell ? 'p-0' : ''}`}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              
              <Route path="/companies" element={<Companies />} />
              <Route path="/companies/:id" element={<CompanyDetail />} />
              <Route path="/logs" element={<LogsScreen />} />

              <Route path="/debtors/invoice" element={<DebtorsInvoiceScreen />} />
              <Route path="/debtors/orders" element={<DebtorsOrders />} />
              <Route path="/debtors/delivery-notes" element={<EmptyDocumentPage title="Delivery Notes" parentLabel="Debtors" />} />
              <Route path="/debtors/credit-notes" element={<EmptyDocumentPage title="Credit Notes" parentLabel="Debtors" />} />
              <Route path="/creditors/invoice" element={<CreditorInvoiceScreen />} />
              <Route path="/creditors/orders" element={<CreditorOrders />} />
              <Route path="/creditors/delivery-notes" element={<EmptyDocumentPage title="Delivery Notes" parentLabel="Creditors" />} />
              <Route path="/creditors/credit-notes" element={<EmptyDocumentPage title="Credit Notes" parentLabel="Creditors" />} />
              
              {/* Organization Profile encompasses General Settings, Users, Activity */}
              <Route path="/settings/organization" element={<GeneralSettings />} />
              <Route path="/settings/profile" element={<ProfileScreen />} />
              <Route path="/settings/general" element={<Navigate to="/settings/organization" replace />} />
              <Route path="/settings/users" element={<Navigate to="/settings/organization?tab=USERS" replace />} />
              <Route path="/settings/users/activity" element={<Navigate to="/settings/organization?tab=ACTIVITY" replace />} />
              <Route path="/settings/users/:userId" element={<UserDetailScreen />} />

              {/* The old channel overview page was removed; channels are managed in Organization profile. */}
              <Route path="/settings/channels" element={<Navigate to="/settings/organization?tab=CHANNELS" replace />} />
              <Route path="/settings/channels/priority" element={<ChannelPriority />} />
              <Route path="/settings/channels/process" element={<ProcessScreen />} />
              <Route path="/settings/channels/ebill" element={<EBillScreen />} />
              <Route path="/settings/channels/email" element={<EmailScreen />} />
              <Route path="/settings/channels/print" element={<PrintScreen />} />
              <Route path="/settings/channels/edi" element={<EdiScreen />} />
              <Route path="/settings/inbound/sftp" element={<SftpScreen />} />
              <Route path="/settings/inbound/email" element={<EmailInboundScreen />} />
              <Route path="/settings/inbound/api" element={<ApiScreen />} />
              <Route path="/settings/logs" element={<SettingsLogsScreen />} />
              <Route path="/settings/plans" element={<PlanSettings />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/no-access" element={<NoAccess />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <WcLanguageBridge />
      <AuthProvider>
        {/* Shared web component library: theme, translations, auth and toasts */}
        <WcProviders>
          <ToastProvider>
            <LogsProvider>
              <TourProvider>
                <AppContent />
                <ProductTour />
              </TourProvider>
            </LogsProvider>
          </ToastProvider>
        </WcProviders>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
