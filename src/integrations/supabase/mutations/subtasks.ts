import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface UpdateSubtask {
  id: string;
  completed: boolean;
}

const updateSubtaskCompletion = async (subtask: UpdateSubtask) => {
  const { data, error } = await supabase
    .from('subtasks')
    .update({ completed: subtask.completed, updated_at: new Date().toISOString() })
    .eq('id', subtask.id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useUpdateSubtaskCompletion = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSubtaskCompletion,
    onSuccess: (data) => {
      // Invalidate both projects and tasks queries to reflect progress changes
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      
      const action = data.completed ? "concluída" : "reaberta";
      toast.success(`Subtarefa ${action} com sucesso!`);
    },
    onError: (error) => {
      toast.error("Erro ao atualizar subtarefa", { description: error.message });
    },
  });
};