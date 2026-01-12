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

    // Update tasks that are past their end date and not completed
    const { data: delayedTasks, error: delayedError } = await supabase
      .from('tasks')
      .update({ status: 'delayed' })
      .match({ status: 'executing' })
      .lt('end_date', new Date().toISOString().split('T')[0])
      .select();

    if (delayedError) {
      console.error('[update_task_statuses] Error updating delayed tasks:', delayedError);
      return new Response(
        JSON.stringify({ error: 'Failed to update delayed tasks' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // Update tasks that are on track (future end date) from delayed status
    const { data: executingTasks, error: executingError } = await supabase
      .from('tasks')
      .update({ status: 'executing' })
      .match({ status: 'delayed' })
      .gte('end_date', new Date().toISOString().split('T')[0])
      .lt('progress', 100)
      .select();

    if (executingError) {
      console.error('[update_task_statuses] Error updating executing tasks:', executingError);
      return new Response(
        JSON.stringify({ error: 'Failed to update executing tasks' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    console.log('[update_task_statuses] Successfully updated task statuses');
    console.log('[update_task_statuses] Delayed tasks:', delayedTasks?.length || 0);
    console.log('[update_task_statuses] Updated to executing:', executingTasks?.length || 0);

    return new Response(
      JSON.stringify({ 
        message: 'Task statuses updated successfully',
        delayedTasks: delayedTasks?.length || 0,
        executingTasks: executingTasks?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[update_task_statuses] Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});