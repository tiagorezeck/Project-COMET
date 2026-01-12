import { useAllTasks } from '@/integrations/supabase/hooks/tasks';
import { useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Clock, AlertTriangle, CheckCircle2, Pause, XCircle, Loader2 } from 'lucide-react';
import { TaskStatus, Criticality } from '@/types/project';

const statusConfig: Record<TaskStatus, { label: string; icon: React.ElementType; class: string }> = {
  pending: { label: 'Pendente', icon: Clock, class: 'status-pending' },
  executing: { label: 'Em Execução', icon: Clock, class: 'status-executing' },
  completed: { label: 'Concluída', icon: CheckCircle2, class: 'status-completed' },
  delayed: { label: 'Atrasada', icon: AlertTriangle, class: 'status-delayed' },
  standby: { label: 'Stand By', icon: Pause, class: 'status-standby' },
  cancelled: { label: 'Cancelada', icon: XCircle, class: 'status-cancelled' },
  failed: { label: 'Sem Êxito', icon: XCircle, class: 'status-cancelled' },
};

const criticalityConfig: Record<Criticality, { label: string; class: string }> = {
  urgent: { label: 'Urgente', class: 'criticality-urgent' },
  high: { label: 'Alta', class: 'criticality-high' },
  normal: { label: 'Normal', class: 'criticality-normal' },
  low: { label: 'Baixa', class: 'criticality-low' },
};

export function RecentTasks() {
  const { data: allTasks, isLoading: isLoadingTasks } = useAllTasks();
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  
  const recentTasks = (allTasks || []).slice(0, 5);
  const profilesMap = new Map(profiles?.map(p => [p.id, p]));

  if (isLoadingTasks || isLoadingProfiles) {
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
          Tarefas Recentes
        </h3>
        <button className="text-sm text-primary hover:underline">Ver todas</button>
      </div>
      
      <div className="space-y-3">
        {recentTasks.map((task) => {
          const leader = profilesMap.get(task.leaderId);
          const status = statusConfig[task.status] || statusConfig.pending;
          const criticality = criticalityConfig[task.criticality] || criticalityConfig.normal;
          const StatusIcon = status.icon;

          return (
            <div 
              key={task.id}
              className="flex items-center gap-4 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group"
            >
              <Avatar className="h-9 w-9">
                <AvatarImage src={leader?.avatar} alt={leader?.name} />
                <AvatarFallback className="text-xs bg-primary/20 text-primary">
                  {leader?.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                  {task.title}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {leader?.name} • {task.endDate}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge 
                  variant="outline" 
                  className={cn("text-xs border", criticality.class)}
                >
                  {criticality.label}
                </Badge>
                <Badge 
                  variant="outline" 
                  className={cn("text-xs border flex items-center gap-1", status.class)}
                >
                  <StatusIcon size={12} />
                  {status.label}
                </Badge>
              </div>
              
              <div className="w-20">
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Progresso</span>
                  <span className="font-medium text-foreground">{task.progress}%</span>
                </div>
                <div className="progress-bar">
                  <div 
                    className="progress-bar-fill" 
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
        {recentTasks.length === 0 && (
          <p className="text-center text-muted-foreground py-4">Nenhuma tarefa recente encontrada.</p>
        )}
      </div>
    </div>
  );
}