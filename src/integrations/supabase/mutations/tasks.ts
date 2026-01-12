import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { TaskStatus, Criticality } from "@/types/project";

// --- Task Mutations ---

interface NewTask {
  areaId: string;
  title: string;
  description?: string;
  leaderId: string;
  criticality: Criticality;
  startDate: string;
  endDate: string;
  
  // 5W2H Fields
  what?: string;
  why?: string;
  where?: string;
  when?: string;
  who?: string;
  how?: string;
  howMuch?: string;
}

const createTask = async (task: NewTask) => {
  // Find the next order index for the task within the area
  const { data: existingTasks, error: fetchError } = await supabase
    .from('tasks')
    .select('order_index')
    .eq('area_id', task.areaId)
    .order('order_index', { ascending: false })
    .limit(1);

  if (fetchError) throw new Error(fetchError.message);

  const nextOrderIndex = (existingTasks?.[0]?.order_index || 0) + 1;

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      area_id: task.areaId,
      title: task.title,
      description: task.description,
      leader_id: task.leaderId,
      criticality: task.criticality,
      start_date: task.startDate,
      end_date: task.endDate,
      what: task.what,
      why: task.why,
      where_field: task.where, // Use where_field for DB column
      when_field: task.when,   // Use when_field for DB column
      who: task.who,
      how: task.how,
      how_much: task.howMuch,
      status: 'pending' as TaskStatus,
      progress: 0,
      kanban_column: 'todo',
      order_index: nextOrderIndex,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
};

export const useCreateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Tarefa criada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao criar tarefa", { description: error.message });
    },
  });
};