import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, Building2 } from "lucide-react";
import { useCreateCompany } from "@/integrations/supabase/mutations/companies";

const companySchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres."),
  contactEmail: z.string().email("Email inválido.").optional().or(z.literal('')),
});

type CompanyFormValues = z.infer<typeof companySchema>;

interface CompanyFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CompanyForm({ open, onOpenChange }: CompanyFormProps) {
  const createCompanyMutation = useCreateCompany();

  const form = useForm<CompanyFormValues>({
    resolver: zodResolver(companySchema),
    defaultValues: {
      name: "",
      contactEmail: "",
    },
  });

  const onSubmit = async (values: CompanyFormValues) => {
    await createCompanyMutation.mutateAsync({
      name: values.name,
      contactEmail: values.contactEmail || undefined,
    });
    
    if (!createCompanyMutation.isError) {
      form.reset();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">Cadastrar Nova Empresa</DialogTitle>
          <DialogDescription>
            Registre uma nova empresa cliente ou parceira.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome da Empresa</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Ex: Tech Solutions S.A." {...field} className="pl-10 bg-card-elevated border-border" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="contactEmail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email de Contato (Opcional)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input type="email" placeholder="contato@empresa.com" {...field} className="pl-10 bg-card-elevated border-border" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={createCompanyMutation.isPending}
            >
              {createCompanyMutation.isPending && <Loader2 size={18} className="animate-spin" />}
              {createCompanyMutation.isPending ? "Cadastrando..." : "Cadastrar Empresa"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}