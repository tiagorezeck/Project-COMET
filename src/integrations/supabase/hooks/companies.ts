import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Company } from "@/types/project";

const fetchCompanies = async (): Promise<Company[]> => {
  const { data, error } = await supabase
    .from('companies')
    .select('id, name, contact_email');

  if (error) throw new Error(error.message);

  return data.map(c => ({
    id: c.id,
    name: c.name,
    contactEmail: c.contact_email || undefined,
  }));
};

export const useCompanies = () => {
  return useQuery<Company[]>({
    queryKey: ['companies'],
    queryFn: fetchCompanies,
  });
};