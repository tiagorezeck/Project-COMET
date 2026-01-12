import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { UserRole } from '@/types/project';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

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
  signUp: (email: string, password: string, name: string, role: AppRole) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<{ name: string }>) => Promise<{ error: string | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { ReactNode }) => {
  const navigate = useNavigate();
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  // Check active session on app start
  useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        // Get user profile
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('id, full_name, role') // FIX: Selecting full_name
          .eq('id', session.user.id)
          .single();

        if (profile && !error) {
          setState({
            isAuthenticated: true,
            user: {
              id: profile.id,
              name: profile.full_name, // FIX: Using full_name
              role: profile.role as AppRole,
              email: session.user.email || '',
            },
            loading: false,
          });
        } else {
          setState({
            isAuthenticated: false,
            user: null,
            loading: false,
          });
        }
      } else {
        setState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      }
    };

    checkSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        // Get user profile
        supabase
          .from('profiles')
          .select('id, full_name, role') // FIX: Selecting full_name
          .eq('id', session.user.id)
          .single()
          .then(({ data: profile, error }) => {
            if (profile && !error) {
              setState({
                isAuthenticated: true,
                user: {
                  id: profile.id,
                  name: profile.full_name, // FIX: Using full_name
                  role: profile.role as AppRole,
                  email: session.user.email || '',
                },
                loading: false,
              });
            } else {
              setState({
                isAuthenticated: false,
                user: null,
                loading: false,
              });
            }
          });
      } else {
        setState({
          isAuthenticated: false,
          user: null,
          loading: false,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Handle navigation after auth state changes
  useEffect(() => {
    if (!state.loading) {
      if (state.isAuthenticated && state.user) {
        // Navigate to dashboard after successful login/session check
        if (location.pathname === '/login') {
          navigate('/', { replace: true });
        }
        toast.success(`Bem-vindo(a), ${state.user.name}!`);
      } else if (!state.isAuthenticated && location.pathname !== '/login') {
        // Redirect to login if not authenticated and not already on login page
        navigate('/login', { replace: true });
      }
    }
  }, [state.isAuthenticated, state.loading, state.user, navigate]);

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Get user profile
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, role') // FIX: Selecting full_name
        .eq('id', data.user.id)
        .single();

      if (profileError) throw profileError;

      setState({
        isAuthenticated: true,
        user: {
          id: profile.id,
          name: profile.full_name, // FIX: Using full_name
          role: profile.role as AppRole,
          email: data.user.email || '',
        },
        loading: false,
      });

      return { error: null };
    } catch (error: any) {
      console.error('Sign in error:', error);
      // Supabase returns 'Invalid login credentials' for failed sign-in attempts.
      toast.error("Credenciais inválidas. Verifique seu email e senha.");
      return { error: error.message || 'Erro ao fazer login' };
    }
  };

  const signUp = async (email: string, password: string, name: string, role: AppRole) => {
    try {
      // Pass the desired role and full name to the user metadata
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name, // Use full_name for the trigger to pick up
            role: role, // Pass role to metadata
          },
        },
      });

      if (error) throw error;

      // The profile creation is now handled by the database trigger (handle_new_user)
      // We rely on the trigger to insert the profile into the 'profiles' table.
      
      toast.success(`Conta criada com sucesso para ${name}! Verifique seu email para confirmar sua conta.`);

      return { error: null };
    } catch (error: any) {
      console.error('Sign up error:', error);
      toast.error(error.message || "Erro ao criar conta. O email pode já estar em uso ou a senha é muito fraca.");
      return { error: error.message || 'Erro ao criar conta' };
    }
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
      setState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
      toast.info("Sessão encerrada.");
      navigate('/login', { replace: true });
    } catch (error: any) {
      console.error('Sign out error:', error);
      toast.error("Erro ao encerrar sessão.");
    }
  };

  const updateProfile = async (updates: Partial<{ name: string }>) => {
    try {
      if (!state.user) throw new Error('No user logged in');

      // Map local 'name' back to DB 'full_name' if present
      const dbUpdates: Partial<{ full_name: string }> = {};
      if (updates.name !== undefined) {
        dbUpdates.full_name = updates.name;
      }

      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', state.user.id);

      if (error) throw error;

      // Update local state
      setState(prev => ({
        ...prev,
        user: prev.user ? { ...prev.user, ...updates } : null,
      }));

      toast.success("Perfil atualizado com sucesso!");
      return { error: null };
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Erro ao atualizar perfil');
      return { error: error.message || 'Erro ao atualizar perfil' };
    }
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