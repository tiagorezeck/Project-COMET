import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';

// Placeholder for unread count (in a real app, this would come from a hook)
const UNREAD_COUNT = 2; 

export function NotificationBell() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="p-2 rounded-lg hover:bg-background/50 transition-colors text-muted-foreground hover:text-foreground relative">
          <Bell size={16} />
          {UNREAD_COUNT > 0 && (
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full animate-pulse-glow" />
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 bg-card border-border">
        <div className="p-4">
          <h4 className="font-semibold text-foreground">Notificações</h4>
          <p className="text-xs text-muted-foreground">{UNREAD_COUNT} não lidas</p>
        </div>
        <Separator className="bg-border/50" />
        <div className="max-h-64 overflow-y-auto divide-y divide-border/50">
          {/* Placeholder Notifications */}
          <div className="p-3 hover:bg-muted/30 cursor-pointer">
            <p className="text-sm font-medium">Nova mensagem na Tarefa X</p>
            <p className="text-xs text-muted-foreground">Há 5 minutos</p>
          </div>
          <div className="p-3 hover:bg-muted/30 cursor-pointer">
            <p className="text-sm font-medium text-primary">Tarefa Y Atrasada</p>
            <p className="text-xs text-muted-foreground">Ontem</p>
          </div>
          <div className="p-3 text-muted-foreground">
            <p className="text-sm">Nenhuma notificação recente.</p>
          </div>
        </div>
        <Separator className="bg-border/50" />
        <div className="p-2">
          <Button variant="ghost" size="sm" className="w-full text-primary">
            Ver todas
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}