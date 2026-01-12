import { useState, useMemo } from 'react';
import { useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Task, TaskStatus, Area } from '@/types/project';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, differenceInDays, startOfWeek, endOfWeek, addDays, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const statusColors: Record<TaskStatus, string> = {
  executing: 'bg-status-executing',
  delayed: 'bg-status-delayed',
  completed: 'bg-status-completed',
  cancelled: 'bg-status-cancelled',
  failed: 'bg-status-cancelled',
  standby: 'bg-status-standby',
  pending: 'bg-status-pending',
};

// Generate dates for the timeline
const generateDates = (startDate: Date, endDate: Date) => {
  const dates = [];
  let currentDate = new Date(startDate);
  while (currentDate <= endDate) {
    dates.push(new Date(currentDate));
    currentDate = addDays(currentDate, 1);
  }
  return dates;
};

interface GanttChartProps {
  areas: Area[];
  tasks: Task[];
}

export function GanttChart({ areas, tasks }: GanttChartProps) {
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const profilesMap = useMemo(() => new Map(profiles?.map(p => [p.id, p])), [profiles]);

  // --- Dynamic Date Calculation ---
  const { viewStart, viewEnd, dates, totalDays } = useMemo(() => {
    if (tasks.length === 0) {
      const today = new Date();
      return {
        viewStart: today,
        viewEnd: addDays(today, 60),
        dates: generateDates(today, addDays(today, 60)),
        totalDays: 60,
      };
    }

    const allStartDates = tasks.map(t => new Date(t.startDate)).filter(d => !isNaN(d.getTime()));
    const allEndDates = tasks.map(t => new Date(t.endDate)).filter(d => !isNaN(d.getTime()));

    if (allStartDates.length === 0 || allEndDates.length === 0) {
      const today = new Date();
      return {
        viewStart: today,
        viewEnd: addDays(today, 60),
        dates: generateDates(today, addDays(today, 60)),
        totalDays: 60,
      };
    }

    // Find the earliest start date and latest end date
    const minDate = new Date(Math.min(...allStartDates.map(d => d.getTime())));
    const maxDate = new Date(Math.max(...allEndDates.map(d => d.getTime())));

    // Set view range to start at the beginning of the week of the earliest task, 
    // and end at the end of the week of the latest task, plus a buffer.
    const start = startOfWeek(minDate, { locale: ptBR });
    const end = endOfWeek(addDays(maxDate, 7), { locale: ptBR }); // Add 7 days buffer

    const generatedDates = generateDates(start, end);
    const daysCount = generatedDates.length;

    return {
      viewStart: start,
      viewEnd: end,
      dates: generatedDates,
      totalDays: daysCount,
    };
  }, [tasks]);
  // ---------------------------------

  const [cellWidth] = useState(40); // Fixed width for each day cell
  const timelineWidth = totalDays * cellWidth;

  const getTaskPosition = (task: Task) => {
    const start = new Date(task.startDate);
    const end = new Date(task.endDate);
    
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return { left: 0, width: 0 };
    }

    // Calculate difference in days from viewStart
    const startDiff = differenceInDays(start, viewStart);
    const duration = differenceInDays(end, start) + 1;
    
    return {
      left: startDiff * cellWidth,
      width: duration * cellWidth,
    };
  };

  // Group dates into weeks for header display
  const weeks = useMemo(() => {
    const weekGroups = [];
    for (let i = 0; i < dates.length; i += 7) {
      weekGroups.push(dates.slice(i, i + 7));
    }
    return weekGroups;
  }, [dates]);
  
  if (isLoadingProfiles) {
    return <div className="glass-card p-6 flex items-center justify-center h-96"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  const today = new Date();
  const todayPosition = differenceInDays(today, viewStart) * cellWidth;

  return (
    <div className="glass-card overflow-hidden animate-fade-in-up">
      {/* Controls */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <ChevronLeft size={16} />
          </Button>
          <span className="text-sm font-medium text-foreground">
            {format(viewStart, 'MMM yyyy', { locale: ptBR })} - {format(viewEnd, 'MMM yyyy', { locale: ptBR })}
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
          <div className="divide-y divide-border/50 max-h-[70vh] overflow-y-auto">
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
          <div className="h-16 border-b border-border bg-muted/30 flex sticky top-0 z-10" style={{ width: timelineWidth }}>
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
                      {format(week[0], 'dd/MM', { locale: ptBR })}
                    </span>
                  </div>
                  <div className="h-8 flex">
                    {week.map((date, dateIndex) => (
                      <div 
                        key={dateIndex}
                        className={cn(
                          "flex items-center justify-center border-r border-border/30 last:border-r-0",
                          (date.getDay() === 0 || date.getDay() === 6) && "bg-muted/50", // Weekend highlight
                          isSameDay(date, today) && "bg-primary/10 border-primary/50" // Today highlight
                        )}
                        style={{ width: cellWidth }}
                      >
                        <span className={cn(
                          "text-xs text-muted-foreground",
                          isSameDay(date, today) && "font-bold text-primary"
                        )}>
                          {format(date, 'EEE', { locale: ptBR }).charAt(0)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline Grid and Bars */}
          <div className="relative" style={{ width: timelineWidth }}>
            {/* Grid Lines */}
            <div className="absolute inset-0 flex">
              {dates.map((date, index) => (
                <div 
                  key={index}
                  className={cn(
                    "border-r border-border/20",
                    (date.getDay() === 0 || date.getDay() === 6) && "bg-muted/10",
                    isSameDay(date, today) && "bg-primary/5"
                  )}
                  style={{ width: cellWidth }}
                />
              ))}
            </div>
            
            {/* Today Line */}
            {todayPosition >= 0 && todayPosition < timelineWidth && (
              <div 
                className="absolute top-0 bottom-0 w-0.5 bg-primary/50 z-20"
                style={{ left: todayPosition }}
              />
            )}

            {/* Task Bars */}
            <div className="relative">
              {areas.map((area) => (
                <div key={area.id}>
                  {/* Area Spacer */}
                  <div className="h-10" />
                  
                  {/* Task Rows */}
                  {area.tasks.map((task) => {
                    const position = getTaskPosition(task);
                    if (position.width === 0) return null; // Skip tasks without valid dates
                    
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