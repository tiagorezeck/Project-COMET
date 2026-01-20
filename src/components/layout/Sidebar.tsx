import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  FolderKanban, 
  ListTree, 
  GanttChart, 
  Trophy, 
  Settings, 
  Users, 
  Building2,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { NotificationBell } from './NotificationBell';

interface NavItem {
  icon: React.ElementType;
  label: string;
  path: string;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: ListTree, label: 'EPS', path: '/eps' },
  { icon: FolderKanban, label: 'Kanban', path: '/kanban' },
  { icon: GanttChart, label: 'Gantt', path: '/gantt' },
  { icon: Trophy, label: 'Ranking', path: '/ranking' },
];

const adminNavItems: NavItem[] = [
  { icon: Building2, label: 'Empresas', path: '/companies' }, // Added Companies link
  { icon: Users, label: 'Consultores', path: '/consultants' },
  { icon: Building2, label: 'Clientes', path: '/clients' },
  { icon: Settings, label: 'Configurações', path: '/settings' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { signOut, user, isAuthenticated } = useAuth(); 
  
  // Use the authenticated user object
  const activeUser = user; 

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };
  
  // If not authenticated or user data is still loading/missing, render nothing or a minimal state
  if (!isAuthenticated || !activeUser) {
    // The MainLayout should handle the absence of the sidebar if not authenticated, 
    // but if we are inside MainLayout, we assume authentication is in progress or failed.
    // Since App.tsx protects routes, this component should only render if isAuthenticated is true.
    return null; 
  }

  // Generate a simple avatar fallback text
  const avatarFallback = activeUser.name.split(' ').map(n => n[0]).join('');

  return (
    <aside 
      className={cn(
        "fixed left-0 top-0 h-screen flex flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300 z-50",
        collapsed ? "w-20" : "w-64"
      )}
      style={{ background: 'var(--gradient-sidebar)' }}
    >
      {/* Logo Section */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center glow-primary">
            <span className="text-primary-foreground font-display font-bold text-xl">C</span>
          </div>
          {!collapsed && (
            <span className="font-display font-bold text-xl text-foreground">
              COMET
            </span>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-2 rounded-lg hover:bg-sidebar-accent transition-colors text-muted-foreground hover:text-foreground"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <div className={cn("mb-4", !collapsed && "px-2")}>
          {!collapsed && (
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Principal
            </span>
          )}
        </div>
        
        {mainNavItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
              isActive(item.path) 
                ? "bg-primary/10 text-primary border border-primary/20" 
                : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
            )}
          >
            <item.icon 
              size={20} 
              className={cn(
                "shrink-0 transition-transform group-hover:scale-110",
                isActive(item.path) && "text-primary"
              )} 
            />
            {!collapsed && (
              <>
                <span className="font-medium">{item.label}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {item.badge}
                  </Badge>
                )}
              </>
            )}
          </Link>
        ))}

        {activeUser.role === 'admin' && (
          <>
            <div className={cn("mt-6 mb-4", !collapsed && "px-2")}>
              {!collapsed && (
                <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  Administração
                </span>
              )}
            </div>
            
            {adminNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group",
                  isActive(item.path) 
                    ? "bg-primary/10 text-primary border border-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent"
                )}
              >
                <item.icon 
                  size={20} 
                  className={cn(
                    "shrink-0 transition-transform group-hover:scale-110",
                    isActive(item.path) && "text-primary"
                  )} 
                />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </Link>
            ))}
          </>
        )}
      </nav>

      {/* User Section */}
      <div className="p-3 border-t border-sidebar-border">
        <div className={cn(
          "flex items-center gap-3 p-3 rounded-lg bg-sidebar-accent/50",
          collapsed && "justify-center"
        )}>
          <Avatar className="h-9 w-9 border-2 border-primary/30">
            {/* Note: We don't have the avatar_url in the AuthUser object yet, 
                 but we use the name for the fallback. */}
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
              {avatarFallback}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {activeUser.name}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {activeUser.role === 'admin' ? 'Administrador' : activeUser.role}
              </p>
            </div>
          )}
          {!collapsed && (
            <div className="flex items-center gap-1">
              <NotificationBell />
              <button 
                onClick={signOut}
                className="p-2 rounded-lg hover:bg-background/50 transition-colors text-muted-foreground hover:text-foreground"
              >
                <LogOut size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}