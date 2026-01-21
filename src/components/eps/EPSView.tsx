import { useState } from 'react';
import { useProfiles, Profile } from '@/integrations/supabase/hooks/profiles';
import { Task, Area, Criticality, TaskStatus, Subtask } from '@/types/project';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  ChevronDown, 
  ChevronRight, 
  Plus,
  GripVertical,
  Calendar,
  MoreHorizontal,
  Loader2,
  Trash2,
  Edit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useUpdateSubtaskCompletion, useDeleteSubtask } from '@/integrations/supabase/mutations/subtasks';
import { useUpdateTaskStatus } from '@/integrations/supabase/mutations/tasks'; // Import task status mutation
import { SubtaskFormInline } from '../forms/SubtaskFormInline';
import { TaskActionsDropdown } from './TaskActionsDropdown';
import { toast } from 'sonner';

const criticalityConfig: Record<Criticality, { label: string; class: string }> = {
  urgent: { label: 'Urgente', class: 'criticality-urgent' },
  high: { label: 'Alta', class: 'criticality-high' },
  normal: { label: 'Normal', class: 'criticality-normal' },
  low: { label: 'Baixa', class: 'criticality-low' },
};

const statusConfig: Record<TaskStatus, { label: string; class: string }> = {
  pending: { label: 'Pendente', class: 'bg-status-pending/20 text-status-pending' },
  executing: { label: 'Em Execução', class: 'bg-status-executing/20 text-status-executing' },
  completed: { label: 'Concluída', class: 'bg-status-completed/20 text-status-completed' },
  delayed: { label: 'Atrasada', class: 'bg-status-delayed/20 text-status-delayed' },
  standby: { label: 'Stand By', class: 'bg-status-standby/20 text-status-standby' },
  cancelled: { label: 'Cancelada', class: 'bg-status-cancelled/20 text-status-cancelled' },
  failed: { label: 'Sem Êxito', class: 'bg-status-cancelled/20 text-status-cancelled' },
};

interface AreaRowProps {
  area: Area;
  index: number;
  profilesMap: Map<string, Profile>;
  onAddTask: (areaId: string, areaName: string) => void;
  onEditTask: (task: Task) => void;
  onEditArea: (area: Area) => void; // New prop
}

