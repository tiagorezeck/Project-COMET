import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Loader2, Zap, User, Folder } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { useProfiles } from "@/integrations/supabase/hooks/profiles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Criticality, Task } from "@/types/project";
import { useCreateTask, useUpdateTask } from "@/integrations/supabase/mutations/tasks";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAllAreas } from "@/integrations/supabase/hooks/areas"; // Import hook for areas

const criticalityOptions: { value: Criticality, label: string }[] = [
  { value: 'urgent', label: 'Urgente' },
  { value: 'high', label: 'Alta' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Baixa' },
];

const taskSchema = z.object({
  title: z.string().min(3, "O título deve ter pelo menos 3 caracteres."),
  description: z.string().optional(),
  leaderId: z.string().uuid("Selecione um líder válido."),
  criticality: z.enum(['urgent', 'high', 'normal', 'low'], { required_error: "A criticidade é obrigatória." }),
  startDate: z.date({ required_error: "Data de início é obrigatória." }),
  endDate: z.date({ required_error: "Data final é obrigatória." }),
  areaId: z.string().uuid("A área é obrigatória."), // Make areaId mandatory in schema
  
  // 5W2H Fields
  what: z.string().optional(),
  why: z.string().optional(),
  where: z.string().optional(),
  when: z.string().optional(),
  who: z.string().optional(),
  how: z.string().optional(),
  howMuch: z.string().optional(),
}).refine(data => data.endDate >= data.startDate, {
  message: "A data final deve ser igual ou posterior à data de início.",
  path: ["endDate"],
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Optional task data for editing
  initialTask?: Task | null; 
  // areaId and areaName are now optional, used for pre-filling when coming from EPS
  areaId?: string; 
  areaName?: string;
}

// Helper to generate default values from initialTask or props
const generateDefaultValues = (initialTask: Task | null | undefined, defaultAreaId: string | undefined) => {
  if (initialTask) {
    return {
      title: initialTask.title,
      description: initialTask.description,
      leaderId: initialTask.leaderId,
      criticality: initialTask.criticality,
      startDate: parseISO(initialTask.startDate),
      endDate: parseISO(initialTask.endDate),
      areaId: initialTask.areaId,
      what: initialTask.what || "",
      why: initialTask.why || "",
      where: initialTask.where || "",
      when: initialTask.when || "",
      who: initialTask.who || "",
      how: initialTask.how || "",
      howMuch: initialTask.howMuch || "",
    };
  }
  
  return {
    title: "",
    description: "",
    leaderId: "",
    criticality: 'normal' as Criticality,
    startDate: undefined,
    endDate: undefined,
    areaId: defaultAreaId || "",
    what: "", why: "", where: "", when: "", who: "", how: "", howMuch: "",
  };
};


export function TaskForm({ open, onOpenChange, initialTask, areaId: defaultAreaId, areaName: defaultAreaName }: TaskFormProps) {
  const isEditing = !!initialTask;
  const { data: profiles, isLoading: isLoadingProfiles } = useProfiles();
  const { data: allAreas, isLoading: isLoadingAreas } = useAllAreas();
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();

  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: generateDefaultValues(initialTask, defaultAreaId),
  });
  
  // Effect to reset form values when the task being edited changes
  useEffect(() => {
    if (open) {
      form.reset(generateDefaultValues(initialTask, defaultAreaId));
    }
  }, [open, initialTask, defaultAreaId, form.reset]);


  const onSubmit = async (values: TaskFormValues) => {
    const formattedValues = {
      ...values,
      startDate: format(values.startDate, 'yyyy-MM-dd'),
      endDate: format(values.endDate, 'yyyy-MM-dd'),
      areaId: values.areaId,
    };
    
    if (isEditing && initialTask) {
      await updateTaskMutation.mutateAsync({
        id: initialTask.id,
        ...formattedValues,
      });
    } else {
      await createTaskMutation.mutateAsync(formattedValues);
    }
    
    if (!createTaskMutation.isError && !updateTaskMutation.isError) {
      // We rely on the useEffect hook to reset the form when the modal closes (open changes to false)
      onOpenChange(false);
    }
  };
  
  const leaderProfiles = profiles?.filter(p => p.role === 'consultant' || p.role === 'admin') || [];
  const areas = allAreas || [];
  const isAreaSelectionRequired = !defaultAreaId && !isEditing;
  const isPending = createTaskMutation.isPending || updateTaskMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">
            {isEditing ? `Editar Tarefa: ${initialTask?.title}` : (defaultAreaName ? `Nova Tarefa em: ${defaultAreaName}` : "Criar Nova Tarefa")}
          </DialogTitle>
          <DialogDescription>
            {isEditing ? "Atualize os detalhes da tarefa." : "Defina os detalhes e o responsável pela execução da tarefa."}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <Tabs defaultValue="basic">
              <TabsList className="grid w-full grid-cols-2 bg-muted/50">
                <TabsTrigger value="basic">Detalhes Básicos</TabsTrigger>
                <TabsTrigger value="5w2h">5W2H (Opcional)</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="space-y-4 pt-4">
                {(isAreaSelectionRequired || isEditing) && (
                  <FormField
                    control={form.control}
                    name="areaId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Área de Destino</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-card-elevated border-border">
                              <SelectValue placeholder="Selecione a área do projeto" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-border">
                            {isLoadingAreas ? (
                              <SelectItem value="loading" disabled>Carregando áreas...</SelectItem>
                            ) : areas.length === 0 ? (
                              <SelectItem value="no-areas" disabled>Nenhuma área encontrada</SelectItem>
                            ) : (
                              areas.map(area => (
                                <SelectItem key={area.id} value={area.id}>
                                  <div className="flex items-center gap-2">
                                    <Folder size={14} className="text-muted-foreground" />
                                    {area.name}
                                  </div>
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título da Tarefa</FormLabel>
                      <FormControl>
                        <Input placeholder="Ex: Desenvolver módulo de relatórios" {...field} className="bg-card-elevated border-border" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Detalhes e requisitos da tarefa..." {...field} className="bg-card-elevated border-border" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="leaderId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Líder Responsável</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-card-elevated border-border">
                              <SelectValue placeholder="Selecione o líder" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-border">
                            {isLoadingProfiles ? (
                              <SelectItem value="loading" disabled>Carregando perfis...</SelectItem>
                            ) : leaderProfiles.length === 0 ? (
                              <SelectItem value="no-leaders" disabled>Nenhum líder encontrado</SelectItem>
                            ) : (
                              leaderProfiles.map(leader => (
                                <SelectItem key={leader.id} value={leader.id}>
                                  <div className="flex items-center gap-2">
                                    <User size={14} className="text-muted-foreground" />
                                    {leader.name}
                                  </div>
                                </SelectItem>
                              ))
                            )}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="criticality"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Criticidade</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-card-elevated border-border">
                              <SelectValue placeholder="Selecione a criticidade" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="bg-card border-border">
                            {criticalityOptions.map(option => (
                              <SelectItem key={option.value} value={option.value}>
                                <div className="flex items-center gap-2">
                                  <Zap size={14} className={cn(
                                    option.value === 'urgent' && 'text-critical-urgent',
                                    option.value === 'high' && 'text-critical-high',
                                    option.value === 'normal' && 'text-critical-normal',
                                    option.value === 'low' && 'text-critical-low',
                                  )} />
                                  {option.label}
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Data de Início</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal bg-card-elevated border-border",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Selecione a data</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <FormLabel>Data Final</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "w-full pl-3 text-left font-normal bg-card-elevated border-border",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "PPP")
                                ) : (
                                  <span>Selecione a data</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="5w2h" className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField name="what" render={({ field }) => (
                    <FormItem>
                      <FormLabel>O Quê (What)</FormLabel>
                      <FormControl><Input placeholder="O que será feito?" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="why" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Por Quê (Why)</FormLabel>
                      <FormControl><Input placeholder="Por que isso é importante?" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="where" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Onde (Where)</FormLabel>
                      <FormControl><Input placeholder="Onde será implementado?" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="when" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quando (When)</FormLabel>
                      <FormControl><Input placeholder="Quando será entregue? (Data/Prazo)" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="who" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quem (Who)</FormLabel>
                      <FormControl><Input placeholder="Quem fará isso? (Equipe/Pessoa)" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="how" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Como (How)</FormLabel>
                      <FormControl><Input placeholder="Como será feito? (Método)" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField name="howMuch" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quanto (How Much)</FormLabel>
                      <FormControl><Input placeholder="Custo ou esforço estimado" {...field} className="bg-card-elevated border-border" /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
              </TabsContent>
            </Tabs>

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={isPending}
            >
              {isPending && <Loader2 size={18} className="animate-spin" />}
              {isEditing ? (isPending ? "Atualizando..." : "Salvar Alterações") : (isPending ? "Criando Tarefa..." : "Criar Tarefa")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}