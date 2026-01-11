import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { mockProductivityMetrics, mockUsers } from '@/data/mockData';

const data = mockProductivityMetrics.map(metric => {
  const user = mockUsers.find(u => u.id === metric.userId);
  return {
    name: user?.name.split(' ')[0] || 'Unknown',
    score: metric.weightedScore,
    timeSaved: metric.timeSaved,
    tasksCompleted: metric.tasksCompleted,
  };
}).sort((a, b) => b.score - a.score);

const getBarColor = (timeSaved: number) => {
  if (timeSaved >= 30) return 'hsl(142, 76%, 36%)'; // Ótimo
  if (timeSaved >= 20) return 'hsl(187, 94%, 43%)'; // Bom
  return 'hsl(38, 92%, 50%)'; // Dentro do esperado
};

export function ProductivityChart() {
  return (
    <div className="glass-card p-6 animate-fade-in-up">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display font-semibold text-foreground">
          Produtividade da Equipe
        </h3>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-success" />
            <span className="text-muted-foreground">Ótimo (+30%)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-muted-foreground">Bom (20-29%)</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-warning" />
            <span className="text-muted-foreground">Normal (-20%)</span>
          </div>
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 20, right: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 28%, 20%)" />
            <XAxis type="number" stroke="hsl(215, 20%, 55%)" fontSize={12} />
            <YAxis 
              type="category" 
              dataKey="name" 
              stroke="hsl(215, 20%, 55%)" 
              fontSize={12}
              width={80}
            />
            <Tooltip 
              contentStyle={{ 
                background: 'hsl(222, 47%, 9%)', 
                border: '1px solid hsl(215, 28%, 20%)',
                borderRadius: '8px',
                color: 'white'
              }}
              formatter={(value: number, name: string) => {
                if (name === 'score') return [`${value} pts`, 'Pontuação'];
                return [value, name];
              }}
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getBarColor(entry.timeSaved)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
