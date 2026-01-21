import { Search, Plus, Filter, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useProjects } from '@/integrations/supabase/hooks/projects';
import { ReactNode } from 'react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showProjectSelector?: boolean;
  showSearch?: boolean;
  showAddButton?: boolean;
  addButtonLabel?: string;
  onAddClick?: () => void;
  onProjectAddClick?: () => void; // New prop for project creation
  currentProjectId?: string;
  onProjectChange?: (projectId: string) => void;
  children?: ReactNode; // New prop for extra buttons
}

export function Header({ 
  title, 
  subtitle, 
  showProjectSelector = true,
  showSearch = true,
  showAddButton = false,
  addButtonLabel = 'Adicionar',
  onAddClick,
  onProjectAddClick,
  currentProjectId,
  onProjectChange,
  children // Destructure children
}: HeaderProps) {
  const { data: projects } = useProjects();
  const activeProjects = projects || [];

  return (
    <header className="flex flex-col gap-4 pb-6 border-b border-border mb-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            {title}
          </h1>
          {subtitle && (
            <p className="text-muted-foreground mt-1">{subtitle}</p>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          {children} {/* Render children here */}
          
          {showProjectSelector && (
            <Select 
              value={currentProjectId} 
              onValueChange={onProjectChange}
              defaultValue={activeProjects[0]?.id}
            >
              <SelectTrigger className="w-64 bg-card border-border">
                <SelectValue placeholder="Selecione um projeto" />
              </SelectTrigger>
              <SelectContent>
                {activeProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      {project.name}
                    </div>
                  </SelectItem>
                ))}
                {onProjectAddClick && (
                  <>
                    <div className="h-px bg-border my-1" />
                    <SelectItem value="new-project" onClick={onProjectAddClick}>
                      <div className="flex items-center gap-2 text-primary">
                        <Plus size={14} />
                        Novo Projeto
                      </div>
                    </SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          )}
          
          {showAddButton && (
            <Button onClick={onAddClick} className="gap-2">
              <Plus size={18} />
              {addButtonLabel}
            </Button>
          )}
        </div>
      </div>
      
      {showSearch && (
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <Input 
              placeholder="Buscar tarefas, áreas ou responsáveis..." 
              className="pl-10 bg-card border-border"
            />
          </div>
          
          <Button variant="outline" size="icon" className="border-border">
            <Filter size={18} />
          </Button>
          
          <Button variant="outline" size="icon" className="border-border">
            <Calendar size={18} />
          </Button>
        </div>
      )}
    </header>
  );
}