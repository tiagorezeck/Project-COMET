import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Project } from "@/types/project";
import { mapDbProjectToProject, mapDbAreaToArea, mapDbTaskToTask } from "@/lib/db-mappers";

// Deep fetch structure: Projects -> Areas -> Tasks -> Subtasks + Task Members
const fetchProjects = async (): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select(`
      id, name, description, company_id, start_date, end_date, progress, status, created_at, updated_at,
      areas (
        *,
        tasks (
          *,
          subtasks (*),
          task_members (user_id)
        )
      )
    `)
    .order('created_at', { ascending: true });

  if (error) throw new Error(error.message);

  return data.map(dbProject => {
    const project = mapDbProjectToProject(dbProject);
    
    project.areas = (dbProject.areas || []).map(dbArea => {
      const area = mapDbAreaToArea(dbArea);
      
      area.tasks = (dbArea.tasks || []).map(dbTask => {
        const task = mapDbTaskToTask(dbTask, dbTask.subtasks || []);
        // Extract team member IDs
        task.teamIds = (dbTask.task_members || []).map((tm: { user_id: string }) => tm.user_id);
        return task;
      }).sort((a, b) => a.order - b.order);
      
      return area;
    }).sort((a, b) => a.order - b.order);
    
    return project;
  });
};

export const useProjects = () => {
  return useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: fetchProjects,
    // Ensure immediate refetch upon invalidation
    staleTime: 0, 
  });
};

// Hook to fetch a single project by ID (not currently used but good practice)
export const useProject = (projectId: string) => {
  return useQuery<Project>({
    queryKey: ['projects', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          id, name, description, company_id, start_date, end_date, progress, status, created_at, updated_at,
          areas (
            *,
            tasks (
              *,
              subtasks (*),
              task_members (user_id)
            )
          )
        `)
        .eq('id', projectId)
        .single();

      if (error) throw new Error(error.message);
      if (!data) throw new Error('Project not found');

      const project = mapDbProjectToProject(data);
      
      project.areas = (data.areas || []).map(dbArea => {
        const area = mapDbAreaToArea(dbArea);
        
        area.tasks = (dbArea.tasks || []).map(dbTask => {
          const task = mapDbTaskToTask(dbTask, dbTask.subtasks || []);
          task.teamIds = (dbTask.task_members || []).map((tm: { user_id: string }) => tm.user_id);
          return task;
        }).sort((a, b) => a.order - b.order);
        
        return area;
      }).sort((a, b) => a.order - b.order);
      
      return project;
    },
    enabled: !!projectId,
    staleTime: 0, // Ensure immediate refetch upon invalidation
  });
};