import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserRole } from "@/types/project";

interface UserProfile {
  id: string;
  role: UserRole | 'unknown';
  fullName: string;
  email: string;
}

const fetchUserProfile = async (userId: string): Promise<UserProfile> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, email')
    .eq('id', userId)
    .single();

  if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
    // Log other errors but don't crash the app
    console.error("Error fetching user profile:", error);
    // Fallback profile if a real error occurs
    return {
      id: userId,
      role: 'unknown',
      fullName: 'Erro de Perfil',
      email: 'erro@perfil.com',
    };
  }
  
  if (!data) {
    // If no rows found (PGRST116), return a minimal profile
    return {
      id: userId,
      role: 'unknown',
      fullName: 'Perfil Pendente',
      email: 'email@pendente.com',
    };
  }

  return {
    id: data.id,
    role: data.role as UserRole,
    fullName: data.full_name || 'Usuário',
    email: data.email || '',
  };
};

export const useUserRole = (userId: string | undefined) => {
  return useQuery<UserProfile>({
    queryKey: ['userProfile', userId],
    queryFn: () => fetchUserProfile(userId!),
    enabled: !!userId, // Only run if userId is available
    // Keep data fresh for 5 minutes
    staleTime: 1000 * 60 * 5, 
  });
};