import { useState, useMemo } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/dashboard/StatCard';
import { ProgressChart } from '@/components/dashboard/ProgressChart';
import { ProductivityChart } from '@/components/dashboard/ProductivityChart';
import { RecentTasks } from '@/components/dashboard/RecentTasks';
import { ProjectsOverview } from '@/components/dashboard/ProjectsOverview';
import { useProjects } from '@/integrations/supabase/hooks/projects'; // Use useProjects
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
  const { data: projects, isLoading: isLoadingProjects } = useProjects();
  
  // State to manage which project is currently selected/viewed
  const [selectedProjectId, setSelectedProjectId] = useState<string | undefined>(undefined);

  // Update selectedProjectId when projects load or change
  useState(() => {
    if (projects && projects.length > 0 && !selectedProjectId) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);
  
  const selectedProject = projects?.find(p => p.id === selectedProjectId);

  // Calculate tasks based on selection
  const tasks = useMemo(() => {
    if (!projects) return [];
    
    if (selectedProject) {
      // Tasks for the selected project
      return selectedProject.areas.flatMap(area => area.tasks);
    }
    
    // If no project is selected (or if we want a global view), flatten all tasks
    return projects.flatMap(project => project.areas.flatMap(area => area.tasks));
  }, [projects, selectedProject]);
  
  const stats = calculateDashboardStats(tasks || []);

  if (isLoadingProjects) {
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
        subtitle={selectedProject ? `Visão geral do projeto: ${selectedProject.name}` : "Visão geral global e métricas de performance"}
        showSearch={false}
        showProjectSelector={true}
        currentProjectId={selectedProjectId}
        onProjectChange={setSelectedProjectId}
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
          {/* Pass filtered tasks to RecentTasks if needed, but for now, we keep it simple */}
          <RecentTasks /> 
        </div>
        <ProjectsOverview />
      </div>
    </MainLayout>
  );
}