import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskForm } from '@/components/forms/TaskForm';
import { TaskDetailModal } from '@/components/tasks/TaskDetailModal'; // Import TaskDetailModal
import { useAllTasks } from '@/integrations/supabase/hooks/tasks';
import { Loader2, AlertTriangle } from 'lucide-react';
import { Task } from '@/types/project'; // Import Task type

export default function KanbanPage() {
  const { data: tasks, isLoading, error } = useAllTasks();
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null); // State for selected task

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }
  
  if (error) {
    return (
      <MainLayout>
        <Header 
          title="Kanban" 
          subtitle="Visualize e gerencie o fluxo de trabalho"
          showProjectSelector={false}
        />
        <div className="text-center py-12 text-danger border border-danger/50 rounded-lg p-6 bg-danger/10 mx-auto max-w-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-3" />
          <p className="font-semibold mb-2">Erro ao carregar tarefas:</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </MainLayout>
    );
  }

  const handleCardClick = (task: Task) => {
    setSelectedTask(task);
  };

  return (
    <MainLayout>
      <Header 
        title="Kanban" 
        subtitle="Visualize e gerencie o fluxo de trabalho"
        showProjectSelector={false} // Hide project selector since Kanban is global
        showAddButton
        addButtonLabel="Nova Tarefa"
        onAddClick={() => setIsTaskFormOpen(true)} // Open Task Form
      />
      <KanbanBoard tasks={tasks || []} onTaskClick={handleCardClick} />
      
      {/* Task Forms */}
      <TaskForm 
        open={isTaskFormOpen} 
        onOpenChange={setIsTaskFormOpen} 
      />
      
      <TaskDetailModal
        task={selectedTask}
        open={!!selectedTask}
        onOpenChange={(open) => !open && setSelectedTask(null)}
      />
    </MainLayout>
  );
}