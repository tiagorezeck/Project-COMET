import { Task, Criticality, TaskStatus } from '@/types/project';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Profile } from '@/integrations/supabase/hooks/profiles';
import { 
  Calendar, 
  MessageSquare, 
  CheckSquare, 
  AlertTriangle,
  Clock,
  Pause,
  MoreHorizontal
} from 'lucide-react';

interface KanbanCardProps {
  task: Task;
  profilesMap: Map<string, Profile>;
  onClick: (task: Task) => void; // New prop
}

const criticalityConfig: Record<Criticality, { label: string; class: string }> = {
  urgent: { label: 'Urgente', class: 'criticality-urgent' },
  high: { label: 'Alta', class: 'criticality-high' },
  normal: { label: 'Normal', class: 'criticality-normal' },
  low: { label: 'Baixa', class: 'criticality-low' },
};

const statusIcons: Record<TaskStatus, React.ElementType> = {
  pending: Clock,
  executing: Clock,
  completed: CheckSquare,
  delayed: AlertTriangle,
  standby: Pause,
  cancelled: AlertTriangle,
  failed: AlertTriangle,
};

export function KanbanCard({ task, profilesMap, onClick }: KanbanCardProps) {
  const leader = profilesMap.get(task.leaderId);
  const teamMembers = task.teamIds.map(id => profilesMap.get(id)).filter(Boolean);
  const criticality = criticalityConfig[task.criticality] || criticalityConfig.normal;
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <div 
      className="task-card group"
      onClick={() => onClick(task)} // Handle click event
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <Badge 
          variant="outline" 
          className={cn("text-xs border", criticality.class)}
        >
          {criticality.label}
        </Badge>
        <button className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-muted transition-all text-muted-foreground">
          <MoreHorizontal size={14} />
        </button>
      </div>
      
      {/* Title */}
      <h4 className="font-medium text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
        {task.title}
      </h4>
      
      {/* Progress */}
      <div className="mb-3">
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
      
      {/* Subtasks */}
      {totalSubtasks > 0 && (
        <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
          <CheckSquare size={14} />
          <span>{completedSubtasks}/{totalSubtasks} subtarefas</span>
        </div>
      )}
      
      {/* Status Indicator */}
      {task.status === 'delayed' && (
        <div className="flex items-center gap-2 mb-3 text-xs text-warning">
          <AlertTriangle size={14} />
          <span>Tarefa atrasada</span>
        </div>
      )}
      
      {task.status === 'standby' && (
        <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
          <Pause size={14} />
          <span>Aguardando dependência</span>
        </div>
      )}
      
      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-border/50">
        {/* Team Avatars */}
        <div className="flex items-center">
          {leader && (
            <Avatar className="h-7 w-7 border-2 border-card">
              <AvatarImage src={leader.avatar} alt={leader.name} />
              <AvatarFallback className="text-xs bg-primary/20 text-primary">
                {leader.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          )}
          {teamMembers.slice(0, 2).map((member, index) => (
            <Avatar 
              key={member?.id} 
              className="h-7 w-7 border-2 border-card -ml-2"
            >
              <AvatarImage src={member?.avatar} alt={member?.name} />
              <AvatarFallback className="text-xs bg-muted text-muted-foreground">
                {member?.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          ))}
          {teamMembers.length > 2 && (
            <div className="h-7 w-7 rounded-full bg-muted border-2 border-card -ml-2 flex items-center justify-center">
              <span className="text-xs text-muted-foreground">+{teamMembers.length - 2}</span>
            </div>
          )}
        </div>
        
        {/* Meta Info */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            <span>{task.endDate ? new Date(task.endDate).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : 'N/A'}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare size={12} />
            <span>0</span> {/* Placeholder for chat messages count */}
          </div>
        </div>
      </div>
    </div>
  );
}