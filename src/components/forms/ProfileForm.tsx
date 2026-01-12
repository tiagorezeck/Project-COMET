import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Loader2, Mail, User, Briefcase, CalendarIcon, Phone, Building2 } from "lucide-react";
import { useCreateClientProfile } from "@/integrations/supabase/mutations/client-profiles";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRole } from "@/types/project";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useCompanies } from "@/integrations/supabase/hooks/companies"; // Import useCompanies

const profileFormSchema = z.object({
  name: z.string().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.string().email("Email inválido."),
  role: z.enum(['client', 'consultant', 'admin'], { required_error: "O perfil é obrigatório." }),
  position: z.string().min(2, "O cargo é obrigatório."),
  dateOfBirth: z.date().optional(),
  whatsapp: z.string().optional(),
  companyId: z.string().optional(), // New field
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

interface ProfileFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultRole?: UserRole;
}

export function ProfileForm({ open, onOpenChange, defaultRole = 'client' }: ProfileFormProps) {
  const createProfileMutation = useCreateClientProfile();
  const { data: companies, isLoading: isLoadingCompanies } = useCompanies();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      email: "",
      role: defaultRole,
      position: "",
      dateOfBirth: undefined,
      whatsapp: "",
      companyId: "",
    },
  });

  const onSubmit = async (values: ProfileFormValues) => {
    const formattedValues = {
      ...values,
      dateOfBirth: values.dateOfBirth ? format(values.dateOfBirth, 'yyyy-MM-dd') : undefined,
      // Ensure companyId is passed as string or undefined
      companyId: values.companyId || undefined,
    };
    
    await createProfileMutation.mutateAsync(formattedValues);
    
    if (!createProfileMutation.isError) {
      form.reset();
      onOpenChange(false);
    }
  };
  
  const roles = [
    { role: 'client' as UserRole, label: 'Cliente', icon: Briefcase },
    { role: 'consultant' as UserRole, label: 'Consultor', icon: User },
    { role: 'admin' as UserRole, label: 'Administrador', icon: User },
  ];
  
  const availableCompanies = companies || [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glass-card">
        <DialogHeader>
          <DialogTitle className="font-display">Cadastrar Novo Perfil</DialogTitle>
          <DialogDescription>
            Crie um novo perfil de contato (Cliente, Consultor ou Administrador).
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do Contato" {...field} className="bg-card-elevated border-border" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cargo na Empresa</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Líder de Projeto, Analista" {...field} className="bg-card-elevated border-border" />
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
              name="companyId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Empresa Associada (Opcional)</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger className="bg-card-elevated border-border">
                        <SelectValue placeholder={isLoadingCompanies ? "Carregando empresas..." : "Selecione a empresa"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent className="bg-card border-border">
                      {isLoadingCompanies ? (
                        <SelectItem value="loading" disabled>Carregando empresas...</SelectItem>
                      ) : availableCompanies.length === 0 ? (
                        <SelectItem value="no-companies" disabled>Nenhuma empresa cadastrada</SelectItem>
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
            
            <FormField
              control={form.control}
              name="whatsapp"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>WhatsApp (Opcional)</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="(99) 99999-9999" {...field} className="pl-10 bg-card-elevated border-border" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="dateOfBirth"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Data de Nascimento (Opcional)</FormLabel>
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

            <Button 
              type="submit" 
              className="w-full gap-2"
              disabled={createProfileMutation.isPending}
            >
              {createProfileMutation.isPending && <Loader2 size={18} className="animate-spin" />}
              {createProfileMutation.isPending ? "Cadastrando..." : "Cadastrar Perfil"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}