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
    .select('id') // MODIFIED: Select only ID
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
      
      // We don't have the full data object anymore, so we rely on the input variable or refetch
      // We rely on the refetch to show the correct status.
      toast.success(`Subtarefa atualizada com sucesso!`);
    },
    onError: (error) => {
      toast.error("Erro ao atualizar subtarefa", { description: error.message });
    },
  });
};

// --- Create Subtask Mutation ---

interface NewSubtask {
  taskId: string;
  title: string;
}

const createSubtask = async (subtask: NewSubtask) => {
  // Find the next order index for the subtask within the task
  const { data: existingSubtasks, error: fetchError } = await supabase
    .from('subtasks')
    .select('order_index')
    .eq('task_id', subtask.taskId)
    .order('order_index', { ascending: false })
    .limit(1);

  if (fetchError) throw new Error(fetchError.message);

  const nextOrderIndex = (existingSubtasks?.[0]?.order_index || 0) + 1;

  const { data, error } = await supabase
    .from('subtasks')
    .insert({
      task_id: subtask.taskId,
      title: subtask.title,
      completed: false,
      order_index: nextOrderIndex,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useCreateSubtask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Subtarefa adicionada!");
    },
    onError: (error) => {
      toast.error("Erro ao adicionar subtarefa", { description: error.message });
    },
  });
};

// --- Delete Subtask Mutation ---

const deleteSubtask = async (subtaskId: string) => {
  const { error } = await supabase
    .from('subtasks')
    .delete()
    .eq('id', subtaskId);

  if (error) throw new Error(error.message);
  return subtaskId;
};

export const useDeleteSubtask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Subtarefa excluída.");
    },
    onError: (error) => {
      toast.error("Erro ao excluir subtarefa", { description: error.message });
    },
  });
};