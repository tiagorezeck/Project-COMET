import { useState } from 'react';
import { MainLayout } from '@/components/layout/MainLayout';
import { Header } from '@/components/layout/Header';
import { useCompanies } from '@/integrations/supabase/hooks/companies';
import { Loader2, AlertTriangle, Mail, Plus, Calendar, Building2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CompanyForm } from '@/components/forms/CompanyForm';

export default function CompaniesPage() {
  const { data: companies, isLoading, error } = useCompanies();
  const [isCompanyFormOpen, setIsCompanyFormOpen] = useState(false);
  
  const availableCompanies = companies || [];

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
          title="Empresas" 
          subtitle="Gerencie as empresas clientes e parceiras"
          showProjectSelector={false}
        />
        <div className="text-center py-12 text-danger border border-danger/50 rounded-lg p-6 bg-danger/10 mx-auto max-w-lg">
          <AlertTriangle className="h-8 w-8 mx-auto mb-3" />
          <p className="font-semibold mb-2">Erro ao carregar empresas:</p>
          <p className="text-sm">{error.message}</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <Header 
        title="Empresas" 
        subtitle={`Gerencie as ${availableCompanies.length} empresas clientes e parceiras.`}
        showProjectSelector={false}
        showSearch={true}
        showAddButton
        addButtonLabel="Nova Empresa"
        onAddClick={() => setIsCompanyFormOpen(true)}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableCompanies.length === 0 ? (
          <div className="lg:col-span-3 text-center py-12 text-muted-foreground">
            Nenhuma empresa cadastrada. Clique em "Nova Empresa" para adicionar uma.
          </div>
        ) : (
          availableCompanies.map(company => (
            <Card key={company.id} className="glass-card animate-fade-in-up">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Building2 size={16} className="text-primary" />
                  {company.name}
                </CardTitle>
                <Badge variant="secondary" className="capitalize">Cliente</Badge>
              </CardHeader>
              <CardContent>
                <p className="text-lg font-display font-bold text-foreground mb-2">{company.name}</p>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {company.contactEmail && (
                    <p className="flex items-center gap-2">
                      <Mail size={14} />
                      {company.contactEmail}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <Calendar size={14} />
                    Membro desde: N/A
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
      
      <CompanyForm 
        open={isCompanyFormOpen} 
        onOpenChange={setIsCompanyFormOpen} 
      />
    </MainLayout>
  );
}