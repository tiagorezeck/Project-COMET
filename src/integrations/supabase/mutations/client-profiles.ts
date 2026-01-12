import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRole } from "@/types/project";

interface NewClientProfile {
  name: string;
  email: string;
  dateOfBirth?: string;
  position: string;
  whatsapp?: string;
  role: UserRole;
  companyId?: string; // New field
}

const createClientProfile = async (profile: NewClientProfile) => {
  // This mutation is used for manual profile creation by Admins (not Auth signup)
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      full_name: profile.name,
      email: profile.email,
      date_of_birth: profile.dateOfBirth,
      position: profile.position,
      whatsapp: profile.whatsapp,
      role: profile.role,
      company_id: profile.companyId, // Include company_id
      // avatar_url is optional and can be added later
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }
  
  return data;
};

export const useCreateClientProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createClientProfile,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      toast.success(`Perfil de ${variables.role} criado: ${variables.name}`);
    },
    onError: (error) => {
      toast.error("Erro ao criar perfil", { description: error.message });
    },
  });
};