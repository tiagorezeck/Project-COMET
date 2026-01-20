import { Task, Criticality, TaskStatus, Subtask } from '@/types/project';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { 
  Calendar, 
  User, 
  Zap, 
  ListTodo, 
  MessageSquare, 
  Clock, 
  AlertTriangle, 
  CheckCircle2,
  Edit,
  Loader2
} from 'lucide-react';
import { useProfiles, Profile } from '@/integrations/supabase/hooks/profiles';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useUpdateSubtaskCompletion } from '@/integrations/supabase/mutations/subtasks';

interface TaskDetailModalProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const criticalityConfig: Record<Criticality, { label: string; class: string }> = {
  urgent: { label: 'Urgente', class: 'criticality-urgent' },
  high: { label: 'Alta', class: 'criticality-high' },
  normal: { label: 'Normal', class: 'criticality-normal' },
  low: { label: 'Baixa', class: 'criticality-low' },
};

const statusConfig: Record<TaskStatus, { label: string; icon: React.ElementType; class: string }> = {
  pending: { label: 'Pendente', icon: Clock, class: 'text-status-pending' },
  executing: { label: 'Em Execução', icon: Clock, class: 'text-status-executing' },
  completed: { label: 'Concluída', icon: CheckCircle2, class: 'text-status-completed' },
  delayed: { label: 'Atrasada', icon: AlertTriangle, class: 'text-status-delayed' },
  standby: { label: 'Stand By', icon: Clock, class: 'text-status-standby' },
  cancelled: { label: 'Cancelada', icon: AlertTriangle, class: 'text-status-cancelled' },
  failed: { label: 'Sem Êxito', icon: AlertTriangle, class: 'text-status-cancelled' },
};

const DetailItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number | null | undefined }) => {
  if (!value) return null;
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
      <Icon size={16} className="text-muted-foreground" />
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  );
};

const SubtaskItem = ({ subtask, updateSubtask }: { subtask: Subtask, updateSubtask: any }) => {
  const handleToggle = (checked: boolean) => {
    updateSubtask.mutate({ id: subtask.id, completed: checked });
  };

  return (
    <div className="flex items-center gap-3 py-2">
      <Checkbox 
        checked={subtask.completed}
        onCheckedChange={handleToggle}
        className="border-muted-foreground data-[state=checked]:bg-success data-[state=checked]:border-success"
      />
      <span className={cn(
        "text-sm",
        subtask.completed && "line-through text-muted-foreground"
      )}>
        {subtask.title}
      </span>
    </div>
  );
};

export function TaskDetailModal({ task, open, onOpenChange }: TaskDetailModalProps) {
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const profilesMap = new Map(profiles?.map(p => [p.id, p]));
  const updateSubtask = useUpdateSubtaskCompletion();

  if (!task) return null;
  
  const leader = profilesMap.get(task.leaderId);
  const criticality = criticalityConfig[task.criticality] || criticalityConfig.normal;
  const status = statusConfig[task.status] || statusConfig.pending;
  const StatusIcon = status.icon;
  
  const completedSubtasks = task.subtasks.filter(s => s.completed).length;
  const totalSubtasks = task.subtasks.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 glass-card">
        <DialogHeader className="p-6 pb-4 border-b border-border/50">
          <div className="flex items-center justify-between">
            <DialogTitle className="font-display text-2xl text-foreground">
              {task.title}
            </DialogTitle>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={cn("text-xs border", criticality.class)}>
                <Zap size={12} className="mr-1" />
                {criticality.label}
              </Badge>
              <Badge className={cn("text-xs flex items-center gap-1", status.class)}>
                <StatusIcon size={12} />
                {status.label}
              </Badge>
              <Button variant="outline" size="sm" className="gap-2">
                <Edit size={16} />
                Editar
              </Button>
            </div>
          </div>
          <DialogDescription className="text-sm text-muted-foreground">
            Líder: {leader?.name || 'N/A'} | Progresso: {task.progress}%
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-1 overflow-hidden">
          {/* Left Column: Details & Subtasks (70%) */}
          <ScrollArea className="w-2/3 p-6 pr-4 border-r border-border/50">
            <h3 className="font-semibold text-lg mb-3 text-primary">Detalhes da Tarefa</h3>
            
            {/* Dates and Leader */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <DetailItem 
                icon={Calendar} 
                label="Início" 
                value={task.startDate ? new Date(task.startDate).toLocaleDateString('pt-BR') : 'N/A'} 
              />
              <DetailItem 
                icon={Calendar} 
                label="Prazo Final" 
                value={task.endDate ? new Date(task.endDate).toLocaleDateString('pt-BR') : 'N/A'} 
              />
              <DetailItem 
                icon={User} 
                label="Líder" 
                value={leader?.name || 'N/A'} 
              />
              <DetailItem 
                icon={ListTodo} 
                label="Progresso" 
                value={`${task.progress}%`} 
              />
            </div>
            
            {/* Description */}
            {task.description && (
              <div className="mb-6">
                <h4 className="font-medium text-muted-foreground mb-2">Descrição</h4>
                <p className="text-sm text-foreground/80 whitespace-pre-wrap">{task.description}</p>
              </div>
            )}
            
            <Separator className="my-6 bg-border/50" />
            
            {/* 5W2H Section */}
            <h3 className="font-semibold text-lg mb-4 text-primary">5W2H</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <DetailItem icon={ListTodo} label="O Quê (What)" value={task.what} />
              <DetailItem icon={Zap} label="Por Quê (Why)" value={task.why} />
              <DetailItem icon={Calendar} label="Quando (When)" value={task.when} />
              <DetailItem icon={User} label="Quem (Who)" value={task.who} />
              <DetailItem icon={ListTodo} label="Onde (Where)" value={task.where} />
              <DetailItem icon={ListTodo} label="Como (How)" value={task.how} />
              <DetailItem icon={ListTodo} label="Quanto (How Much)" value={task.howMuch} />
            </div>
            
            <Separator className="my-6 bg-border/50" />
            
            {/* Subtasks Section */}
            <h3 className="font-semibold text-lg mb-4 text-primary flex items-center justify-between">
              Subtarefas ({completedSubtasks}/{totalSubtasks})
              {isLoadingProfiles && <Loader2 size={16} className="animate-spin text-primary" />}
            </h3>
            <div className="space-y-1">
              {task.subtasks.length > 0 ? (
                task.subtasks.map(subtask => (
                  <SubtaskItem key={subtask.id} subtask={subtask} updateSubtask={updateSubtask} />
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Nenhuma subtarefa cadastrada.</p>
              )}
              {/* TODO: Add inline subtask form here */}
            </div>
            
          </ScrollArea>
          
          {/* Right Column: Chat/Activity (30%) */}
          <div className="w-1/3 flex flex-col">
            <div className="p-6 pb-4">
              <h3 className="font-semibold text-lg text-primary flex items-center gap-2">
                <MessageSquare size={18} />
                Chat & Atividade
              </h3>
            </div>
            <Separator className="bg-border/50" />
            <ScrollArea className="flex-1 p-4">
              {/* TODO: Implement Chat Component */}
              <div className="text-center text-muted-foreground py-12">
                O chat será implementado aqui.
              </div>
            </ScrollArea>
            <div className="p-4 border-t border-border/50">
              {/* TODO: Implement Chat Input */}
              <Button className="w-full" disabled>Enviar Mensagem (Em Breve)</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}