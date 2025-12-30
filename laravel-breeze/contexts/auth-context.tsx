'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { authService, User, RegisterData, LoginData } from '@/lib/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  register: (data: RegisterData) => Promise<void>;
  login: (data: LoginData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  sendEmailVerification: () => Promise<void>;
  socialiteRedirect: (provider: string) => void;
  socialiteCallback: (provider: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check if user is authenticated on mount
  useEffect(() => {
    async function loadUser() {
      try {
        const userData = await authService.getUser();
        setUser(userData);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const register = async (data: RegisterData) => {
    await authService.register(data);
    const userData = await authService.getUser();
    setUser(userData);
    router.push('/dashboard');
  };

  const login = async (data: LoginData) => {
    await authService.login(data);
    const userData = await authService.getUser();
    setUser(userData);
    router.push('/dashboard');
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const userData = await authService.getUser();
      setUser(userData);
    } catch (error) {
      setUser(null);
    }
  };

  const sendEmailVerification = async () => {
    await authService.sendEmailVerification();
  };

  // Redirect to OAuth provider (e.g., 'google', 'apple', 'github')
  const socialiteRedirect = (provider: string) => {
    const redirectUrl = authService.getSocialiteRedirectUrl(provider);
    // Store the current URL to redirect back after OAuth
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('socialite_redirect', window.location.pathname);
    }
    window.location.href = redirectUrl;
  };

  // Handle OAuth callback - refresh user and redirect
  const socialiteCallback = async (provider: string) => {
    try {
      // After OAuth callback, Laravel should have set the session
      // Refresh the user data
      const userData = await authService.getUser();
      setUser(userData);
      
      // Get the redirect URL from sessionStorage or default to dashboard
      const redirectPath = typeof window !== 'undefined' 
        ? sessionStorage.getItem('socialite_redirect') || '/dashboard'
        : '/dashboard';
      
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('socialite_redirect');
      }
      
      router.push(redirectPath);
    } catch (error) {
      // If authentication failed, redirect to login
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      loading, 
      register, 
      login, 
      logout, 
      refreshUser, 
      sendEmailVerification,
      socialiteRedirect,
      socialiteCallback,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}