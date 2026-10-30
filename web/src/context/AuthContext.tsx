import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../api/client.js';
import { API_ROUTES } from '@caselink/shared';
import type { User, LoginRequest, AuthPayload } from '@caselink/shared';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<User>;
  logout: () => Promise<void>;
  switchUser: (email: string) => Promise<User>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const DEMO_CREDENTIALS = [
  {
    email: 'director.approval@aicte.gov.in',
    role: 'DIRECTOR',
    bureau: 'APPROVAL',
    label: 'Dr. Ramesh Sharma (Director, Approval Bureau HQ)'
  },
  {
    email: 'officer.grievance@aicte.gov.in',
    role: 'OFFICER',
    bureau: 'GRIEVANCE',
    label: 'Dr. Sunita Kulkarni (Senior Grievance Officer)'
  },
  {
    email: 'ro.western@aicte.gov.in',
    role: 'REGIONAL_OFFICER',
    bureau: 'REGIONAL_WEST',
    label: 'Er. Vijay Deshmukh (Regional Officer, Western)'
  },
  {
    email: 'vigilance@aicte.gov.in',
    role: 'AUDITOR',
    bureau: 'VIGILANCE',
    label: 'Smt. Ananya Sen (Vigilance Auditor)'
  }
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check current session on load
    apiClient<User>(API_ROUTES.AUTH.ME)
      .then((res) => {
        setUser(res.data);
      })
      .catch(() => {
        // Fallback to default demo user for frictionless local demo experience
        login({ email: 'director.approval@aicte.gov.in', password: 'CaseLink2026!' }).catch(() => {});
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const login = async (credentials: LoginRequest): Promise<User> => {
    const res = await apiClient<AuthPayload>(API_ROUTES.AUTH.LOGIN, {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    setUser(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await apiClient(API_ROUTES.AUTH.LOGOUT, { method: 'POST' });
    } finally {
      setUser(null);
    }
  };

  const switchUser = async (email: string): Promise<User> => {
    return login({ email, password: 'CaseLink2026!' });
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
