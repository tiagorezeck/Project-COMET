// COMET Project Management Types

export type UserRole = 'admin' | 'consultant' | 'client';

export type TaskStatus = 
  | 'pending' 
  | 'executing' 
  | 'completed' 
  | 'delayed' 
  | 'standby' 
  | 'cancelled' 
  | 'failed';

export type Criticality = 'urgent' | 'high' | 'normal' | 'low';

export interface Company {
  id: string;
  name: string;
  contactEmail?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  position: string; // e.g., líder, técnico, analista
  dateOfBirth?: string; // New field
  whatsapp?: string; // New field
  companyId?: string; // New field
}

export interface Client {
  id: string;
  name: string;
  logo?: string;
  consultantIds: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  companyId: string; // Changed from clientId
  startDate: string;
  endDate: string;
  progress: number;
  status: TaskStatus;
  areas: Area[];
}

export interface Area {
  id: string;
  name: string;
  projectId: string;
  tasks: Task[];
  order: number;
}

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
  order: number;
}

export interface Task {
  id: string;
  areaId: string;
  title: string;
  description: string;
  
  // 5W2H Fields
  what: string;
  why: string;
  where: string;
  when: string;
  who: string;
  how: string;
  howMuch: string;
  
  // Assignment
  leaderId: string;
  teamIds: string[];
  
  // Status & Priority
  status: TaskStatus;
  criticality: Criticality;
  
  // Dates
  startDate: string;
  endDate: string;
  
  // Dependencies
  dependsOn: string[];
  allowParallel: boolean;
  
  // Progress
  progress: number;
  subtasks: Subtask[];
  
  // Kanban
  kanbanColumn: string;
  
  order: number;
}

export interface ChatMessage {
  id: string;
  taskId: string;
  userId: string;
  message: string;
  timestamp: string;
  type: 'message' | 'block' | 'delegation' | 'decision';
}

export interface KanbanColumn {
  id: string;
  title: string;
  order: number;
  color: string;
}

export interface ProductivityMetrics {
  userId: string;
  tasksCompleted: number;
  tasksOnTime: number;
  tasksDelayed: number;
  timeSaved: number; // percentage
  weightedScore: number;
}

export interface DashboardStats {
  total: number;
  pending: number;
  executing: number;
  completed: number;
  delayed: number;
  standby: number;
  cancelled: number;
  failed: number;
  progress: number;
}