import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Task } from "@/types/project";
import { mapDbTaskToTask } from "@/lib/db-mappers";

// Hook to fetch all tasks (e.g., for Kanban or RecentTasks)
const fetchAllTasks = async (): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('tasks')
    .select(`
      *,
      subtasks (*),
      task_members (user_id)
    `)
    .order('order_index', { ascending: true });

  if (error) throw new Error(error.message);

  return data.map(dbTask => {
    const task = mapDbTaskToTask(dbTask, dbTask.subtasks || []);
    task.teamIds = (dbTask.task_members || []).map((tm: { user_id: string }) => tm.user_id);
    return task;
  });
};

export const useAllTasks = () => {
  return useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: fetchAllTasks,
    // Ensure immediate refetch upon invalidation
    staleTime: 0, 
  });
};