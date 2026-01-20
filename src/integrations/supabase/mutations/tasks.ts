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

interface UpdateTask extends Partial<NewTask> {
  id: string;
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

const updateTask = async (task: UpdateTask) => {
  const updates: Record<string, any> = {
    title: task.title,
    description: task.description,
    leader_id: task.leaderId,
    criticality: task.criticality,
    start_date: task.startDate,
    end_date: task.endDate,
    area_id: task.areaId,
    what: task.what,
    why: task.why,
    where_field: task.where, // Use where_field for DB column
    when_field: task.when,   // Use when_field for DB column
    who: task.who,
    how: task.how,
    how_much: task.howMuch,
    updated_at: new Date().toISOString(),
  };

  // Remove undefined values
  Object.keys(updates).forEach(key => updates[key] === undefined && delete updates[key]);

  const { error } = await supabase // MODIFIED: Removed .select().single()
    .from('tasks')
    .update(updates)
    .eq('id', task.id);

  if (error) throw new Error(error.message);
  return { success: true }; // Return a simple success object
};

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Tarefa atualizada com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao atualizar tarefa", { description: error.message });
    },
  });
};

// --- Update Task Status/Kanban Mutation ---

interface UpdateTaskStatus {
  taskId: string;
  kanbanColumn: string;
  status: TaskStatus;
  orderIndex: number;
}

const updateTaskStatus = async (updates: UpdateTaskStatus) => {
  const { error } = await supabase // MODIFIED: Removed .select().single()
    .from('tasks')
    .update({
      kanban_column: updates.kanbanColumn,
      status: updates.status,
      order_index: updates.orderIndex,
      updated_at: new Date().toISOString(),
    })
    .eq('id', updates.taskId);

  if (error) throw new Error(error.message);
  return { success: true }; // Return a simple success object
};

export const useUpdateTaskStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateTaskStatus,
    onMutate: async (newStatus) => {
      // Optimistic update for Kanban view
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      
      const previousTasks = queryClient.getQueryData<any[]>(['tasks']);
      
      if (previousTasks) {
        queryClient.setQueryData(['tasks'], previousTasks.map(task => 
          task.id === newStatus.taskId 
            ? { 
                ...task, 
                kanban_column: newStatus.kanbanColumn, 
                status: newStatus.status,
                order_index: newStatus.orderIndex,
              } 
            : task
        ));
      }
      
      return { previousTasks };
    },
    onError: (err, newStatus, context) => {
      // Rollback to the previous state on error
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks);
      }
      toast.error("Erro ao mover tarefa", { description: err.message });
    },
    onSettled: () => {
      // Ensure data is refetched after mutation completes
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['projects'] }); // Project progress might change
    },
  });
};

// --- Delete Task Mutation ---

const deleteTask = async (taskId: string) => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId);

  if (error) throw new Error(error.message);
  return taskId;
};

export const useDeleteTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success("Tarefa excluída com sucesso!");
    },
    onError: (error) => {
      toast.error("Erro ao excluir tarefa", { description: error.message });
    },
  });
};