function AreaRow({ area, index, profilesMap, onAddTask, onEditTask, onEditArea }: AreaRowProps) {
  const [expanded, setExpanded] = useState(true);
  const [taskExpanded, setTaskExpanded] = useState<Record<string, boolean>>({});

  const toggleTask = (taskId: string) => {
    setTaskExpanded(prev => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  return (
    <div 
      className="animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      {/* Area Header */}
      <div 
        className="flex items-center gap-3 p-4 bg-card/50 border border-border rounded-lg mb-2 cursor-pointer hover:bg-card transition-colors group"
        onClick={() => setExpanded(!expanded)}
      >
        <GripVertical size={16} className="text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
        <button className="p-0.5">
          {expanded ? (
            <ChevronDown size={18} className="text-muted-foreground" />
          ) : (
            <ChevronRight size={18} className="text-muted-foreground" />
          )}
        </button>
        <div className="w-2 h-2 rounded-full bg-primary" />
        <span className="font-medium text-foreground">{area.name}</span>
        <Badge variant="secondary" className="text-xs ml-2">
          {area.tasks.length} tarefas
        </Badge>
        <div className="ml-auto flex items-center gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-foreground"
            onClick={(e) => {
              e.stopPropagation();
              onEditArea(area);
            }}
          >
            <Edit size={14} className="mr-1" />
            Editar
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            className="opacity-0 group-hover:opacity-100 text-primary"
            onClick={(e) => {
              e.stopPropagation(); // Prevent collapsing the area
              onAddTask(area.id, area.name);
            }}
          >
            <Plus size={14} className="mr-1" />
            Tarefa
          </Button>
          <button className="p-1.5 rounded opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>
      
      {/* Tasks */}
      {expanded && (
        <div className="ml-8 space-y-2 mb-4">
          {area.tasks.map((task, taskIndex) => (
            <TaskRow 
              key={task.id} 
              task={task} 
              expanded={taskExpanded[task.id]} 
              onToggle={() => toggleTask(task.id)}
              index={taskIndex}
              profilesMap={profilesMap}
              onEdit={onEditTask}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface TaskRowProps {
  task: Task;
  expanded: boolean;
  onToggle: () => void;
  index: number;
  profilesMap: Map<string, Profile>;
  onEdit: (task: Task) => void;
}

function TaskRow({ task, expanded, onToggle, index, profilesMap, onEdit }: TaskRowProps) {
  const leader = profilesMap.get(task.leaderId);
  const criticality = criticalityConfig[task.criticality] || criticalityConfig.normal;
  const status = statusConfig[task.status] || statusConfig.pending;
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const updateSubtask = useUpdateSubtaskCompletion();
  const updateTaskStatus = useUpdateTaskStatus(); // Use task status mutation
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);

  const handleSubtaskToggle = (subtask: Subtask, checked: boolean) => {
    updateSubtask.mutate({ id: subtask.id, completed: !!checked });
  };
  
  const handleTaskCompletionToggle = (checked: boolean) => {
    const newStatus: TaskStatus = checked ? 'completed' : 'executing';
    
    updateTaskStatus.mutate({
      taskId: task.id,
      kanbanColumn: checked ? 'done' : 'in-progress', // Move to 'done' or 'in-progress'
      status: newStatus,
      orderIndex: task.order, // Keep current order index
    });
  };

  return (
    <div 
      className="glass-card overflow-hidden animate-scale-in"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      {/* Task Header */}
      <div 
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/30 transition-colors group"
        onClick={onToggle}
      >
        <GripVertical size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 cursor-grab" />
        
        {task.subtasks.length > 0 ? (
          <button className="p-0.5">
            {expanded ? (
              <ChevronDown size={16} className="text-muted-foreground" />
            ) : (
              <ChevronRight size={16} className="text-muted-foreground" />
            )}
          </button>
        ) : (
          <div className="w-5" />
        )}
        
        <Checkbox 
          checked={task.status === 'completed'}
          onCheckedChange={handleTaskCompletionToggle}
          className="border-primary data-[state=checked]:bg-primary"
          disabled={updateTaskStatus.isPending}
        />
        
        <span className={cn(
          "flex-1 font-medium",
          task.status === 'completed' && "line-through text-muted-foreground"
        )}>
          {task.title}
        </span>
        
        <Badge variant="outline" className={cn("text-xs border", criticality.class)}>
          {criticality.label}
        </Badge>
        
        <Badge className={cn("text-xs", status.class)}>
          {status.label}
        </Badge>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar size={14} />
          <span>{task.endDate ? new Date(task.endDate).toLocaleDateString('pt-BR') : 'N/A'}</span>
        </div>
        
        <Avatar className="h-7 w-7">
          <AvatarImage src={leader?.avatar} alt={leader?.name} />
          <AvatarFallback className="text-xs bg-primary/20 text-primary">
            {leader?.name.split(' ').map(n => n[0]).join('')}
          </AvatarFallback>
        </Avatar>
        
        <div className="w-24">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-muted-foreground">{task.progress}%</span>
          </div>
          <div className="progress-bar">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${task.progress}%` }}
            />
          </div>
        </div>
        
        <TaskActionsDropdown task={task} onEdit={onEdit} />
      </div>
      
      {/* Subtasks */}
      {expanded && (
        <div className="border-t border-border/50 bg-muted/20 p-4 pl-16 space-y-2">
          {task.subtasks.map((subtask) => (
            <SubtaskItemRow 
              key={subtask.id} 
              subtask={subtask} 
              handleToggle={handleSubtaskToggle}
            />
          ))}
          
          {isAddingSubtask ? (
            <SubtaskFormInline 
              taskId={task.id} 
              onCancel={() => setIsAddingSubtask(false)} 
            />
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              className="mt-2 text-muted-foreground hover:text-foreground"
              onClick={() => setIsAddingSubtask(true)}
            >
              <Plus size={14} className="mr-1" />
              Adicionar subtarefa
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

interface SubtaskItemRowProps {
  subtask: Subtask;
  handleToggle: (subtask: Subtask, checked: boolean) => void;
}

function SubtaskItemRow({ subtask, handleToggle }: SubtaskItemRowProps) {
  const deleteSubtaskMutation = useDeleteSubtask();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast.warning(`Tem certeza que deseja excluir a subtarefa "${subtask.title}"?`, {
      action: {
        label: "Excluir",
        onClick: () => deleteSubtaskMutation.mutate(subtask.id),
      },
      duration: 5000,
    });
  };

  return (
    <div className="flex items-center justify-between gap-3 py-1 group">
      <div className="flex items-center gap-3 flex-1">
        <Checkbox 
          checked={subtask.completed}
          onCheckedChange={(checked) => handleToggle(subtask, !!checked)}
          className="border-muted-foreground data-[state=checked]:bg-success data-[state=checked]:border-success"
        />
        <span className={cn(
          "text-sm",
          subtask.completed && "line-through text-muted-foreground"
        )}>
          {subtask.title}
        </span>
      </div>
      <button 
        onClick={handleDelete}
        className="p-1 rounded text-muted-foreground opacity-0 group-hover:opacity-100 hover:bg-danger/10 hover:text-danger transition-all"
        disabled={deleteSubtaskMutation.isPending}
      >
        {deleteSubtaskMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
      </button>
    </div>
  );
}


interface EPSViewProps {
  areas: Area[];
  projectId: string;
  onEditTask: (task: Task) => void;
  onEditArea: (area: Area) => void; // New prop
}

export function EPSView({ areas, projectId, onEditTask, onEditArea }: EPSViewProps) {
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const profilesMap = new Map(profiles?.map(p => [p.id, p]));
  
  const [isTaskFormOpen, setIsTaskFormOpen] = useState(false);
  const [currentArea, setCurrentArea] = useState<{ id: string, name: string } | null>(null);

  const handleAddTask = (areaId: string, areaName: string) => {
    setCurrentArea({ id: areaId, name: areaName });
    setIsTaskFormOpen(true);
  };

  if (isLoadingProfiles) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-4">
      {areas.map((area, index) => (
        <AreaRow 
          key={area.id} 
          area={area} 
          index={index} 
          profilesMap={profilesMap} 
          onAddTask={handleAddTask}
          onEditTask={onEditTask}
          onEditArea={onEditArea} // Pass the handler down
        />
      ))}
      
      {/* Placeholder for Add Area button (actual button is in EPSPage) */}
      <div className="h-12" /> 
      
      {/* TaskForm is now managed by EPSPage to handle editing */}
    </div>
  );
}