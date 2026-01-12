import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface NewCompany {
  name: string;
  contactEmail?: string;
}

const createCompany = async (company: NewCompany) => {
  const { data, error } = await supabase
    .from('companies')
    .insert({
      name: company.name,
      contact_email: company.contactEmail,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useCreateCompany = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCompany,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      toast.success("Empresa cadastrada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao cadastrar empresa", { description: error.message });
    },
  });
};