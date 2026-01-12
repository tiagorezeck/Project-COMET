import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { useProfiles } from '@/integrations/supabase/hooks/profiles';
import { Loader2, AlertTriangle, Mail, Briefcase, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ProfileForm } from '@/components/forms/ProfileForm'; // Import ProfileForm

export default function ClientsPage() {
  const { data: profiles, isLoading, error } = useProfiles();
  const [isClientFormOpen, setIsClientFormOpen] = useState(false);
  
  const clientProfiles = profiles?.filter(p => p.role === 'client') || [];

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout>
        <Header 
          title="Clientes" 
          subtitle="Gerencie os perfis de clientes"
          showProjectSelector={false}
        />
        <div className="text-center py-12 text-danger border border-danger/50 rounded-lg p-6 bg-danger/10 mx-auto max-w-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-3" />
          <p className="font-semibold mb-2">Erro ao carregar perfis:</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Header 
        title="Clientes" 
        subtitle="Gerencie os perfis de clientes e suas informações de contato."
        showProjectSelector={false}
        showSearch={true}
        showAddButton
        addButtonLabel="Novo Cliente"
        onAddClick={() => setIsClientFormOpen(true)}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clientProfiles.length === 0 ? (
          <div className="lg:col-span-3 text-center py-12 text-muted-foreground">
            Nenhum cliente cadastrado. Clique em "Novo Cliente" para adicionar um.
          </div>
        ) : (
          clientProfiles.map(client => (
            <Card key={client.id} className="glass-card animate-fade-in-up">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Briefcase size={16} className="text-primary" />
                  {client.name}
                </CardTitle>
                <Badge variant="secondary" className="capitalize">{client.role}</Badge>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14 border-2 border-primary/30">
                    <AvatarImage src={client.avatar} alt={client.name} />
                    <AvatarFallback className="bg-primary/20 text-primary text-lg">
                      {client.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-lg font-display font-bold text-foreground">{client.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                      <Mail size={14} />
                      {client.email || 'Email não disponível'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      
      <ProfileForm 
        open={isClientFormOpen} 
        onOpenChange={setIsClientFormOpen} 
        defaultRole="client"
      />
    </MainLayout>
  );
}