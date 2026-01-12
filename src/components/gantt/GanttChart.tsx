import { useState } from 'react';
import { useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Task, TaskStatus, Area } from '@/types/project';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const statusColors: Record<TaskStatus, string> = {
  executing: 'bg-status-executing',
  delayed: 'bg-status-delayed',
  completed: 'bg-status-completed',
  cancelled: 'bg-status-cancelled',
  failed: 'bg-status-cancelled',
  standby: 'bg-status-standby',
  pending: 'bg-status-pending',
};

// Generate dates for the timeline (using a fixed range for simplicity, ideally dynamic based on project dates)
const generateDates = (startDate: Date, days: number) => {
  const dates = [];
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    dates.push(date);
  }
  return dates;
};

interface GanttChartProps {
  areas: Area[];
  tasks: Task[];
}

export function GanttChart({ areas, tasks }: GanttChartProps) {
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const profilesMap = new Map(profiles?.map(p => [p.id, p]));

  // Determine the date range dynamically based on tasks, or use a fixed window
  const [viewStart] = useState(new Date('2026-01-01')); // Placeholder start date
  const days = 60;
  const cellWidth = 40;
  
  const dates = generateDates(viewStart, days);

  const getTaskPosition = (task: Task) => {
    const start = new Date(task.startDate);
    const end = new Date(task.endDate);
    
    // Calculate difference in days from viewStart
    const startDiff = Math.floor((start.getTime() - viewStart.getTime()) / (1000 * 60 * 60 * 24));
    const duration = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    return {
      left: startDiff * cellWidth,
      width: duration * cellWidth,
    };
  };

  const weeks = [];
  for (let i = 0; i < dates.length; i += 7) {
    weeks.push(dates.slice(i, i + 7));
  }
  
  if (isLoadingProfiles) {
    return <div className="glass-card p-6 flex items-center justify-center h-96"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="glass-card overflow-hidden animate-fade-in-up">
      {/* Controls */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <ChevronLeft size={16} />
          </Button>
          <span className="text-sm font-medium text-foreground">
            Janeiro - Fevereiro 2026
          </span>
          <Button variant="outline" size="sm">
            <ChevronRight size={16} />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <ZoomOut size={16} />
          </Button>
          <Button variant="outline" size="sm">
            <ZoomIn size={16} />
          </Button>
        </div>
      </div>

      <div className="flex">
        {/* Task List Sidebar */}
        <div className="w-72 flex-shrink-0 border-r border-border">
          {/* Header */}
          <div className="h-16 border-b border-border bg-muted/30 flex items-center px-4">
            <span className="text-sm font-medium text-muted-foreground">Tarefa</span>
          </div>
          
          {/* Tasks */}
          <div className="divide-y divide-border/50">
            {areas.map((area) => (
              <div key={area.id}>
                {/* Area Header */}
                <div className="h-10 flex items-center px-4 bg-muted/20">
                  <span className="text-sm font-medium text-foreground">{area.name}</span>
                </div>
                
                {/* Area Tasks */}
                {area.tasks.map((task) => {
                  const leader = profilesMap.get(task.leaderId);
                  return (
                    <div 
                      key={task.id}
                      className="h-12 flex items-center gap-3 px-4 hover:bg-muted/30 transition-colors cursor-pointer"
                    >
                      <Avatar className="h-6 w-6">
                        <AvatarImage src={leader?.avatar} alt={leader?.name} />
                        <AvatarFallback className="text-xs">
                          {leader?.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-foreground truncate">{task.title}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <div className="flex-1 overflow-x-auto">
          {/* Date Headers */}
          <div className="h-16 border-b border-border bg-muted/30 flex">
            {/* Weeks */}
            <div className="flex">
              {weeks.map((week, weekIndex) => (
                <div 
                  key={weekIndex}
                  className="border-r border-border/50"
                  style={{ width: week.length * cellWidth }}
                >
                  <div className="h-8 flex items-center justify-center border-b border-border/50">
                    <span className="text-xs font-medium text-muted-foreground">
                      Semana {weekIndex + 1}
                    </span>
                  </div>
                  <div className="h-8 flex">
                    {week.map((date, dateIndex) => (
                      <div 
                        key={dateIndex}
                        className="flex items-center justify-center border-r border-border/30 last:border-r-0"
                        style={{ width: cellWidth }}
                      >
                        <span className="text-xs text-muted-foreground">
                          {date.getDate()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline Grid */}
          <div className="relative">
            {/* Grid Lines */}
            <div className="absolute inset-0 flex">
              {dates.map((_, index) => (
                <div 
                  key={index}
                  className="border-r border-border/20"
                  style={{ width: cellWidth }}
                />
              ))}
            </div>

            {/* Task Bars */}
            <div className="relative">
              {areas.map((area) => (
                <div key={area.id}>
                  {/* Area Spacer */}
                  <div className="h-10" />
                  
                  {/* Task Rows */}
                  {area.tasks.map((task) => {
                    const position = getTaskPosition(task);
                    return (
                      <div key={task.id} className="h-12 relative flex items-center">
                        <div
                          className={cn(
                            "gantt-bar absolute flex items-center px-2 text-xs font-medium text-white cursor-pointer hover:opacity-90 transition-opacity shadow-md",
                            statusColors[task.status]
                          )}
                          style={{
                            left: position.left,
                            width: position.width,
                          }}
                        >
                          <span className="truncate">{task.title}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 p-4 border-t border-border bg-muted/30">
        <span className="text-xs font-medium text-muted-foreground">Legenda:</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-3 rounded bg-status-executing" />
            <span className="text-xs text-muted-foreground">Em Execução</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-3 rounded bg-status-delayed" />
            <span className="text-xs text-muted-foreground">Atrasado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-3 rounded bg-status-completed" />
            <span className="text-xs text-muted-foreground">Concluído</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-3 rounded bg-status-cancelled" />
            <span className="text-xs text-muted-foreground">Cancelado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-3 rounded bg-status-standby" />
            <span className="text-xs text-muted-foreground">Stand By</span>
          </div>
        </div>
      </div>
    </div>
  );
}