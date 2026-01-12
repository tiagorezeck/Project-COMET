import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, User, Briefcase } from "lucide-react";
import { useCreateNewUser } from "@/integrations/supabase/mutations/profiles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AppRole } from "@/contexts/AuthContext";

const clientFormSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("Email inválido."),
  role: z.enum(['client', 'consultant', 'admin'], { required_error: "O perfil é obrigatório." }),
});

type ClientFormValues = z.infer<typeof clientFormSchema>;

interface ClientFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ClientForm({ open, onOpenChange }: ClientFormProps) {
  const createNewUserMutation = useCreateNewUser();

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: 'client', // Default to client when opened from ClientsPage
    },
  });

  const onSubmit = async (values: ClientFormValues) => {
    await createNewUserMutation.mutateAsync(values);
    
    if (!createNewUserMutation.isError) {
      form.reset();
      onOpenChange(false);
    }
  };
  
  const roles = [
    { role: 'client' as AppRole, label: 'Cliente', icon: Briefcase },
    { role: 'consultant' as AppRole, label: 'Consultor', icon: User },
    { role: 'admin' as AppRole, label: 'Administrador', icon: User },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">Cadastrar Novo Usuário</DialogTitle>
          <DialogDescription>
            Crie uma conta para um novo cliente, consultor ou administrador. Uma senha temporária será gerada.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do Cliente/Consultor" {...field} className="bg-card-elevated border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="email@exemplo.com" {...field} className="bg-card-elevated border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Perfil (Role)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-card-elevated border-border">
                        <SelectValue placeholder="Selecione o perfil" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-border">
                      {roles.map(r => (
                        <SelectItem key={r.role} value={r.role}>
                          <div className="flex items-center gap-2">
                            <r.icon size={14} className="text-muted-foreground" />
                            {r.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={createNewUserMutation.isPending}
            >
              {createNewUserMutation.isPending && <Loader2 size={18} className="animate-spin" />}
              {createNewUserMutation.isPending ? "Cadastrando..." : "Cadastrar Usuário"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}