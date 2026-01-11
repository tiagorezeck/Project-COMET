import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';

export default function KanbanPage() {
  return (
    <MainLayout>
      <Header 
        title="Kanban" 
        subtitle="Visualize e gerencie o fluxo de trabalho"
        showAddButton
        addButtonLabel="Nova Tarefa"
      />
      <KanbanBoard />
    </MainLayout>
  );
}
