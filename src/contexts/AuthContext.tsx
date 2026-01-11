import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { UserRole } from '@/types/project';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

// Define the roles used in the application
export type AppRole = UserRole;

interface AuthState {
  isAuthenticated: boolean;
  user: { id: string; name: string; role: AppRole } | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string, role: AppRole) => Promise<{ error: string | null }>;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER_DATA = {
  id: 'mock-u1',
  name: 'Carlos Admin',
  role: 'admin' as AppRole,
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // Simulate loading/checking session
  useEffect(() => {
    const storedAuth = localStorage.getItem('comet_auth');
    if (storedAuth) {
      setState({
        isAuthenticated: true,
        user: JSON.parse(storedAuth),
        loading: false,
      });
    } else {
      setState(prev => ({ ...prev, loading: false }));
    }
  }, []);

  useEffect(() => {
    if (state.isAuthenticated && state.user) {
      localStorage.setItem('comet_auth', JSON.stringify(state.user));
      // Navigate to dashboard after successful login/session check
      if (location.pathname === '/login') {
        navigate('/', { replace: true });
      }
      toast.success(`Bem-vindo(a), ${state.user.name}!`);
    } else if (!state.loading && !state.isAuthenticated && location.pathname !== '/login') {
      // Redirect to login if not authenticated and not already on login page
      navigate('/login', { replace: true });
    }
  }, [state.isAuthenticated, state.loading, state.user, navigate]);

  const signIn = async (email: string, password: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
    
    if (email === 'admin@comet.com' && password === 'password') {
      const user = { ...MOCK_USER_DATA, name: 'Carlos Admin', role: 'admin' as AppRole };
      setState({ isAuthenticated: true, user, loading: false });
      return { error: null };
    }
    
    toast.error("Credenciais inválidas.");
    return { error: 'Credenciais inválidas' };
  };

  const signUp = async (email: string, password: string, name: string, role: AppRole) => {
    await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
    
    // Simple mock check to prevent duplicate signup (optional)
    if (email === 'admin@comet.com') {
      toast.error("Usuário já existe.");
      return { error: 'Usuário já existe' };
    }
    
    const newUser = { id: `mock-u-${Date.now()}`, name, role };
    // In a real app, this would register the user
    
    toast.success(`Conta criada com sucesso para ${name}!`);
    return { error: null };
  };

  const signOut = () => {
    localStorage.removeItem('comet_auth');
    setState({ isAuthenticated: false, user: null, loading: false });
    toast.info("Sessão encerrada.");
    navigate('/login', { replace: true });
  };

  return (
    <AuthContext.Provider value={{ ...state, signIn, signUp, signOut }}>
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