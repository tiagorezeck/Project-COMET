import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Trophy, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import { ProductivityMetrics } from '@/types/project';
import { Profile } from '@/integrations/supabase/hooks/profiles';

const getProductivityLevel = (timeSaved: number) => {
  if (timeSaved >= 30) return { label: 'Ótimo', class: 'bg-success/20 text-success' };
  if (timeSaved >= 20) return { label: 'Bom', class: 'bg-primary/20 text-primary' };
  return { label: 'Normal', class: 'bg-warning/20 text-warning' };
};

const getRankBadge = (rank: number) => {
  if (rank === 1) return { icon: Trophy, class: 'bg-warning text-warning-foreground', gradient: 'from-yellow-500 to-amber-600' };
  if (rank === 2) return { icon: Trophy, class: 'bg-muted text-muted-foreground', gradient: 'from-slate-300 to-slate-400' };
  if (rank === 3) return { icon: Trophy, class: 'bg-amber-700 text-white', gradient: 'from-amber-600 to-amber-800' };
  return null;
};

interface RankingTableProps {
  metrics: ProductivityMetrics[];
  profilesMap: Map<string, Profile>;
}

export function RankingTable({ metrics, profilesMap }: RankingTableProps) {
  if (metrics.length === 0) {
    return (
      <div className="glass-card p-6 text-center text-muted-foreground">
        Nenhuma métrica de produtividade encontrada para o período.
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden animate-fade-in-up">
      {/* Header */}
      <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-muted/30 text-sm font-medium text-muted-foreground">
        <div className="col-span-1 text-center">#</div>
        <div className="col-span-3">Colaborador</div>
        <div className="col-span-2 text-center">Tarefas</div>
        <div className="col-span-2 text-center">No Prazo</div>
        <div className="col-span-2 text-center">Tempo Economizado</div>
        <div className="col-span-2 text-center">Pontuação</div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border/50">
        {metrics.map((metric, index) => {
          const user = profilesMap.get(metric.userId);
          const rank = index + 1;
          const rankBadge = getRankBadge(rank);
          const productivity = getProductivityLevel(metric.timeSaved);
          
          const tasksCompleted = metric.tasksCompleted || 0;
          const tasksOnTime = metric.tasksOnTime || 0;
          const tasksDelayed = metric.tasksDelayed || 0;
          
          const onTimePercentage = tasksCompleted > 0 ? Math.round((tasksOnTime / tasksCompleted) * 100) : 0;

          return (
            <div 
              key={metric.userId}
              className={cn(
                "grid grid-cols-12 gap-4 p-4 items-center hover:bg-muted/30 transition-colors",
                rank <= 3 && "bg-muted/10"
              )}
            >
              {/* Rank */}
              <div className="col-span-1 flex justify-center">
                {rankBadge ? (
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center bg-gradient-to-br shadow-lg",
                    rankBadge.gradient
                  )}>
                    <rankBadge.icon size={16} className="text-white" />
                  </div>
                ) : (
                  <span className="text-lg font-bold text-muted-foreground">{rank}</span>
                )}
              </div>

              {/* User */}
              <div className="col-span-3 flex items-center gap-3">
                <Avatar className="h-10 w-10 border-2 border-border">
                  <AvatarImage src={user?.avatar} alt={user?.name} />
                  <AvatarFallback className="bg-primary/20 text-primary">
                    {user?.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-foreground">{user?.name || 'Desconhecido'}</p>
                  <p className="text-xs text-muted-foreground">{user?.position || 'N/A'}</p>
                </div>
              </div>

              {/* Tasks Completed */}
              <div className="col-span-2 text-center">
                <div className="flex items-center justify-center gap-2">
                  <CheckCircle2 size={16} className="text-success" />
                  <span className="text-lg font-semibold text-foreground">{tasksCompleted}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {tasksDelayed > 0 && (
                    <span className="text-warning">{tasksDelayed} atrasadas</span>
                  )}
                </p>
              </div>

              {/* On Time */}
              <div className="col-span-2 text-center">
                <div className="flex items-center justify-center gap-2">
                  <Clock size={16} className="text-info" />
                  <span className="text-lg font-semibold text-foreground">{onTimePercentage}%</span>
                </div>
                <p className="text-xs text-muted-foreground">{tasksOnTime} de {tasksCompleted}</p>
              </div>

              {/* Time Saved */}
              <div className="col-span-2 flex flex-col items-center">
                <Badge className={cn("mb-1", productivity.class)}>
                  <TrendingUp size={12} className="mr-1" />
                  {metric.timeSaved}%
                </Badge>
                <span className="text-xs text-muted-foreground">{productivity.label}</span>
              </div>

              {/* Score */}
              <div className="col-span-2 text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/20">
                  <Trophy size={16} className="text-primary" />
                  <span className="text-xl font-display font-bold text-primary">{metric.weightedScore}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}