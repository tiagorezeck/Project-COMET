import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { EPSView } from '@/components/eps/EPSView';
import { ProjectForm } from '@/components/forms/ProjectForm';
import { AreaFormModal } from '@/components/forms/AreaFormModal'; // Updated import
import { TaskForm } from '@/components/forms/TaskForm';
import { useProjects } from '@/integrations/supabase/hooks/projects';
import { Loader2, AlertTriangle, Edit } from 'lucide-react';
import { Task, Area } from '@/types/project'; // Import Area type
import { Button } from '@/components/ui/button';

export default function EPSPage() {
  const { data: projects, isLoading, error } = useProjects();
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);
  const [projectToEdit, setProjectToEdit] = useState<Task | null>(null); // State for project editing
  
  // Area State
  const [isAreaFormOpen, setIsAreaFormOpen] = useState(false);
  const [areaToEdit, setAreaToEdit] = useState<Area | null>(null);
  
  // Task State
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
  const [areaForCreation, setAreaForCreation] = useState<{ id: string, name: string } | null>(null);
  
  // State to manage which project is currently selected/viewed
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(projects?.[0]?.id);

  // Update selectedProjectId when projects load or change
  useState(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const project = projects?.find(p => p.id === selectedProjectId);

  const handleOpenTaskForm = (areaId: string, areaName: string) => {
    setTaskToEdit(null); // Ensure creation mode
    setAreaForCreation({ id: areaId, name: areaName });
    setIsTaskFormOpen(true);
  };
  
  const handleEditTask = (task: Task) => {
    setTaskToEdit(task); // Set task for editing
    setAreaForCreation(null); // Ensure area context is ignored
    setIsTaskFormOpen(true);
  };
  
  const handleTaskFormClose = (open: boolean) => {
    if (!open) {
      setTaskToEdit(null);
      setAreaForCreation(null);
    }
    setIsTaskFormOpen(open);
  };
  
  const handleEditArea = (area: Area) => {
    setAreaToEdit(area);
    setIsAreaFormOpen(true);
  };
  
  const handleAreaFormClose = (open: boolean) => {
    if (!open) {
      setAreaToEdit(null);
    }
    setIsAreaFormOpen(open);
  };
  
  const handleEditProject = () => {
    if (project) {
      setProjectToEdit(project as any); // Cast Project to any to match the state type (Project is a subset of Task)
      setIsProjectFormOpen(true);
    }
  };
  
  const handleProjectFormClose = (open: boolean) => {
    if (!open) {
      setProjectToEdit(null);
    }
    setIsProjectFormOpen(open);
  };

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
        <ProjectForm open={isProjectFormOpen} onOpenChange={handleProjectFormClose} />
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
        onProjectAddClick={() => {
          setProjectToEdit(null); // Ensure creation mode
          setIsProjectFormOpen(true);
        }}
      >
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 ml-4"
          onClick={handleEditProject}
        >
          <Edit size={16} />
          Editar Projeto
        </Button>
      </Header>
      <EPSView 
        areas={project.areas} 
        projectId={project.id} 
        onEditTask={handleEditTask}
        onEditArea={handleEditArea} // Pass the new area edit handler
      />
      
      <ProjectForm 
        open={isProjectFormOpen} 
        onOpenChange={handleProjectFormClose} 
        initialProject={projectToEdit as any} // Pass the project to edit
      />
      
      {/* Area Form (for creation or editing) */}
      <AreaFormModal 
        open={isAreaFormOpen} 
        onOpenChange={handleAreaFormClose} 
        projectId={project.id} 
        initialArea={areaToEdit}
      />
      
      {/* Task Form (for creation or editing) */}
      <TaskForm 
        open={isTaskFormOpen} 
        onOpenChange={handleTaskFormClose} 
        initialTask={taskToEdit}
        areaId={areaForCreation?.id}
        areaName={areaForCreation?.name}
      />
    </MainLayout>
  );
}