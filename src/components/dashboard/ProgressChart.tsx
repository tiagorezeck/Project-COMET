import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { DashboardStats } from '@/types/project';

interface ProgressChartProps {
  stats: DashboardStats;
}

export function ProgressChart({ stats }: ProgressChartProps) {
  const data = [
    { name: 'Concluídas', value: stats.completed, color: 'hsl(199, 89%, 48%)' },
    { name: 'Em Execução', value: stats.executing, color: 'hsl(142, 76% 36%)' },
    { name: 'Pendentes', value: stats.pending, color: 'hsl(280, 85% 65%)' },
    { name: 'Atrasadas', value: stats.delayed, color: 'hsl(38, 92% 50%)' },
    { name: 'Stand By', value: stats.standby, color: 'hsl(215, 20% 45%)' },
    { name: 'Canceladas', value: stats.cancelled + stats.failed, color: 'hsl(0, 84% 60%)' },
  ].filter(item => item.value > 0); // Filter out zero values for cleaner chart

  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <h3 className="font-display font-semibold text-foreground mb-4">
        Distribuição de Tarefas
      </h3>
      
      <div className="flex items-center gap-6">
        <div className="relative w-48 h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={3}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  background: 'hsl(222, 47%, 9%)', 
                  border: '1px solid hsl(215, 28%, 20%)',
                  borderRadius: '8px',
                  color: 'white'
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-2xl font-display font-bold text-foreground">
                {stats.progress}%
              </p>
              <p className="text-xs text-muted-foreground">Progresso</p>
            </div>
          </div>
        </div>
        
        <div className="flex-1 space-y-2">
          {data.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-muted-foreground">{item.name}</span>
              </div>
              <span className="text-sm font-medium text-foreground">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}