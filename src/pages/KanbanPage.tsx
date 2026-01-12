import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { useAllTasks } from '@/integrations/supabase/hooks/tasks';
import { Loader2 } from 'lucide-react';

export default function KanbanPage() {
  const { data: tasks, isLoading } = useAllTasks();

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
        showAddButton
        addButtonLabel="Nova Tarefa"
      />
      <KanbanBoard tasks={tasks || []} />
    </MainLayout>
  );
}