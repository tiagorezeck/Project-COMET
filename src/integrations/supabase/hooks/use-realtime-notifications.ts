import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

// This hook sets up a listener for real-time database changes
export const useRealtimeNotifications = () => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    // Listen for new chat messages (as a proxy for general activity/notifications)
    const channel = supabase
      .channel('task-chat-notifications')
      .on(
        'postgres_changes',
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'chat_messages' 
        },
        (payload) => {
          const newMessage = payload.new as any;
          
          // Prevent notifying the user who created the message
          if (newMessage.user_id !== user.id) {
            // In a real app, we would join with profiles to get the user name.
            // For simplicity here, we show a generic notification.
            toast.info(`Nova Mensagem de Chat`, {
              description: `Uma nova mensagem foi adicionada à tarefa.`,
              duration: 5000,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);
};