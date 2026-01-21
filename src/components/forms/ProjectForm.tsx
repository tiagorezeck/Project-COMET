import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CalendarIcon, Loader2, Building2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";
import { useCreateProject, useUpdateProject } from "@/integrations/supabase/mutations/projects";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCompanies } from "@/integrations/supabase/hooks/companies";
import { Project } from "@/types/project";

const projectSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
  description: z.string().optional(),
  companyId: z.string().uuid("Selecione uma empresa válida."),
  startDate: z.date({ required_error: "Data de início é obrigatória." }),
  endDate: z.date({ required_error: "Data final é obrigatória." }),
}).refine(data => data.endDate >= data.startDate, {
  message: "A data final deve ser igual ou posterior à data de início.",
  path: ["endDate"],
});

type ProjectFormValues = z.infer<typeof projectSchema>;

interface ProjectFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialProject?: Project | null; // New prop for editing
}

// Helper to generate default values
const generateDefaultValues = (initialProject: Project | null | undefined) => {
  if (initialProject) {
    return {
      name: initialProject.name,
      description: initialProject.description,
      companyId: initialProject.companyId,
      startDate: parseISO(initialProject.startDate),
      endDate: parseISO(initialProject.endDate),
    };
  }
  
  return {
    name: "",
    description: "",
    companyId: "",
    startDate: undefined,
    endDate: undefined,
  };
};

export function ProjectForm({ open, onOpenChange, initialProject }: ProjectFormProps) {
  const isEditing = !!initialProject;
  const { data: companies, isLoading: isLoadingCompanies } = useCompanies();
  const createProjectMutation = useCreateProject();
  const updateProjectMutation = useUpdateProject();

  const defaultValues = generateDefaultValues(initialProject);

  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: defaultValues,
  });
  
  // Effect to reset form values when the project being edited changes
  useEffect(() => {
    if (open) {
      form.reset(generateDefaultValues(initialProject));
    }
  }, [open, initialProject, form.reset]);


  const onSubmit = async (values: ProjectFormValues) => {
    const formattedValues = {
      ...values,
      startDate: format(values.startDate, 'yyyy-MM-dd'),
      endDate: format(values.endDate, 'yyyy-MM-dd'),
    };
    
    if (isEditing && initialProject) {
      await updateProjectMutation.mutateAsync({
        id: initialProject.id,
        ...formattedValues,
      });
    } else {
      await createProjectMutation.mutateAsync(formattedValues);
    }
    
    if (!createProjectMutation.isError && !updateProjectMutation.isError) {
      onOpenChange(false);
    }
  };
  
  const availableCompanies = companies || [];
  const isPending = createProjectMutation.isPending || updateProjectMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">{isEditing ? "Editar Projeto" : "Criar Novo Projeto"}</DialogTitle>
          <DialogDescription>
            {isEditing ? `Atualize os detalhes do projeto: ${initialProject?.name}` : "Preencha os detalhes para iniciar um novo projeto."}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Projeto</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Implementação de ERP" {...field} className="bg-card-elevated border-border" />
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
                    <Textarea placeholder="Breve descrição do escopo..." {...field} className="bg-card-elevated border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="companyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Empresa Cliente</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-card-elevated border-border">
                        <SelectValue placeholder="Selecione a empresa cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-border">
                      {isLoadingCompanies ? (
                        <SelectItem value="loading" disabled>Carregando empresas...</SelectItem>
                      ) : availableCompanies.length === 0 ? (
                        <SelectItem value="no-companies" disabled>Nenhuma empresa encontrada</SelectItem>
                      ) : (
                        availableCompanies.map(company => (
                          <SelectItem key={company.id} value={company.id}>
                            <div className="flex items-center gap-2">
                              <Building2 size={14} className="text-muted-foreground" />
                              {company.name}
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

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={isPending}
            >
              {isPending && <Loader2 size={18} className="animate-spin" />}
              {isEditing ? (isPending ? "Atualizando..." : "Salvar Alterações") : (isPending ? "Criando..." : "Criar Projeto")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}