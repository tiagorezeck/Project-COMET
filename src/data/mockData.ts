import { User, Client, Project, Area, Task, KanbanColumn, ProductivityMetrics, DashboardStats } from '@/types/project';

// Mock Users
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'Carlos Silva',
    email: 'carlos@comet.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carlos',
    role: 'admin',
    position: 'Administrador'
  },
  {
    id: 'u2',
    name: 'Ana Rodrigues',
    email: 'ana@comet.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana',
    role: 'consultant',
    position: 'Consultora Sênior'
  },
  {
    id: 'u3',
    name: 'Pedro Santos',
    email: 'pedro@cliente.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pedro',
    role: 'client',
    position: 'Gerente de Projetos'
  },
  {
    id: 'u4',
    name: 'Maria Costa',
    email: 'maria@comet.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    role: 'consultant',
    position: 'Consultora'
  },
  {
    id: 'u5',
    name: 'Lucas Oliveira',
    email: 'lucas@cliente.com',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lucas',
    role: 'client',
    position: 'Analista'
  }
];

// Mock Clients
export const mockClients: Client[] = [
  {
    id: 'c1',
    name: 'TechCorp Brasil',
    logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=TechCorp',
    consultantIds: ['u2']
  },
  {
    id: 'c2',
    name: 'Indústria Alpha',
    logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=Alpha',
    consultantIds: ['u2', 'u4']
  },
  {
    id: 'c3',
    name: 'Varejo Plus',
    logo: 'https://api.dicebear.com/7.x/shapes/svg?seed=Varejo',
    consultantIds: ['u4']
  }
];

// Mock Kanban Columns
export const mockKanbanColumns: KanbanColumn[] = [
  { id: 'backlog', title: 'Backlog', order: 0, color: '#64748b' },
  { id: 'todo', title: 'A Fazer', order: 1, color: '#8b5cf6' },
  { id: 'in-progress', title: 'Em Execução', order: 2, color: '#06b6d4' },
  { id: 'review', title: 'Em Revisão', order: 3, color: '#f59e0b' },
  { id: 'done', title: 'Concluído', order: 4, color: '#22c55e' }
];

// Mock Tasks
export const mockTasks: Task[] = [
  {
    id: 't1',
    areaId: 'a1',
    title: 'Mapeamento de Processos AS-IS',
    description: 'Realizar o mapeamento completo dos processos atuais',
    what: 'Mapear todos os processos atuais da área de operações',
    why: 'Para identificar gargalos e oportunidades de melhoria',
    where: 'Área de operações da TechCorp',
    when: '15/01/2026',
    who: 'Ana Rodrigues',
    how: 'Através de entrevistas e observação direta',
    howMuch: 'R$ 15.000,00',
    leaderId: 'u2',
    teamIds: ['u3', 'u5'],
    status: 'executing',
    criticality: 'high',
    startDate: '2026-01-05',
    endDate: '2026-01-20',
    dependsOn: [],
    allowParallel: true,
    progress: 65,
    subtasks: [
      { id: 'st1', title: 'Entrevistar stakeholders', completed: true, order: 0 },
      { id: 'st2', title: 'Documentar fluxos atuais', completed: true, order: 1 },
      { id: 'st3', title: 'Identificar pontos críticos', completed: false, order: 2 },
      { id: 'st4', title: 'Validar com gestores', completed: false, order: 3 }
    ],
    kanbanColumn: 'in-progress',
    order: 0
  },
  {
    id: 't2',
    areaId: 'a1',
    title: 'Análise de Gaps',
    description: 'Identificar diferenças entre estado atual e desejado',
    what: 'Analisar gaps entre processos atuais e melhores práticas',
    why: 'Para criar plano de ação direcionado',
    where: 'Escritório central',
    when: '25/01/2026',
    who: 'Maria Costa',
    how: 'Análise comparativa com benchmarks',
    howMuch: 'R$ 8.000,00',
    leaderId: 'u4',
    teamIds: ['u2'],
    status: 'pending',
    criticality: 'normal',
    startDate: '2026-01-21',
    endDate: '2026-01-30',
    dependsOn: ['t1'],
    allowParallel: false,
    progress: 0,
    subtasks: [
      { id: 'st5', title: 'Coletar benchmarks', completed: false, order: 0 },
      { id: 'st6', title: 'Comparar processos', completed: false, order: 1 },
      { id: 'st7', title: 'Documentar gaps', completed: false, order: 2 }
    ],
    kanbanColumn: 'todo',
    order: 1
  },
  {
    id: 't3',
    areaId: 'a1',
    title: 'Definição de KPIs',
    description: 'Estabelecer indicadores de performance',
    what: 'Definir KPIs para monitoramento',
    why: 'Para medir evolução e resultados',
    where: 'Todas as áreas impactadas',
    when: '05/02/2026',
    who: 'Ana Rodrigues',
    how: 'Workshop com liderança',
    howMuch: 'R$ 5.000,00',
    leaderId: 'u2',
    teamIds: ['u3'],
    status: 'delayed',
    criticality: 'urgent',
    startDate: '2026-01-10',
    endDate: '2026-01-15',
    dependsOn: [],
    allowParallel: true,
    progress: 30,
    subtasks: [
      { id: 'st8', title: 'Levantar métricas atuais', completed: true, order: 0 },
      { id: 'st9', title: 'Propor novos KPIs', completed: false, order: 1 },
      { id: 'st10', title: 'Validar com diretoria', completed: false, order: 2 }
    ],
    kanbanColumn: 'in-progress',
    order: 2
  },
  {
    id: 't4',
    areaId: 'a2',
    title: 'Implementação de Automação',
    description: 'Automatizar processos repetitivos identificados',
    what: 'Implementar RPA nos processos mapeados',
    why: 'Para reduzir tempo e erros operacionais',
    where: 'Centro de serviços compartilhados',
    when: '28/02/2026',
    who: 'Pedro Santos',
    how: 'Desenvolvimento de bots e integrações',
    howMuch: 'R$ 45.000,00',
    leaderId: 'u3',
    teamIds: ['u5'],
    status: 'standby',
    criticality: 'high',
    startDate: '2026-02-01',
    endDate: '2026-02-28',
    dependsOn: ['t1', 't2'],
    allowParallel: false,
    progress: 0,
    subtasks: [
      { id: 'st11', title: 'Desenvolver protótipo', completed: false, order: 0 },
      { id: 'st12', title: 'Testar em ambiente controlado', completed: false, order: 1 },
      { id: 'st13', title: 'Rollout produção', completed: false, order: 2 }
    ],
    kanbanColumn: 'backlog',
    order: 0
  },
  {
    id: 't5',
    areaId: 'a2',
    title: 'Treinamento da Equipe',
    description: 'Capacitar equipe nas novas ferramentas',
    what: 'Treinar colaboradores nos novos processos',
    why: 'Para garantir adoção das melhorias',
    where: 'Sala de treinamento corporativa',
    when: '15/03/2026',
    who: 'Maria Costa',
    how: 'Workshops práticos e e-learning',
    howMuch: 'R$ 12.000,00',
    leaderId: 'u4',
    teamIds: ['u2', 'u3'],
    status: 'completed',
    criticality: 'normal',
    startDate: '2025-12-01',
    endDate: '2025-12-15',
    dependsOn: [],
    allowParallel: true,
    progress: 100,
    subtasks: [
      { id: 'st14', title: 'Preparar material', completed: true, order: 0 },
      { id: 'st15', title: 'Agendar turmas', completed: true, order: 1 },
      { id: 'st16', title: 'Aplicar treinamento', completed: true, order: 2 },
      { id: 'st17', title: 'Avaliar aprendizado', completed: true, order: 3 }
    ],
    kanbanColumn: 'done',
    order: 1
  }
];

