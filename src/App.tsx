import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Index from "./pages/Index";
import EPSPage from "./pages/EPSPage";
import KanbanPage from "./pages/KanbanPage";
import GanttPage from "./pages/GanttPage";
import RankingPage from "./pages/RankingPage";
import ClientsPage from "./pages/ClientsPage";
import ConsultantsPage from "./pages/ConsultantsPage";
import CompaniesPage from "./pages/CompaniesPage"; // Import CompaniesPage
import NotFound from "./pages/NotFound";
import { Loader2 } from 'lucide-react';

const queryClient = new QueryClient();

// Component to wrap routes and use the realtime hook
const AppContent = () => {
  // We still use useAuth to ensure context is available, but we ignore isAuthenticated/loading for routing
  const { loading } = useAuth(); 

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  // All routes are now accessible directly
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/eps" element={<EPSPage />} />
      <Route path="/kanban" element={<KanbanPage />} />
      <Route path="/gantt" element={<GanttPage />} />
      <Route path="/ranking" element={<RankingPage />} />
      <Route path="/consultants" element={<ConsultantsPage />} />
      <Route path="/clients" element={<ClientsPage />} />
      <Route path="/companies" element={<CompaniesPage />} /> {/* New Route */}
      
      {/* Catch-all route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;