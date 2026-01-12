import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { GanttChart } from '@/components/gantt/GanttChart';
import { useProjects } from '@/integrations/supabase/hooks/projects';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function GanttPage() {
  const { data: projects, isLoading, error } = useProjects();
  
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
  
  if (error) {
    return (
      <MainLayout>
        <Header 
          title="Gráfico de Gantt" 
          subtitle="Visualize a linha do tempo e dependências do projeto"
          showSearch={false}
        />
        <div className="text-center py-12 text-danger border border-danger/50 rounded-lg p-6 bg-danger/10 mx-auto max-w-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-3" />
          <p className="font-semibold mb-2">Erro ao carregar projetos para Gantt:</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </MainLayout>
    );
  }

  if (!project) {
    return (
      <MainLayout>
        <Header 
          title="Gráfico de Gantt" 
          subtitle="Visualize a linha do tempo e dependências do projeto"
          showSearch={false}
        />
        <div className="text-center py-12 text-muted-foreground">
          Nenhum projeto encontrado para exibir o Gantt.
        </div>
      </MainLayout>
    );
  }

  // Flatten tasks from all areas for Gantt view
  const allTasks = project.areas.flatMap(area => area.tasks);

  return (
    <MainLayout>
      <Header 
        title={`Gantt - ${project.name}`} 
        subtitle="Visualize a linha do tempo e dependências do projeto"
        showSearch={false}
      />
      <GanttChart areas={project.areas} tasks={allTasks} />
    </MainLayout>
  );
}