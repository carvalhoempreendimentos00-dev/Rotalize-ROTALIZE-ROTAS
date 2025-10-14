import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    console.log('Starting cleanup of idle users...');

    // Calculate time thresholds
    const now = new Date();
    const thirteenMinutesAgo = new Date(now.getTime() - 13 * 60 * 1000); // 13 minutes ago

    // Find users who have been idle for more than 13 minutes total
    const { data: idleUsers, error: fetchError } = await supabaseClient
      .from('user_positions')
      .select('user_id, user_email, idle_timer_started_at')
      .not('idle_timer_started_at', 'is', null)
      .lt('idle_timer_started_at', thirteenMinutesAgo.toISOString())
      .eq('is_active', true);

    if (fetchError) {
      console.error('Error fetching idle users:', fetchError);
      throw fetchError;
    }

    console.log(`Found ${idleUsers?.length || 0} idle users to cleanup`);

    if (idleUsers && idleUsers.length > 0) {
      // Mark users as inactive
      const { error: updateError } = await supabaseClient
        .from('user_positions')
        .update({ 
          is_active: false,
          idle_timer_started_at: null,
          idle_warning_started_at: null
        })
        .in('user_id', idleUsers.map(u => u.user_id));

      if (updateError) {
        console.error('Error updating idle users:', updateError);
        throw updateError;
      }

      // Log action for each user
      for (const user of idleUsers) {
        try {
          await supabaseClient.rpc('log_user_action', {
            p_action_type: 'AUTO_LOGOUT',
            p_action_description: `User automatically logged out due to 13 minutes of inactivity`,
            p_route_id: null
          });
        } catch (logError) {
          console.error(`Error logging action for user ${user.user_email}:`, logError);
        }
      }

      console.log(`Successfully cleaned up ${idleUsers.length} idle users`);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        cleaned_up: idleUsers?.length || 0,
        message: `Cleaned up ${idleUsers?.length || 0} idle users`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error in cleanup-idle-users:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})