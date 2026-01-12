import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { Task, DashboardStats, TaskStatus } from "@/types/project";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function calculateDashboardStats(tasks: Task[]): DashboardStats {
  const stats: DashboardStats = {
    total: tasks.length,
    pending: 0,
    executing: 0,
    completed: 0,
    delayed: 0,
    standby: 0,
    cancelled: 0,
    failed: 0,
    progress: 0,
  };

  if (tasks.length === 0) return stats;

  let totalProgress = 0;

  tasks.forEach(task => {
    stats[task.status] = (stats[task.status] || 0) + 1;
    totalProgress += task.progress;
  });

  stats.progress = Math.round(totalProgress / tasks.length);
  
  return stats;
}

export function getStatusFromKanbanColumn(columnId: string): TaskStatus {
  switch (columnId) {
    case 'in-progress':
      return 'executing';
    case 'done':
      return 'completed';
    case 'review':
      return 'standby';
    case 'backlog':
    case 'todo':
    default:
      return 'pending';
  }
}