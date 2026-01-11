import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { GanttChart } from '@/components/gantt/GanttChart';

export default function GanttPage() {
  return (
    <MainLayout>
      <Header 
        title="Gráfico de Gantt" 
        subtitle="Visualize a linha do tempo e dependências do projeto"
        showSearch={false}
      />
      <GanttChart />
    </MainLayout>
  );
}
