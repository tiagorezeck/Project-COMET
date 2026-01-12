import { useProjects } from '@/integrations/supabase/hooks/projects';
import { useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users, Loader2 } from 'lucide-react';
import { Project } from '@/types/project';

// Helper function to find client/consultant info (using profiles for now)
const getClientInfo = (projectId: string, projects: Project[], profiles: any[]) => {
  const project = projects.find(p => p.id === projectId);
  if (!project) return { name: 'N/A', consultantCount: 0, logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=Default' };
  
  // Assuming client_id is a user ID
  const clientProfile = profiles.find(p => p.id === project.clientId);
  
  // Placeholder for consultant count until project_members hook is implemented
  const consultantCount = 1; 
  
  return {
    name: clientProfile?.name || 'Cliente Desconhecido',
    consultantCount: consultantCount,
    logo: clientProfile?.avatar || 'https://api.dicebear.com/7.x/shapes/svg?seed=Default',
  };
};

export function ProjectsOverview() {
  const { data: projects, isLoading: isLoadingProjects } = useProjects();
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  
  const activeProjects = projects || [];
  const allProfiles = profiles || [];

  if (isLoadingProjects || isLoadingProfiles) {
    return (
      <div className="glass-card p-6 animate-fade-in-up">
        <div className="h-48 flex items-center justify-center text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-foreground">
          Visão de Projetos
        </h3>
        <Badge variant="secondary" className="text-xs">
          {activeProjects.length} projetos ativos
        </Badge>
      </div>
      
      <div className="space-y-4">
        {activeProjects.slice(0, 3).map((project) => { // Limiting to 3 for overview
          const clientInfo = getClientInfo(project.id, activeProjects, allProfiles);
          
          return (
            <div 
              key={project.id}
              className="p-4 rounded-lg border border-border hover:border-primary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <img 
                      src={clientInfo.logo} 
                      alt={clientInfo.name}
                      className="w-6 h-6 rounded"
                    />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {project.name}
                    </h4>
                    <p className="text-xs text-muted-foreground">{clientInfo.name}</p>
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className={`text-xs status-${project.status} border`}
                >
                  {project.status === 'executing' ? 'Em Execução' : project.status}
                </Badge>
              </div>
              
              <div className="mb-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Progresso geral</span>
                  <span className="font-medium text-foreground">{project.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar size={12} />
                  <span>{project.startDate} - {project.endDate}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users size={12} />
                  <span>{clientInfo.consultantCount} consultores</span>
                </div>
              </div>
            </div>
          );
        })}
        {activeProjects.length === 0 && (
          <p className="text-center text-muted-foreground py-4">Nenhum projeto ativo encontrado.</p>
        )}
      </div>
    </div>
  );
}