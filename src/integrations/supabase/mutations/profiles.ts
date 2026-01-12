import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { AppRole } from "@/contexts/AuthContext";

interface NewUser {
  name: string;
  email: string;
  role: AppRole;
}

const createNewUser = async (user: NewUser) => {
  // Admins create users with a temporary password and the specified role.
  // The user will be prompted to reset their password upon first login.
  const temporaryPassword = Math.random().toString(36).slice(-8); 

  // Use the service role client to bypass RLS and create the user directly
  // NOTE: We are using the client defined in src/integrations/supabase/client.ts, 
  // which uses the anon key. We must rely on the RLS policy allowing admins to insert into auth.users, 
  // or use the admin API (which is not available here). 
  // Since we cannot use the service role key directly in the frontend, we rely on the Admin's RLS permissions 
  // or the `admin.createUser` function if it were available via an Edge Function.
  
  // For simplicity and adherence to the current client setup (anon key), we use the standard signUp method, 
  // which relies on the database trigger to set the role.
  
  const { data, error } = await supabase.auth.signUp({
    email: user.email,
    password: temporaryPassword,
    options: {
      data: {
        full_name: user.name,
        role: user.role,
      },
    },
  });

  if (error) {
    // Check if the error is due to email already existing
    if (error.message.includes('already exists')) {
      throw new Error(`O email ${user.email} já está em uso.`);
    }
    throw new Error(error.message);
  }
  
  // If successful, the user is created and the profile trigger runs.
  // We should also send a notification about the temporary password (in a real app).
  
  return { 
    user: data.user, 
    temporaryPassword 
  };
};

export const useCreateNewUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createNewUser,
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] });
      
      // Inform the admin about the temporary password
      toast.success(`Usuário ${variables.role} criado: ${variables.name}`, {
        description: `A conta foi criada com sucesso. A senha temporária é: ${result.temporaryPassword}. O usuário deve verificar o email para confirmar a conta.`,
        duration: 10000,
      });
    },
    onError: (error) => {
      toast.error("Erro ao criar usuário", { description: error.message });
    },
  });
};