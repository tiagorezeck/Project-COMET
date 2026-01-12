import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskForm } from '@/components/forms/TaskForm'; // Import TaskForm
import { useAllTasks } from '@/integrations/supabase/hooks/tasks';
import { Loader2 } from 'lucide-react';

export default function KanbanPage() {
  const { data: tasks, isLoading } = useAllTasks();
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false); // State for Task Form

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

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
      <KanbanBoard tasks={tasks || []} />
      
      {/* Task Form - Area selection will be required inside the form */}
      <TaskForm 
        open={isTaskFormOpen} 
        onOpenChange={setIsTaskFormOpen} 
      />
    </MainLayout>
  );
}