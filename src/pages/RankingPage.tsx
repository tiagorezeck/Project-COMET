import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { RankingTable } from '@/components/ranking/RankingTable';
import { StatCard } from '@/components/dashboard/StatCard';
import { mockProductivityMetrics, mockUsers } from '@/data/mockData';
import { Trophy, TrendingUp, Clock, Target } from 'lucide-react';

export default function RankingPage() {
  const topPerformer = mockProductivityMetrics.sort((a, b) => b.weightedScore - a.weightedScore)[0];
  const topUser = mockUsers.find(u => u.id === topPerformer.userId);
  const avgTimeSaved = Math.round(mockProductivityMetrics.reduce((acc, m) => acc + m.timeSaved, 0) / mockProductivityMetrics.length);
  const totalTasks = mockProductivityMetrics.reduce((acc, m) => acc + m.tasksCompleted, 0);

  return (
    <MainLayout>
      <Header 
        title="Ranking de Produtividade" 
        subtitle="Acompanhe a performance da equipe"
        showSearch={false}
      />
      
      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Top Performer"
          value={topUser?.name.split(' ')[0] || '-'}
          subtitle={`${topPerformer.weightedScore} pontos`}
          icon={<Trophy size={24} />}
          variant="primary"
        />
        <StatCard
          title="Média de Economia"
          value={`${avgTimeSaved}%`}
          subtitle="Tempo economizado"
          icon={<TrendingUp size={24} />}
          variant="success"
          trend={{ value: 5, direction: 'up' }}
        />
        <StatCard
          title="Total de Tarefas"
          value={totalTasks}
          subtitle="Concluídas no período"
          icon={<Target size={24} />}
          variant="info"
        />
        <StatCard
          title="Taxa de Pontualidade"
          value="89%"
          subtitle="Entregas no prazo"
          icon={<Clock size={24} />}
          variant="warning"
        />
      </div>
      
      <RankingTable />
    </MainLayout>
  );
}
