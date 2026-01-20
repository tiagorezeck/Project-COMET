import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { UserRole } from '@/types/project';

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

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  useEffect(() => {
    const handleSession = (session: any) => {
      const isAuthenticated = !!session;
      const userProfile = session?.user ? {
        id: session.user.id,
        // Use full_name from metadata if available, otherwise fallback to email
        name: session.user.user_metadata.full_name || session.user.email,
        // Role is set by the database trigger, but we can use metadata as a fallback/initial value
        role: (session.user.user_metadata.role || 'client') as AppRole, 
        email: session.user.email || '',
      } : null;

      setState({
        isAuthenticated,
        user: userProfile,
        loading: false,
      });

      // Handle redirects
      if (isAuthenticated && location.pathname === '/login') {
        navigate('/', { replace: true });
      } else if (!isAuthenticated && location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    };

    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      handleSession(session);
    });

    // Realtime session changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        handleSession(session);
      } else if (event === 'SIGNED_OUT') {
        setState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
        navigate('/login', { replace: true });
      }
    });

    // Cleanup subscription
    return () => subscription.unsubscribe();
  }, [navigate, location.pathname]);

  // Authentication functions (using Supabase client)
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error("Erro de Login", { description: error.message });
      return { error: error.message };
    }
    return { error: null };
  };

  const signUp = async (email: string, password: string, name: string, role: AppRole, companyId?: string) => {
    // Note: The actual profile creation and role assignment happens via a database trigger (handle_new_user)
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          role: role, 
          company_id: companyId, 
        },
      },
    });

    if (error) {
      toast.error("Erro de Cadastro", { description: error.message });
      return { error: error.message };
    }
    toast.success("Cadastro realizado!", { description: "Verifique seu email para confirmar sua conta." });
    return { error: null };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Erro ao sair", { description: error.message });
    } else {
      toast.info("Sessão encerrada.");
    }
  };

  const updateProfile = async (updates: Partial<{ name: string }>) => {
    // Placeholder for future implementation
    return { error: "Not implemented" };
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