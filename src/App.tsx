import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { useRealtimeNotifications } from "./integrations/supabase/hooks/use-realtime-notifications";
import Index from "./pages/Index";
import EPSPage from "./pages/EPSPage";
import KanbanPage from "./pages/KanbanPage";
import GanttPage from "./pages/GanttPage";
import RankingPage from "./pages/RankingPage";
import LoginPage from "./pages/LoginPage";
import ClientsPage from "./pages/ClientsPage"; // Import new page
import ConsultantsPage from "./pages/ConsultantsPage"; // Import new page
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Component to wrap routes and use the realtime hook
const AppContent = () => {
  useRealtimeNotifications();
  
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Index />} />
      <Route path="/eps" element={<EPSPage />} />
      <Route path="/kanban" element={<KanbanPage />} />
      <Route path="/gantt" element={<GanttPage />} />
      <Route path="/ranking" element={<RankingPage />} />
      <Route path="/consultants" element={<ConsultantsPage />} /> {/* New Route */}
      <Route path="/clients" element={<ClientsPage />} /> {/* New Route */}
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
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