import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger, 
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Edit, Trash2 } from 'lucide-react';
import { Task } from '@/types/project';
import { useDeleteTask } from '@/integrations/supabase/mutations/tasks';
import { toast } from 'sonner';

interface TaskActionsDropdownProps {
  task: Task;
  onEdit: (task: Task) => void;
}

export function TaskActionsDropdown({ task, onEdit }: TaskActionsDropdownProps) {
  const deleteTaskMutation = useDeleteTask();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    
    toast.warning(`Tem certeza que deseja excluir a tarefa "${task.title}"?`, {
      action: {
        label: "Excluir",
        onClick: () => deleteTaskMutation.mutate(task.id),
      },
      duration: 5000,
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button 
          className="p-1.5 rounded opacity-0 group-hover:opacity-100 hover:bg-muted text-muted-foreground"
          onClick={(e) => e.stopPropagation()} // Prevent task row collapse
        >
          <MoreHorizontal size={16} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card border-border">
        <DropdownMenuItem 
          onClick={(e) => {
            e.stopPropagation();
            onEdit(task);
          }}
          className="cursor-pointer"
        >
          <Edit size={16} className="mr-2" />
          Editar Tarefa
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-border/50" />
        <DropdownMenuItem 
          onClick={handleDelete}
          className="text-danger cursor-pointer"
          disabled={deleteTaskMutation.isPending}
        >
          <Trash2 size={16} className="mr-2" />
          Excluir Tarefa
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}