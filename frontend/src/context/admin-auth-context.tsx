'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { PrincipalInfo, StaffRole, TokenResponse } from '@/lib/api/types';

interface AdminAuthContextType {
  user: PrincipalInfo | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  logout: () => void;
  isCoordinator: boolean;
  isHospitality: boolean;
  isOwner: boolean;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<PrincipalInfo | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const storedToken = localStorage.getItem('sv_staff_token');
      const storedUser = localStorage.getItem('sv_staff_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } else {
        // Auto-seed default coordinator session for rapid dev preview
        const defaultUser: PrincipalInfo = {
          kind: 'staff' as any,
          id: 'staff-01',
          label: 'Karan Sharma',
          organization_id: 'org-001',
          scopes: ['super_admin', 'coordinator', 'hospitality'],
          role: StaffRole.COORDINATOR,
        };
        setUser(defaultUser);
        setToken('dev-staff-token-001');
        localStorage.setItem('sv_staff_token', 'dev-staff-token-001');
        localStorage.setItem('sv_staff_user', JSON.stringify(defaultUser));
      }
    } catch (e) {
      console.warn('Auth local storage parse error', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const res: TokenResponse = await api.staffLogin(email, pass);
      setToken(res.access_token);
      setUser(res.principal);
      localStorage.setItem('sv_staff_token', res.access_token);
      localStorage.setItem('sv_staff_user', JSON.stringify(res.principal));
      router.push('/admin/guests');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('sv_staff_token');
    localStorage.removeItem('sv_staff_user');
    router.push('/admin/login');
  };

  const scopes = user?.scopes || [];
  const isCoordinator = scopes.includes('coordinator') || scopes.includes('super_admin');
  const isHospitality = scopes.includes('hospitality') || isCoordinator;
  const isOwner = scopes.includes('super_admin');

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        logout,
        isCoordinator,
        isHospitality,
        isOwner,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}
