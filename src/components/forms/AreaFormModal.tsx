import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useCreateArea, useUpdateArea } from "@/integrations/supabase/mutations/projects";
import { Area } from "@/types/project";

const areaSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
  description: z.string().optional(),
});

type AreaFormValues = z.infer<typeof areaSchema>;

interface AreaFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  initialArea?: Area | null;
}

export function AreaFormModal({ open, onOpenChange, projectId, initialArea }: AreaFormModalProps) {
  const isEditing = !!initialArea;
  const createAreaMutation = useCreateArea();
  const updateAreaMutation = useUpdateArea();

  const defaultValues = initialArea ? {
    name: initialArea.name,
    description: initialArea.description,
  } : {
    name: "",
    description: "",
  };

  const form = useForm<AreaFormValues>({
    resolver: zodResolver(areaSchema),
    defaultValues: defaultValues,
    values: defaultValues, // Ensure form resets correctly when initialArea changes
  });

  const onSubmit = async (values: AreaFormValues) => {
    if (isEditing && initialArea) {
      await updateAreaMutation.mutateAsync({
        id: initialArea.id,
        name: values.name,
        description: values.description || '',
      });
    } else {
      await createAreaMutation.mutateAsync({
        ...values,
        projectId: projectId,
      });
    }
    
    if (!createAreaMutation.isError && !updateAreaMutation.isError) {
      form.reset(defaultValues);
      onOpenChange(false);
    }
  };
  
  const isPending = createAreaMutation.isPending || updateAreaMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">{isEditing ? "Editar Área" : "Criar Nova Área"}</DialogTitle>
          <DialogDescription>
            {isEditing ? `Atualize os detalhes da área: ${initialArea?.name}` : "Defina uma nova área de trabalho dentro do projeto."}
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Área</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Fase 1 - Planejamento" {...field} className="bg-card-elevated border-border" />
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
                    <Textarea placeholder="Objetivos e escopo desta área..." {...field} className="bg-card-elevated border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={isPending}
            >
              {isPending && <Loader2 size={18} className="animate-spin" />}
              {isEditing ? (isPending ? "Atualizando..." : "Salvar Alterações") : (isPending ? "Criando..." : "Criar Área")}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}