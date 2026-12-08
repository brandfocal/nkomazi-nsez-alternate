import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AdminUser, AdminRole } from '../types';
import { INITIAL_USERS } from '../mockData';
import { apiClient, getAuthToken, setAuthToken, clearAuthToken } from '../services/apiClient';

interface LoginResult {
  success: boolean;
  requiresTwoFactor?: boolean;
  tempToken?: string;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  backendConnected: boolean;
  checkBackendHealth: () => Promise<boolean>;
  login: (email: string, password: string, preferredRole?: AdminRole) => Promise<LoginResult>;
  verifyTwoFactor: (tempToken: string, code: string) => Promise<boolean>;
  updateTwoFactorStatus: (enabled: boolean) => void;
  updateProfile: (updates: { name: string; email: string; department: string; password?: string }) => Promise<void>;
  logout: () => void;
  switchRole: (newRole: AdminRole) => void;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const [user, setUser] = useState<AdminUser | null>(() => {
    try {
      const token = getAuthToken();
      if (!token) return null;
      const stored = localStorage.getItem('nkomazi_admin_session');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object' && parsed.id && parsed.name && parsed.role) {
          return parsed;
        }
      }
      return INITIAL_USERS[0]; // defaults logged in as Super Admin for demo ease
      return null;
    } catch {
      return INITIAL_USERS[0];
      return null;
    }
  });

  const checkBackendHealth = useCallback(async (): Promise<boolean> => {
    try {
      const health = await apiClient.checkHealth();
      setBackendConnected(health.online);
      return health.online;
    } catch {
      setBackendConnected(false);
      return false;
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
    // Poll connection status every 30 seconds
    const interval = setInterval(checkBackendHealth, 30000);
    return () => clearInterval(interval);
  }, [checkBackendHealth]);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('nkomazi_admin_session', JSON.stringify(user));
      } else {
        localStorage.removeItem('nkomazi_admin_session');
      }
    } catch {
      // ignore
    }
  }, [user]);

  const login = async (email: string, password: string, preferredRole?: AdminRole): Promise<LoginResult> => {
    // 1. Attempt authentication against the bespoke Express API first
    try {
      const result = await apiClient.login(email, password, preferredRole);
      if (result?.requiresTwoFactor && result?.tempToken) {
        setBackendConnected(true);
        return {
          success: false,
          requiresTwoFactor: true,
          tempToken: result.tempToken
        };
      }
      if (result && result.user) {
        const liveUser: AdminUser = {
          id: result.user.id || `user-${Date.now()}`,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role as AdminRole,
          department: result.user.department || 'Executive Governance',
          twoFactorEnabled: Boolean(result.user.twoFactorEnabled),
          lastLogin: 'Just now (API)'
        };
        setUser(liveUser);
        setBackendConnected(true);
        if (result.token) {
          setAuthToken(result.token);
        }
        return { success: true };
      }
      throw new Error('Unexpected response from authentication server.');
    } catch (err: any) {
      // If the backend responded with an auth/validation rejection (400/401/403), surface the error instead of falling back
      if (err?.status === 400 || err?.status === 401 || err?.status === 403) {
        setBackendConnected(true);
        throw err;
      }
      setBackendConnected(false);
      throw new Error(err?.message || 'Unable to connect to the backend authentication server.');
    }
  };

  const verifyTwoFactor = async (tempToken: string, code: string): Promise<boolean> => {
    const result = await apiClient.verifyTwoFactorLogin(tempToken, code);
    if (result && result.user) {
      const liveUser: AdminUser = {
        id: result.user.id || `user-${Date.now()}`,
        name: result.user.name,
        email: result.user.email,
        role: result.user.role as AdminRole,
        department: result.user.department || 'Executive Governance',
        twoFactorEnabled: Boolean(result.user.twoFactorEnabled),
        lastLogin: 'Just now (2FA Verified)'
      };
      setUser(liveUser);
      setBackendConnected(true);
      if (result.token) {
        setAuthToken(result.token);
      }
      return true;
    }
    return false;
  };

  const updateTwoFactorStatus = (enabled: boolean) => {
    setUser((prev) => (prev ? { ...prev, twoFactorEnabled: enabled } : prev));
  };

  const updateProfile = async (updates: { name: string; email: string; department: string; password?: string }) => {
    const result = await apiClient.updateProfile(updates);
    if (result?.user) {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: result.user.name,
              email: result.user.email,
              department: result.user.department,
            }
          : prev
      );
    }
  };

    const logout = () => {
      clearAuthToken();
      setUser(null);
    };

    const switchRole = (newRole: AdminRole) => {
      if (!user) return;
      const target = INITIAL_USERS.find(u => u.role === newRole) || {
        ...user,
        role: newRole,
        name: newRole === 'SUPER_ADMIN' ? 'Dr. Sipho Ndlovu' : 'Thandi Modise',
        email: newRole === 'SUPER_ADMIN' ? 'sipho.ndlovu@nkomazisez.gov.za' : 'thandi.m@nkomazisez.gov.za'
      };
      setUser(target);
    };

    return (
      <AdminAuthContext.Provider
        value={{
          user,
          isAuthenticated: !!user,
          isSuperAdmin: user?.role === 'SUPER_ADMIN',
          backendConnected,
          checkBackendHealth,
          login,
          verifyTwoFactor,
          updateTwoFactorStatus,
          updateProfile,
          logout,
          switchRole
        }}
      >
        {children}
      </AdminAuthContext.Provider>
    );
  };

  export function useAdminAuth() {
    const context = useContext(AdminAuthContext);
    if (!context) {
      throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
  }
