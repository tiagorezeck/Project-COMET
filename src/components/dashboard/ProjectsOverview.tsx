import { mockProjects, mockClients } from '@/data/mockData';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Calendar, Users } from 'lucide-react';

export function ProjectsOverview() {
  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display font-semibold text-foreground">
          Visão de Projetos
        </h3>
        <Badge variant="secondary" className="text-xs">
          {mockProjects.length} projetos ativos
        </Badge>
      </div>
      
      <div className="space-y-4">
        {mockProjects.map((project) => {
          const client = mockClients.find(c => c.id === project.clientId);
          
          return (
            <div 
              key={project.id}
              className="p-4 rounded-lg border border-border hover:border-primary/30 transition-all cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <img 
                      src={client?.logo} 
                      alt={client?.name}
                      className="w-6 h-6 rounded"
                    />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground group-hover:text-primary transition-colors">
                      {project.name}
                    </h4>
                    <p className="text-xs text-muted-foreground">{client?.name}</p>
                  </div>
                </div>
                <Badge 
                  variant="outline" 
                  className="text-xs status-executing border"
                >
                  Em Execução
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
                  <span>{client?.consultantIds.length} consultores</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
