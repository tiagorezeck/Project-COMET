import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { RankingTable } from '@/components/ranking/RankingTable';
import { StatCard } from '@/components/dashboard/StatCard';
import { useProductivityMetrics, useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Trophy, TrendingUp, Clock, Target, Loader2 } from 'lucide-react';

export default function RankingPage() {
  const { data: metrics, isLoading: isLoadingMetrics } = useProductivityMetrics();
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  
  const profilesMap = new Map(profiles?.map(p => [p.id, p]));
  const sortedMetrics = metrics || [];

  if (isLoadingMetrics || isLoadingProfiles) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  const topPerformer = sortedMetrics[0];
  const topUser = topPerformer ? profilesMap.get(topPerformer.userId) : null;
  
  const totalMetricsCount = sortedMetrics.length;
  const avgTimeSaved = totalMetricsCount > 0 
    ? Math.round(sortedMetrics.reduce((acc, m) => acc + m.timeSaved, 0) / totalMetricsCount) 
    : 0;
  const totalTasks = sortedMetrics.reduce((acc, m) => acc + m.tasksCompleted, 0);
  
  // Calculate average on-time rate
  const totalTasksOnTime = sortedMetrics.reduce((acc, m) => acc + m.tasksOnTime, 0);
  const onTimeRate = totalTasks > 0 ? Math.round((totalTasksOnTime / totalTasks) * 100) : 0;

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
          subtitle={topPerformer ? `${topPerformer.weightedScore} pontos` : 'N/A'}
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
          value={`${onTimeRate}%`}
          subtitle="Entregas no prazo"
          icon={<Clock size={24} />}
          variant="warning"
        />
      </div>
      
      <RankingTable metrics={sortedMetrics} profilesMap={profilesMap} />
    </MainLayout>
  );
}