import React, { ReactNode, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getWcCore } from './core';
import { toLibraryAuthUser } from './adapters';

/**
 * Providers the library components rely on:
 * - ThemeProvider: sets the brand CSS variables (fetches the tenant theme, falls back to the default theme)
 * - LanguageProvider: loads the "octosuite" translations
 * - AuthProvider: current user, login type and permissions (`useAuth()` inside library components)
 * - Toaster: renders `toast.success()` / `toast.error()` messages
 *
 * Without the library, children render unchanged.
 */
const WcProviders: React.FC<{ children: ReactNode }> = ({ children }) => {
  const core = getWcCore();
  const { user, isAuthenticated } = useAuth();

  // TODO(backend): replace with the real session call, e.g. GET /cdm/user/me.
  // The library's AuthProvider then loads permissions from GET /rbac/roles/{role}/permission-categories.
  const fetchUser = useCallback(async () => {
    return {
      user: toLibraryAuthUser(user),
      ssoLogoutUrl: null,
      loginType: isAuthenticated ? 'admin' : null,
      authenticated: isAuthenticated,
    };
  }, [user, isAuthenticated]);

  if (!core) return <>{children}</>;

  const { ThemeProvider, LanguageProvider, AuthProvider, Toaster } = core;

  return (
    // allowFOUC: render immediately instead of waiting for the tenant theme request.
    <ThemeProvider allowFOUC>
      <LanguageProvider app="octosuite">
        {/* key: re-run fetchUser after login / logout */}
        <AuthProvider key={user?.email ?? 'signed-out'} fetchUser={fetchUser}>
          {children}
          <Toaster />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default WcProviders;
