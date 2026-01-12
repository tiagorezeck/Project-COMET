import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useProfiles, Profile } from '@/integrations/supabase/hooks/profiles';
import { Task, KanbanColumn } from '@/types/project';
import { KanbanCard } from './KanbanCard';
import { Plus, MoreHorizontal, GripVertical, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { mockKanbanColumns } from '@/data/mockData';
import { useUpdateTaskStatus } from '@/integrations/supabase/mutations/tasks';
import { getStatusFromKanbanColumn } from '@/lib/utils';

interface KanbanBoardProps {
  tasks: Task[];
}

export function KanbanBoard({ tasks }: KanbanBoardProps) {
  const [columns] = useState<KanbanColumn[]>(mockKanbanColumns);
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const updateTaskStatusMutation = useUpdateTaskStatus();
  
  const profilesMap = useMemo(() => new Map(profiles?.map(p => [p.id, p])), [profiles]);

  // Group tasks by column ID and sort them by order_index
  const groupedTasks = useMemo(() => {
    const groups: Record<string, Task[]> = {};
    columns.forEach(col => {
      groups[col.id] = tasks
        .filter(task => task.kanbanColumn === col.id)
        .sort((a, b) => a.order - b.order);
    });
    return groups;
  }, [tasks, columns]);

  if (isLoadingProfiles) {
    return <div className="flex items-center justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceColumnId = source.droppableId;
    const destinationColumnId = destination.droppableId;
    const draggedTask = tasks.find(t => t.id === draggableId);

    if (!draggedTask) return;

    // 1. Handle movement within the same column
    if (sourceColumnId === destinationColumnId) {
      // Note: For simplicity and to avoid complex local state management, 
      // we rely on TanStack Query's optimistic update and refetching.
      // In a high-performance app, we would update the local state here first.
      
      // Calculate new order index for the task within the same column
      const columnTasks = groupedTasks[sourceColumnId];
      const newOrderIndex = destination.index;
      
      // We need to re-order the entire column in the DB to maintain consistency.
      // This is complex, so for now, we only update the dragged item's order index.
      // A full re-ordering logic would be implemented in a dedicated mutation/function.
      
      // For now, we only update the order index of the dragged item.
      // This is a simplification and might lead to inconsistent ordering if not handled fully on the backend.
      
      updateTaskStatusMutation.mutate({
        taskId: draggedTask.id,
        kanbanColumn: sourceColumnId,
        status: draggedTask.status, // Status remains the same
        orderIndex: newOrderIndex,
      });

    } 
    // 2. Handle movement to a different column
    else {
      const newStatus = getStatusFromKanbanColumn(destinationColumnId);
      const newOrderIndex = destination.index;

      updateTaskStatusMutation.mutate({
        taskId: draggedTask.id,
        kanbanColumn: destinationColumnId,
        status: newStatus,
        orderIndex: newOrderIndex,
      });
    }
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {columns.map((column, index) => {
          const columnTasks = groupedTasks[column.id];
          
          return (
            <Droppable droppableId={column.id} key={column.id}>
              {(droppableProvided, droppableSnapshot) => (
                <div 
                  ref={droppableProvided.innerRef}
                  {...droppableProvided.droppableProps}
                  className="kanban-column flex flex-col min-w-80 max-w-80 animate-fade-in-up"
                  style={{ 
                    animationDelay: `${index * 100}ms`,
                    // Optional: Add visual feedback when dragging over a column
                    backgroundColor: droppableSnapshot.isDraggingOver ? 'hsl(var(--muted) / 0.5)' : undefined,
                  }}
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
                        {columnTasks.length}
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
                    {columnTasks.map((task, taskIndex) => (
                      <Draggable key={task.id} draggableId={task.id} index={taskIndex}>
                        {(draggableProvided, draggableSnapshot) => (
                          <div
                            ref={draggableProvided.innerRef}
                            {...draggableProvided.draggableProps}
                            {...draggableProvided.dragHandleProps}
                            className="animate-scale-in"
                            style={{ 
                              ...draggableProvided.draggableProps.style,
                              // Optional: Add visual feedback when dragging an item
                              opacity: draggableSnapshot.isDragging ? 0.8 : 1,
                              boxShadow: draggableSnapshot.isDragging ? '0 8px 16px rgba(0, 0, 0, 0.2)' : undefined,
                            }}
                          >
                            <KanbanCard task={task} profilesMap={profilesMap} />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    
                    {droppableProvided.placeholder}

                    {columnTasks.length === 0 && (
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
              )}
            </Droppable>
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
    </DragDropContext>
  );
}