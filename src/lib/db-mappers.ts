import { Project, Area, Task, Subtask, TaskStatus, Criticality } from "@/types/project";

// Helper function to map snake_case to camelCase for tasks
const mapDbTaskToTask = (dbTask: any, subtasks: any[] = []): Task => ({
  id: dbTask.id,
  areaId: dbTask.area_id,
  title: dbTask.title,
  description: dbTask.description || '',
  what: dbTask.what || '',
  why: dbTask.why || '',
  where: dbTask.where_field || '', // Mapping where_field to where
  when: dbTask.when_field || '',   // Mapping when_field to when
  who: dbTask.who || '',
  how: dbTask.how || '',
  howMuch: dbTask.how_much || '',
  leaderId: dbTask.leader_id || '',
  teamIds: [], // Populated separately in hooks
  status: dbTask.status as TaskStatus,
  criticality: dbTask.criticality as Criticality,
  startDate: dbTask.start_date || '',
  endDate: dbTask.end_date || '',
  dependsOn: [], // Populated separately in hooks
  allowParallel: dbTask.allow_parallel,
  progress: dbTask.progress,
  subtasks: subtasks.map(mapDbSubtaskToSubtask),
  kanbanColumn: dbTask.kanban_column,
  order: dbTask.order_index,
});

const mapDbSubtaskToSubtask = (dbSubtask: any): Subtask => ({
  id: dbSubtask.id,
  title: dbSubtask.title,
  completed: dbSubtask.completed,
  order: dbSubtask.order_index,
});

const mapDbAreaToArea = (dbArea: any): Area => ({
  id: dbArea.id,
  name: dbArea.name,
  projectId: dbArea.project_id,
  order: dbArea.order_index,
  description: dbArea.description || '',
  tasks: [], 
});

const mapDbProjectToProject = (dbProject: any): Project => ({
  id: dbProject.id,
  name: dbProject.name,
  description: dbProject.description || '',
  companyId: dbProject.company_id || '', // Changed from clientId
  startDate: dbProject.start_date || '',
  endDate: dbProject.end_date || '',
  progress: dbProject.progress,
  status: dbProject.status as TaskStatus,
  areas: [], 
});

export { mapDbTaskToTask, mapDbAreaToArea, mapDbProjectToProject, mapDbSubtaskToSubtask };