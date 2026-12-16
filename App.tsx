
import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Dashboard from './pages/Dashboard';
import DebtorsInvoice from './pages/DebtorsInvoice';
import DebtorsOrders from './pages/DebtorsOrders';
import CreditorInvoice from './pages/CreditorInvoice';
import CreditorOrders from './pages/CreditorOrders';
import EmptyDocumentPage from './pages/EmptyDocumentPage';
import GeneralSettings from './pages/settings/GeneralSettings';
import MyProfile from './pages/settings/MyProfile';
import PlanSettings from './pages/settings/PlanSettings';
import EBillConfiguration from './pages/settings/EBillConfiguration';
import EmailConfiguration from './pages/settings/EmailConfiguration';
import EmailInboundConfiguration from './pages/settings/EmailInboundConfiguration';
import ApiInboundConfiguration from './pages/settings/ApiInboundConfiguration';
import PrintConfiguration from './pages/settings/PrintConfiguration';
import SftpConfiguration from './pages/settings/SftpConfiguration';
import ChannelSettings from './pages/settings/ChannelSettings';
import ChannelPriority from './pages/settings/ChannelPriority';
import UploadProcess from './pages/UploadProcess';
import SettingsLogs from './pages/settings/SettingsLogs';
import UserDetail from './pages/settings/UserDetail';
import Companies from './pages/Companies';
import CompanyDetail from './pages/CompanyDetail';
import Logs from './pages/Logs';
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
        {!hideShell && <Topbar toggleSidebar={() => setCollapsed(!collapsed)} collapsed={collapsed} />}
        
        <main className={`flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar bg-[#F5F7FA] dark:bg-[#050505] w-full`}>
          <div className={`min-w-0 h-full w-full max-w-full ${hideShell ? 'p-0' : ''}`}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              
              <Route path="/companies" element={<Companies />} />
              <Route path="/companies/:id" element={<CompanyDetail />} />
              <Route path="/logs" element={<Logs />} />

              <Route path="/debtors/invoice" element={<DebtorsInvoice />} />
              <Route path="/debtors/orders" element={<DebtorsOrders />} />
              <Route path="/debtors/delivery-notes" element={<EmptyDocumentPage title="Delivery Notes" parentLabel="Debtors" />} />
              <Route path="/debtors/credit-notes" element={<EmptyDocumentPage title="Credit Notes" parentLabel="Debtors" />} />
              <Route path="/creditors/invoice" element={<CreditorInvoice />} />
              <Route path="/creditors/orders" element={<CreditorOrders />} />
              <Route path="/creditors/delivery-notes" element={<EmptyDocumentPage title="Delivery Notes" parentLabel="Creditors" />} />
              <Route path="/creditors/credit-notes" element={<EmptyDocumentPage title="Credit Notes" parentLabel="Creditors" />} />
              
              {/* Organization Profile encompasses General Settings, Users, Activity */}
              <Route path="/settings/organization" element={<GeneralSettings />} />
              <Route path="/settings/profile" element={<MyProfile />} />
              <Route path="/settings/general" element={<Navigate to="/settings/organization" replace />} />
              <Route path="/settings/users" element={<Navigate to="/settings/organization?tab=USERS" replace />} />
              <Route path="/settings/users/activity" element={<Navigate to="/settings/organization?tab=ACTIVITY" replace />} />
              <Route path="/settings/users/:userId" element={<UserDetail />} />

              <Route path="/settings/channels" element={<ChannelSettings />} />
              <Route path="/settings/channels/priority" element={<ChannelPriority />} />
              <Route path="/settings/channels/process" element={<UploadProcess />} />
              <Route path="/settings/channels/ebill" element={<EBillConfiguration />} />
              <Route path="/settings/channels/email" element={<EmailConfiguration />} />
              <Route path="/settings/channels/print" element={<PrintConfiguration />} />
              <Route path="/settings/inbound/sftp" element={<SftpConfiguration />} />
              <Route path="/settings/inbound/email" element={<EmailInboundConfiguration />} />
              <Route path="/settings/inbound/api" element={<ApiInboundConfiguration />} />
              <Route path="/settings/logs" element={<SettingsLogs />} />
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
      <AuthProvider>
        <ToastProvider>
          <LogsProvider>
            <TourProvider>
              <AppContent />
              <ProductTour />
            </TourProvider>
          </LogsProvider>
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
