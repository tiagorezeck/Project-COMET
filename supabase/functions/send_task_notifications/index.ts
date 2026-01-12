// Import necessary modules
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Main function
serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service role key for full access
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // Get tasks that are delayed (past end date and not completed)
    const { data: delayedTasks, error: tasksError } = await supabase
      .from('tasks')
      .select(`
        id,
        title,
        end_date,
        leader_id,
        profiles (name, email)
      `)
      .eq('status', 'delayed');

    if (tasksError) {
      console.error('[send_task_notifications] Error fetching delayed tasks:', tasksError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch delayed tasks' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // For each delayed task, send notification (in a real app, this would send emails)
    let notificationsSent = 0;
    for (const task of delayedTasks || []) {
      if (task.profiles) {
        // In a real implementation, we would send an actual email or push notification
        // For now, we'll just log it
        console.log(`[send_task_notifications] Task "${task.title}" is delayed. Notifying ${task.profiles.name} (${task.profiles.email})`);
        notificationsSent++;
        
        // Insert notification into a notifications table (you would need to create this table)
        // For now, we'll just log it
      }
    }

    console.log('[send_task_notifications] Successfully processed delayed task notifications');

    return new Response(
      JSON.stringify({ 
        message: 'Task notifications processed successfully',
        notificationsSent
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[send_task_notifications] Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});