import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { EPSView } from '@/components/eps/EPSView';
import { ProjectForm } from '@/components/forms/ProjectForm';
import { AreaForm } from '@/components/forms/AreaForm';
import { useProjects } from '@/integrations/supabase/hooks/projects';
import { Loader2, AlertTriangle } from 'lucide-react';

export default function EPSPage() {
  const { data: projects, isLoading, error } = useProjects();
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [isAreaFormOpen, setIsAreaFormOpen] = useState(false);
  
  // State to manage which project is currently selected/viewed
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(projects?.[0]?.id);

  // Update selectedProjectId when projects load or change
  useState(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const project = projects?.find(p => p.id === selectedProjectId);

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
          title="EPS - Estrutura do Projeto" 
          subtitle="Gerencie as áreas e tarefas do projeto"
          showProjectSelector={false}
        />
        <div className="text-center py-12 text-danger border border-danger/50 rounded-lg p-6 bg-danger/10 mx-auto max-w-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-3" />
          <p className="font-semibold mb-2">Erro ao carregar projetos:</p>
          <p className="text-sm">{error.message}</p>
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
          showProjectSelector={false}
          showAddButton
          addButtonLabel="Novo Projeto"
          onAddClick={() => setIsProjectFormOpen(true)}
        />
        <div className="text-center py-12 text-muted-foreground">
          Nenhum projeto encontrado. Clique em "Novo Projeto" para começar.
        </div>
        <ProjectForm open={isProjectFormOpen} onOpenChange={setIsProjectFormOpen} />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Header 
        title={`EPS - ${project.name}`} 
        subtitle="Gerencie as áreas e tarefas do projeto"
        showProjectSelector={true}
        currentProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
        onProjectAddClick={() => setIsProjectFormOpen(true)}
        showAddButton
        addButtonLabel="Nova Área"
        onAddClick={() => setIsAreaFormOpen(true)}
      />
      <EPSView areas={project.areas} projectId={project.id} />
      
      <ProjectForm open={isProjectFormOpen} onOpenChange={setIsProjectFormOpen} />
      <AreaForm open={isAreaFormOpen} onOpenChange={setIsAreaFormOpen} projectId={project.id} />
    </MainLayout>
  );
}