import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TaskStatus, Criticality } from "@/types/project";

// --- Project Mutations ---

interface NewProject {
  name: string;
  description: string;
  companyId: string; // Changed from clientId
  startDate: string;
  endDate: string;
}

interface UpdateProject extends Partial<NewProject> {
  id: string;
}

const createProject = async (project: NewProject) => {
  const { data, error } = await supabase
    .from('projects')
    .insert({
      name: project.name,
      description: project.description,
      company_id: project.companyId, // Changed column name
      start_date: project.startDate,
      end_date: project.endDate,
      status: 'pending',
      progress: 0,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useCreateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Projeto criado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar projeto", { description: error.message });
    },
  });
};

const updateProject = async (project: UpdateProject) => {
  const updates: Record<string, any> = {
    name: project.name,
    description: project.description,
    company_id: project.companyId,
    start_date: project.startDate,
    end_date: project.endDate,
    updated_at: new Date().toISOString(),
  };
  
  // Remove undefined values
  Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

  const { error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', project.id);

  if (error) throw new Error(error.message);
  return { success: true };
};

export const useUpdateProject = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Projeto atualizado com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar projeto", { description: error.message });
    },
  });
};

// --- Area Mutations ---

interface NewArea {
  projectId: string;
  name: string;
  description: string;
}

interface UpdateArea {
  id: string;
  name: string;
  description: string;
}

const createArea = async (area: NewArea) => {
  // Find the next order index for the area within the project
  const { data: existingAreas, error: fetchError } = await supabase
    .from('areas')
    .select('order_index')
    .eq('project_id', area.projectId)
    .order('order_index', { ascending: false })
    .limit(1);

  if (fetchError) throw new Error(fetchError.message);

  const nextOrderIndex = (existingAreas?.[0]?.order_index || 0) + 1;

  const { data, error } = await supabase
    .from('areas')
    .insert({
      project_id: area.projectId,
      name: area.name,
      description: area.description,
      order_index: nextOrderIndex,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useCreateArea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createArea,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Área criada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar área", { description: error.message });
    },
  });
};

const updateArea = async (area: UpdateArea) => {
  const { error } = await supabase
    .from('areas')
    .update({
      name: area.name,
      description: area.description,
      updated_at: new Date().toISOString(),
    })
    .eq('id', area.id);

  if (error) throw new Error(error.message);
  return { success: true };
};

export const useUpdateArea = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateArea,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast.success("Área atualizada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar área", { description: error.message });
    },
  });
};