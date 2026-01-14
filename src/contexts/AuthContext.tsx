import React, { createContext, useContext, useState, ReactNode } from 'react';
import { UserRole } from '@/types/project';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

// Define the roles used in the application
export type AppRole = UserRole;

interface AuthState {
  isAuthenticated: boolean;
  user: {
    id: string;
    name: string;
    role: AppRole;
    email: string;
  } | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string, role: AppRole, companyId?: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<{ name: string }>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock user based on src/data/mockData.ts structure
const MOCK_USER = {
  id: 'u1',
  name: 'Tiago Silva',
  role: 'admin' as AppRole,
  email: 'tiago@comet.com',
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  
  const [state, setState] = useState<AuthState>({
    isAuthenticated: true, // Default to authenticated for development
    user: MOCK_USER,
    loading: false,
  });

  // Placeholder functions (Auth logic removed)
  const signIn = async (email: string, password: string) => {
    toast.info("Login logic is currently disabled. Please implement new authentication.");
    return { error: "Login logic is currently disabled." };
  };

  const signUp = async (email: string, password: string, name: string, role: AppRole, companyId?: string) => {
    toast.info("Signup logic is currently disabled. Please implement new authentication.");
    return { error: "Signup logic is currently disabled." };
  };

  const signOut = async () => {
    setState({
      isAuthenticated: false,
      user: null,
      loading: false,
    });
    toast.info("Sessão encerrada (Placeholder).");
    // Redirect to root since there is no login page yet
    navigate('/', { replace: true }); 
  };

  const updateProfile = async (updates: Partial<{ name: string }>) => {
    toast.info("Profile update logic is currently disabled.");
    return { error: "Profile update logic is currently disabled." };
  };

  return (
    <AuthContext.Provider value={{ 
      ...state, 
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