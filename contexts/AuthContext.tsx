
import React, { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string) => void;
  logout: () => void;
  user: { name: string; email: string } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return (() => { try { return localStorage.getItem('octosuite_auth'); } catch (e) { return null; } })() === 'true';
  });
  
  const [user, setUser] = useState<{ name: string; email: string } | null>(() => {
    const saved = (() => { try { return localStorage.getItem('octosuite_user'); } catch (e) { return null; } })();
    return saved ? JSON.parse(saved) : null;
  });

  const login = (email: string) => {
    setIsAuthenticated(true);
    const userData = { name: 'Daniel Kohler', email };
    setUser(userData);
    (() => { try { localStorage.setItem('octosuite_auth', 'true'); } catch (e) {} })();
    (() => { try { localStorage.setItem('octosuite_user', JSON.stringify(userData)); } catch (e) {} })();
  };

  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    (() => { try { localStorage.removeItem('octosuite_auth'); } catch (e) {} })();
    (() => { try { localStorage.removeItem('octosuite_user'); } catch (e) {} })();
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
