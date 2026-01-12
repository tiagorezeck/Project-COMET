import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Area } from "@/types/project";
import { mapDbAreaToArea } from "@/lib/db-mappers";

const fetchAllAreas = async (): Promise<Area[]> => {
  const { data, error } = await supabase
    .from('areas')
    .select('*')
    .order('order_index', { ascending: true });

  if (error) throw new Error(error.message);

  return data.map(mapDbAreaToArea);
};

export const useAllAreas = () => {
  return useQuery<Area[]>({
    queryKey: ['allAreas'],
    queryFn: fetchAllAreas,
  });
};