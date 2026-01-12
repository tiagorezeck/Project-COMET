import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { User, UserRole, ProductivityMetrics } from "@/types/project";

// Type definition for fetched profile data (simplified for hooks)
export type Profile = Pick<User, 'id' | 'name' | 'role' | 'email' | 'position' | 'dateOfBirth' | 'whatsapp' | 'companyId'> & { avatar?: string };

const fetchProfiles = async (): Promise<Profile[]> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, email, position, date_of_birth, whatsapp, avatar_url, company_id')
    .order('full_name', { ascending: true });

  if (error) throw new Error(error.message);

  // Note: We generate a mock avatar URL based on the name for display purposes
  return data.map(p => ({
    id: p.id,
    name: p.full_name || 'Usuário Desconhecido',
    role: p.role as UserRole,
    email: p.email || '', 
    position: p.position || (p.role === 'admin' ? 'Administrador' : p.role === 'consultant' ? 'Consultor' : 'Cliente'),
    dateOfBirth: p.date_of_birth || undefined,
    whatsapp: p.whatsapp || undefined,
    avatar: p.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${p.full_name}`,
    companyId: p.company_id || undefined,
  }));
};

export const useProfiles = () => {
  return useQuery<Profile[]>({
    queryKey: ['profiles'],
    queryFn: fetchProfiles,
  });
};

// Hook to fetch productivity metrics (used in Ranking/Dashboard)
export const useProductivityMetrics = () => {
  return useQuery<ProductivityMetrics[]>({
    queryKey: ['productivityMetrics'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('productivity_metrics')
        .select('*')
        .order('weighted_score', { ascending: false });

      if (error) throw new Error(error.message);
      
      // Map snake_case fields to camelCase
      return data.map(m => ({
        userId: m.user_id,
        tasksCompleted: m.tasks_completed,
        tasksOnTime: m.tasks_on_time,
        tasksDelayed: m.tasks_delayed,
        timeSaved: m.time_saved_percentage,
        weightedScore: m.weighted_score,
      })) as ProductivityMetrics[];
    },
  });
};