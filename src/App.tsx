import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Index from "./pages/Index";
import EPSPage from "./pages/EPSPage";
import KanbanPage from "./pages/KanbanPage";
import GanttPage from "./pages/GanttPage";
import RankingPage from "./pages/RankingPage";
import ClientsPage from "./pages/ClientsPage";
import ConsultantsPage from "./pages/ConsultantsPage";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import { Loader2 } from 'lucide-react';

const queryClient = new QueryClient();

// Component to wrap routes and use the realtime hook
const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes */}
      {isAuthenticated ? (
        <>
          <Route path="/" element={<Index />} />
          <Route path="/eps" element={<EPSPage />} />
          <Route path="/kanban" element={<KanbanPage />} />
          <Route path="/gantt" element={<GanttPage />} />
          <Route path="/ranking" element={<RankingPage />} />
          <Route path="/consultants" element={<ConsultantsPage />} />
          <Route path="/clients" element={<ClientsPage />} />
        </>
      ) : (
        // If not authenticated, redirect all main paths to login
        <Route path="/" element={<Navigate to="/login" replace />} />
      )}
      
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