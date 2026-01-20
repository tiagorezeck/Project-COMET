import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
// import { supabase } from '@/integrations/supabase/client'; // Temporarily disabled
import { UserRole } from '@/types/project';
// import { useUserRole } from '@/integrations/supabase/hooks/use-user-role'; // Temporarily disabled

// Define the roles used in the application
export type AppRole = UserRole;

interface AuthUser {
  id: string;
  name: string;
  role: AppRole;
  email: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string, role: AppRole, companyId?: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<{ name: string }>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- MOCK USER FOR DEVELOPMENT ---
// Using a valid UUID for database consistency
const MOCK_ADMIN_USER: AuthUser = {
  id: '00000000-0000-0000-0000-000000000001',
  name: 'Admin Dev',
  role: 'admin',
  email: 'admin@comet.dev',
};
// ---------------------------------

export const AuthProvider = ({ children }: { ReactNode }) => {
  const navigate = useNavigate();
  
  // Always return authenticated and mock user
  const isAuthenticated = true;
  const user = MOCK_ADMIN_USER;
  const loading = false;

  // Mock functions
  const signIn = async (email: string, password: string) => {
    toast.info("Login desativado (Modo Dev)");
    return { error: null };
  };

  const signUp = async (email: string, password: string, name: string, role: AppRole, companyId?: string) => {
    toast.info("Cadastro desativado (Modo Dev)");
    return { error: null };
  };

  const signOut = async () => {
    toast.info("Logout desativado (Modo Dev)");
    // navigate('/login', { replace: true }); // Keep navigation logic for future re-enablement
  };

  const updateProfile = async (updates: Partial<{ name: string }>) => {
    toast.info("Atualização de perfil desativada (Modo Dev)");
    return { error: null };
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      user,
      loading, 
      signIn, 
      signUp, 
      signOut,
      updateProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};