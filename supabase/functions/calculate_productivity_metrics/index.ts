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

    // Get all users with role consultant or client
    const { data: users, error: usersError } = await supabase
      .from('profiles')
      .select('id')
      .in('role', ['consultant', 'client']);

    if (usersError) {
      console.error('[calculate_productivity_metrics] Error fetching users:', usersError);
      return new Response(
        JSON.stringify({ error: 'Failed to fetch users' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
      );
    }

    // For each user, calculate productivity metrics
    for (const user of users) {
      // Calculate period (last 30 days)
      const periodEnd = new Date();
      const periodStart = new Date();
      periodStart.setDate(periodStart.getDate() - 30);

      // Get tasks completed by user in the period
      const { data: completedTasks, error: tasksError } = await supabase
        .from('tasks')
        .select('id, end_date, status')
        .eq('leader_id', user.id)
        .gte('updated_at', periodStart.toISOString())
        .lte('updated_at', periodEnd.toISOString());

      if (tasksError) {
        console.error(`[calculate_productivity_metrics] Error fetching tasks for user ${user.id}:`, tasksError);
        continue;
      }

      // Calculate metrics
      const tasksCompleted = completedTasks?.length || 0;
      const tasksOnTime = completedTasks?.filter(task => 
        new Date(task.end_date) >= new Date(task.updated_at)
      ).length || 0;
      const tasksDelayed = tasksCompleted - tasksOnTime;
      
      // Calculate time saved percentage (simplified)
      const timeSavedPercentage = tasksCompleted > 0 ? 
        Math.min(100, Math.round((tasksOnTime / tasksCompleted) * 100)) : 0;
      
      // Calculate weighted score
      const weightedScore = (tasksCompleted * 10) + (tasksOnTime * 5) - (tasksDelayed * 2);

      // Upsert productivity metrics
      const { error: upsertError } = await supabase
        .from('productivity_metrics')
        .upsert({
          user_id: user.id,
          tasks_completed: tasksCompleted,
          tasks_on_time: tasksOnTime,
          tasks_delayed: tasksDelayed,
          time_saved_percentage: timeSavedPercentage,
          weighted_score: weightedScore,
          period_start: periodStart.toISOString().split('T')[0],
          period_end: periodEnd.toISOString().split('T')[0]
        }, {
          onConflict: 'user_id,period_start,period_end'
        });

      if (upsertError) {
        console.error(`[calculate_productivity_metrics] Error upserting metrics for user ${user.id}:`, upsertError);
      } else {
        console.log(`[calculate_productivity_metrics] Successfully updated metrics for user ${user.id}`);
      }
    }

    console.log('[calculate_productivity_metrics] Successfully calculated productivity metrics for all users');

    return new Response(
      JSON.stringify({ 
        message: 'Productivity metrics calculated successfully',
        usersProcessed: users?.length || 0
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('[calculate_productivity_metrics] Unexpected error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});