// Mock Areas
export const mockAreas: Area[] = [
  {
    id: 'a1',
    name: 'Diagnóstico e Análise',
    projectId: 'p1',
    tasks: mockTasks.filter(t => t.areaId === 'a1'),
    order: 0
  },
  {
    id: 'a2',
    name: 'Implementação',
    projectId: 'p1',
    tasks: mockTasks.filter(t => t.areaId === 'a2'),
    order: 1
  }
];

// Mock Projects
export const mockProjects: Project[] = [
  {
    id: 'p1',
    name: 'Transformação Digital TechCorp',
    description: 'Projeto de transformação digital completa da TechCorp Brasil',
    clientId: 'c1',
    startDate: '2026-01-01',
    endDate: '2026-06-30',
    progress: 42,
    status: 'executing',
    areas: mockAreas
  },
  {
    id: 'p2',
    name: 'Otimização Industrial Alpha',
    description: 'Melhoria de processos industriais da Indústria Alpha',
    clientId: 'c2',
    startDate: '2026-02-01',
    endDate: '2026-08-31',
    progress: 15,
    status: 'executing',
    areas: []
  },
  {
    id: 'p3',
    name: 'Reestruturação Varejo Plus',
    description: 'Reestruturação operacional do Varejo Plus',
    clientId: 'c3',
    startDate: '2025-11-01',
    endDate: '2026-03-31',
    progress: 78,
    status: 'executing',
    areas: []
  }
];

// Mock Productivity Metrics
export const mockProductivityMetrics: ProductivityMetrics[] = [
  {
    userId: 'u2',
    tasksCompleted: 45,
    tasksOnTime: 42,
    tasksDelayed: 3,
    timeSaved: 35,
    weightedScore: 890
  },
  {
    userId: 'u4',
    tasksCompleted: 38,
    tasksOnTime: 35,
    tasksDelayed: 3,
    timeSaved: 28,
    weightedScore: 720
  },
  {
    userId: 'u3',
    tasksCompleted: 22,
    tasksOnTime: 18,
    tasksDelayed: 4,
    timeSaved: 15,
    weightedScore: 410
  },
  {
    userId: 'u5',
    tasksCompleted: 18,
    tasksOnTime: 17,
    tasksDelayed: 1,
    timeSaved: 42,
    weightedScore: 380
  }
];

// Dashboard Stats
export const mockDashboardStats: DashboardStats = {
  total: 48,
  pending: 12,
  executing: 18,
  completed: 8,
  delayed: 5,
  standby: 3,
  cancelled: 1,
  failed: 1,
  progress: 42
};

// Current User (for demo - Admin view)
export const currentUser: User = mockUsers[0];
