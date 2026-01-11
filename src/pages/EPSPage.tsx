import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { EPSView } from '@/components/eps/EPSView';

export default function EPSPage() {
  return (
    <MainLayout>
      <Header 
        title="EPS - Estrutura do Projeto" 
        subtitle="Gerencie as áreas e tarefas do projeto"
        showAddButton
        addButtonLabel="Nova Tarefa"
      />
      <EPSView />
    </MainLayout>
  );
}
