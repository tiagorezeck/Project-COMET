import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { ProgressChart } from '@/components/dashboard/ProgressChart';
import { ProductivityChart } from '@/components/dashboard/ProductivityChart';
import { RecentTasks } from '@/components/dashboard/RecentTasks';
import { ProjectsOverview } from '@/components/dashboard/ProjectsOverview';
import { useAllTasks } from '@/integrations/supabase/hooks/tasks';
import { calculateDashboardStats } from '@/lib/utils';
import { 
  ListTodo, 
  PlayCircle, 
  CheckCircle2, 
  AlertTriangle, 
  Pause, 
  XCircle,
  TrendingUp,
  Loader2
} from 'lucide-react';

export default function Dashboard() {
  const { data: tasks, isLoading: isLoadingTasks } = useAllTasks();
  
  const stats = calculateDashboardStats(tasks || []);

  if (isLoadingTasks) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Header 
        title="Dashboard" 
        subtitle="Visão geral do projeto e métricas de performance"
        showSearch={false}
      />
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-6">
        <StatCard
          title="Total de Tarefas"
          value={stats.total}
          icon={<ListTodo size={24} />}
          variant="primary"
        />
        <StatCard
          title="Em Execução"
          value={stats.executing}
          icon={<PlayCircle size={24} />}
          variant="success"
          trend={{ value: 12, direction: 'up' }} 
        />
        <StatCard
          title="Concluídas"
          value={stats.completed}
          icon={<CheckCircle2 size={24} />}
          variant="info"
        />
        <StatCard
          title="Atrasadas"
          value={stats.delayed}
          icon={<AlertTriangle size={24} />}
          variant="warning"
          trend={{ value: -5, direction: 'down' }}
        />
        <StatCard
          title="Stand By"
          value={stats.standby}
          icon={<Pause size={24} />}
          variant="default"
        />
        <StatCard
          title="Canceladas"
          value={stats.cancelled + stats.failed}
          icon={<XCircle size={24} />}
          variant="danger"
        />
        <StatCard
          title="Progresso"
          value={`${stats.progress}%`}
          icon={<TrendingUp size={24} />}
          variant="primary"
          trend={{ value: 8, direction: 'up' }}
        />
      </div>
      
      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <ProgressChart stats={stats} />
        <ProductivityChart />
      </div>
      
      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentTasks />
        </div>
        <ProjectsOverview />
      </div>
    </MainLayout>
  );
}