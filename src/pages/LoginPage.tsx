import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth, AppRole } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Rocket, Users, Shield, BarChart3, Target, TrendingUp, Mail, Lock, User, Briefcase, Building2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { toast } from "sonner";
import { useCompanies } from "@/integrations/supabase/hooks/companies";
import { useCreateCompany } from "@/integrations/supabase/mutations/companies";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
});

const signupSchema = z.object({
  nome: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  companyName: z.string().optional(),
  companyId: z.string().optional(),
}).superRefine((data, ctx) => {
  // If role is client, companyName is required
  if ((data as any).role === 'client' && (!data.companyName || data.companyName.trim().length < 2)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "O nome da empresa é obrigatório para clientes.",
      path: ['companyName'],
    });
  }
});

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn, signUp } = useAuth();
  const { data: companies, isLoading: isLoadingCompanies } = useCompanies();
  const createCompanyMutation = useCreateCompany();
  
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<AppRole>('consultant');
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  
  // Signup form
  const [signupNome, setSignupNome] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupCompanyName, setSignupCompanyName] = useState("");
  const [signupCompanyId, setSignupCompanyId] = useState("");

  const roles = [
    { 
      role: 'admin' as AppRole, 
      title: 'Administrador', 
      description: 'Visão completa e governança', 
      icon: Shield, 
      color: 'from-purple-500 to-pink-500' 
    },
    { 
      role: 'consultant' as AppRole, 
      title: 'Consultor', 
      description: 'Acesse suas metas, funil e carteira', 
      icon: Briefcase, 
      color: 'from-primary to-info' 
    },
    { 
      role: 'client' as AppRole, 
      title: 'Cliente', 
      description: 'Acompanhe o progresso do seu projeto', 
      icon: Users, 
      color: 'from-warning to-danger' 
    },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const validation = loginSchema.safeParse({
      email: loginEmail,
      password: loginPassword,
    });
    
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }
    
    setIsLoading(true);
    await signIn(loginEmail, loginPassword);
    setIsLoading(false);
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const rawData = {
      nome: signupNome,
      email: signupEmail,
      password: signupPassword,
      role: selectedRole,
      companyName: signupCompanyName,
      companyId: signupCompanyId,
    };

    const validation = signupSchema.safeParse(rawData);
    
    if (!validation.success) {
      const fieldErrors: Record<string, string> = {};
      validation.error.errors.forEach(err => {
        fieldErrors[err.path[0] as string] = err.message;
      });
      setErrors(fieldErrors);
      return;
    }
    
    setIsLoading(true);
    let finalCompanyId = signupCompanyId;

    try {
      // 1. Handle Company Creation (if role is client)
      if (selectedRole === 'client' && signupCompanyName) {
        const newCompany = await createCompanyMutation.mutateAsync({
          name: signupCompanyName,
          contactEmail: signupEmail,
        });
        finalCompanyId = newCompany.id;
      }

      // 2. Handle User Signup
      const { error } = await signUp(
        signupEmail, 
        signupPassword, 
        signupNome, 
        selectedRole, 
        finalCompanyId // Pass company ID to AuthContext for metadata
      );
      
      if (error) {
        // If signup fails, show error and stop loading
        toast.error(error);
        setIsLoading(false);
        return;
      }
      
      // If successful, show success message and switch to login tab
      toast.success("Conta criada com sucesso! Verifique seu email para confirmar sua conta.");
      
      // Switch to login tab
      const tabsList = document.querySelector('[role="tablist"]');
      if (tabsList) {
        const loginTab = tabsList.querySelector('[data-value="login"]') as HTMLButtonElement;
        if (loginTab) loginTab.click();
      }
      
    } catch (error: any) {
      // Handle errors from company creation or general signup
      toast.error(error.message || "Ocorreu um erro durante o cadastro.");
    } finally {
      setIsLoading(false);
    }
  };

  const isClientRole = selectedRole === 'client';
  const isConsultantOrAdmin = selectedRole === 'consultant' || selectedRole === 'admin';

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-info/10 rounded-full blur-3xl" />
      </div>
      
      <div className="relative z-10 w-full max-w-md">
        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-info flex items-center justify-center shadow-lg shadow-primary/30">
              <Rocket className="h-7 w-7 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold mb-2">
            Project <span className="gradient-text">COMET</span>
          </h1>
          <p className="text-muted-foreground">
            Projetos de Consultoria, Mentoria e Treinamento
          </p>
        </div>
        
        {/* Auth Card */}
        <Card className="glass-card animate-fade-in">
          <CardContent className="pt-6">
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50">
                <TabsTrigger value="login">Entrar</TabsTrigger>
                <TabsTrigger value="signup">Cadastrar</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="seu@email.com"
                        className="pl-10 bg-card-elevated border-border"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                      />
                    </div>
                    {errors.email && <p className="text-sm text-danger">{errors.email}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 bg-card-elevated border-border"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                      />
                    </div>
                    {errors.password && <p className="text-sm text-danger">{errors.password}</p>}
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Entrando...
                      </div>
                    ) : (
                      'Entrar'
                    )}
                  </Button>
                </form>
              </TabsContent>
              
              <TabsContent value="signup">
                <form onSubmit={handleSignup} className="space-y-4">
                  {/* Role Selection */}
                  <div className="space-y-2">
                    <Label>Perfil</Label>
                    <div className="grid grid-cols-3 gap-2">
                      {roles.map((item) => (
                        <button
                          key={item.role}
                          type="button"
                          onClick={() => setSelectedRole(item.role)}
                          className={cn(
                            "p-3 rounded-lg border text-center transition-all",
                            selectedRole === item.role 
                              ? "border-primary bg-primary/10 ring-1 ring-primary" 
                              : "border-border hover:border-primary/50 bg-card-elevated"
                          )}
                        >
                          <div className={cn(
                            "mx-auto h-8 w-8 rounded-lg bg-gradient-to-br flex items-center justify-center mb-1",
                            item.color
                          )}>
                            <item.icon className="h-4 w-4 text-white" />
                          </div>
                          <span className="text-xs font-medium text-foreground">{item.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-nome">Nome</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-nome"
                        type="text"
                        placeholder="Seu nome"
                        className="pl-10 bg-card-elevated border-border"
                        value={signupNome}
                        onChange={(e) => setSignupNome(e.target.value)}
                      />
                    </div>
                    {errors.nome && <p className="text-sm text-danger">{errors.nome}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="seu@email.com"
                        className="pl-10 bg-card-elevated border-border"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                      />
                    </div>
                    {errors.email && <p className="text-sm text-danger">{errors.email}</p>}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="signup-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 bg-card-elevated border-border"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                      />
                    </div>
                    {errors.password && <p className="text-sm text-danger">{errors.password}</p>}
                  </div>
                  
                  {/* Company Association Field */}
                  {isClientRole ? (
                    <div className="space-y-2">
                      <Label htmlFor="signup-company-name">Nome da Empresa (Cliente)</Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="signup-company-name"
                          type="text"
                          placeholder="Nome da sua empresa"
                          className="pl-10 bg-card-elevated border-border"
                          value={signupCompanyName}
                          onChange={(e) => setSignupCompanyName(e.target.value)}
                        />
                      </div>
                      {errors.companyName && <p className="text-sm text-danger">{errors.companyName}</p>}
                    </div>
                  ) : isConsultantOrAdmin && (
                    <div className="space-y-2">
                      <Label htmlFor="signup-company-id">Empresa Associada (Opcional)</Label>
                      <Select onValueChange={setSignupCompanyId} value={signupCompanyId}>
                        <SelectTrigger className="bg-card-elevated border-border">
                          <SelectValue placeholder={isLoadingCompanies ? "Carregando empresas..." : "Selecione a empresa"} />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          {isLoadingCompanies ? (
                            <SelectItem value="loading-companies" disabled>Carregando...</SelectItem>
                          ) : (
                            companies?.map(company => (
                              <SelectItem key={company.id} value={company.id}>
                                <div className="flex items-center gap-2">
                                  <Building2 size={14} className="text-muted-foreground" />
                                  {company.name}
                                </div>
                              </SelectItem>
                            ))
                          )}
                          {companies?.length === 0 && !isLoadingCompanies && (
                            <SelectItem value="no-companies-found" disabled>Nenhuma empresa cadastrada</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={isLoading || createCompanyMutation.isPending}
                  >
                    {(isLoading || createCompanyMutation.isPending) ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Cadastrando...
                      </div>
                    ) : (
                      'Criar Conta'
                    )}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
        
        {/* Features */}
        <div className="mt-8 grid grid-cols-4 gap-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
          {[
            { icon: BarChart3, label: 'Gestão à Vista' },
            { icon: Target, label: 'Metas' },
            { icon: TrendingUp, label: 'Performance' },
            { icon: Shield, label: 'Governança' },
          ].map((feature) => (
            <div key={feature.label} className="text-center">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-secondary mb-1">
                <feature.icon className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">{feature.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}