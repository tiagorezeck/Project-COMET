import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { UserRole } from "@/types/project";

interface UserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  email: string;
}

const fetchUserProfile = async (userId: string): Promise<UserProfile> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, email')
    .eq('id', userId)
    .single();

  if (error) throw new Error(error.message);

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
  });
};