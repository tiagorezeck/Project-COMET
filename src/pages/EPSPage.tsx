import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { EPSView } from '@/components/eps/EPSView';
import { useProjects } from '@/integrations/supabase/hooks/projects';
import { Loader2 } from 'lucide-react';

export default function EPSPage() {
  const { data: projects, isLoading } = useProjects();
  
  const project = projects?.[0]; // Use the first project for now

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (!project) {
    return (
      <MainLayout>
        <Header 
          title="EPS - Estrutura do Projeto" 
          subtitle="Gerencie as áreas e tarefas do projeto"
          showAddButton
          addButtonLabel="Novo Projeto"
        />
        <div className="text-center py-12 text-muted-foreground">
          Nenhum projeto encontrado.
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Header 
        title={`EPS - ${project.name}`} 
        subtitle="Gerencie as áreas e tarefas do projeto"
        showAddButton
        addButtonLabel="Nova Tarefa"
      />
      <EPSView areas={project.areas} />
    </MainLayout>
  );
}