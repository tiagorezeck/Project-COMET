import { useState } from 'react';
import { mockKanbanColumns, mockTasks, mockUsers } from '@/data/mockData';
import { Task, KanbanColumn } from '@/types/project';
import { KanbanCard } from './KanbanCard';
import { Plus, MoreHorizontal, GripVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function KanbanBoard() {
  const [columns] = useState<KanbanColumn[]>(mockKanbanColumns);
  
  const getTasksByColumn = (columnId: string): Task[] => {
    return mockTasks.filter(task => task.kanbanColumn === columnId);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((column, index) => {
        const tasks = getTasksByColumn(column.id);
        
        return (
          <div 
            key={column.id}
            className="kanban-column flex flex-col min-w-80 max-w-80 animate-fade-in-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Column Header */}
            <div className="flex items-center justify-between p-4 border-b border-border/50">
              <div className="flex items-center gap-2">
                <GripVertical size={16} className="text-muted-foreground cursor-grab" />
                <div 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: column.color }}
                />
                <h3 className="font-medium text-foreground">{column.title}</h3>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                  {tasks.length}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <Plus size={16} />
                </button>
                <button className="p-1.5 rounded-md hover:bg-muted transition-colors text-muted-foreground hover:text-foreground">
                  <MoreHorizontal size={16} />
                </button>
              </div>
            </div>
            
            {/* Column Content */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto">
              {tasks.map((task, taskIndex) => (
                <div 
                  key={task.id}
                  className="animate-scale-in"
                  style={{ animationDelay: `${(index * 100) + (taskIndex * 50)}ms` }}
                >
                  <KanbanCard task={task} />
                </div>
              ))}
              
              {tasks.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <div className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center mb-3">
                    <Plus size={20} className="text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Nenhuma tarefa
                  </p>
                  <Button variant="ghost" size="sm" className="mt-2 text-primary">
                    Adicionar tarefa
                  </Button>
                </div>
              )}
            </div>
            
            {/* Column Footer */}
            <div className="p-3 border-t border-border/50">
              <Button 
                variant="ghost" 
                className="w-full justify-start text-muted-foreground hover:text-foreground"
              >
                <Plus size={16} className="mr-2" />
                Adicionar tarefa
              </Button>
            </div>
          </div>
        );
      })}
      
      {/* Add Column Button */}
      <div className="min-w-72">
        <Button 
          variant="outline" 
          className="w-full h-12 border-dashed border-border hover:border-primary hover:bg-primary/5"
        >
          <Plus size={18} className="mr-2" />
          Adicionar Coluna
        </Button>
      </div>
    </div>
  );
}
