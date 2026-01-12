import { User, Client, Project, Area, Task, KanbanColumn, ProductivityMetrics, DashboardStats } from '@/types/project';

// Mock Users (Keeping one mock user for current user fallback until AuthContext is fully integrated with real profile data)
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'Carlos Silva',
    email: 'carlos@comet.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    role: 'admin',
    position: 'Administrador'
  },
];

// Mock Clients (Placeholder)
export const mockClients: Client[] = [];

// Mock Kanban Columns (Keeping structure as it's UI configuration)
export const mockKanbanColumns: KanbanColumn[] = [
  { id: 'backlog', title: 'Backlog', order: 0, color: '#64748b' },
  { id: 'todo', title: 'A Fazer', order: 1, color: '#8b5cf6' },
  { id: 'in-progress', title: 'Em Execução', order: 2, color: '#06b6d4' },
  { id: 'review', title: 'Em Revisão', order: 3, color: '#f59e0b' },
  { id: 'done', title: 'Concluído', order: 4, color: '#22c55e' }
];

// Mock Tasks (Placeholder)
export const mockTasks: Task[] = [];

// Mock Areas (Placeholder)
export const mockAreas: Area[] = [];

// Mock Projects (Placeholder)
export const mockProjects: Project[] = [];

// Mock Productivity Metrics (Placeholder)
export const mockProductivityMetrics: ProductivityMetrics[] = [];

// Dashboard Stats (Placeholder)
export const mockDashboardStats: DashboardStats = {
  total: 0,
  pending: 0,
  executing: 0,
  completed: 0,
  delayed: 0,
  standby: 0,
  cancelled: 0,
  failed: 0,
  progress: 0
};

// Current User (for demo - Admin view)
export const currentUser: User = mockUsers[0];