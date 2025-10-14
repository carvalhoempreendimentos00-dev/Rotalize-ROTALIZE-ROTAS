import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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

    // List of users to test
    const testUsers = [
      { email: 'motoboy1@gmail.com', password: 'motoca1' },
      { email: 'motoboy2@gmail.com', password: 'motoca2' },
      { email: 'motoboy3@gmail.com', password: 'motoca3' },
      { email: 'motoboy4@gmail.com', password: 'motoca4' },
      { email: 'motoboy5@gmail.com', password: 'motoca5' },
      { email: 'motoboy6@gmail.com', password: 'motoca6' },
      { email: 'motoboy7@gmail.com', password: 'motoca7' },
      { email: 'motoboy8@gmail.com', password: 'motoca8' },
      { email: 'motoboy9@gmail.com', password: 'motoca9' },
      { email: 'motoboy10@gmail.com', password: 'motoca10' },
    ]

    const testResults = []

    for (const user of testUsers) {
      try {
        console.log(`Testing login for ${user.email}`)
        
        // Try to sign in with email and password
        const { data, error } = await supabaseClient.auth.signInWithPassword({
          email: user.email,
          password: user.password,
        })

        if (error) {
          console.error(`Login failed for ${user.email}:`, error.message)
          testResults.push({
            email: user.email,
            success: false,
            error: error.message
          })
        } else {
          console.log(`Login successful for ${user.email}`)
          testResults.push({
            email: user.email,
            success: true,
            userId: data.user?.id
          })
          
          // Sign out after successful test
          await supabaseClient.auth.signOut()
        }
      } catch (err) {
        console.error(`Exception for ${user.email}:`, err)
        testResults.push({
          email: user.email,
          success: false,
          error: err.message
        })
      }
    }

    // Check if users exist in auth.users
    const { data: authUsers, error: authError } = await supabaseClient
      .from('auth.users')
      .select('email, id, created_at')
      .in('email', testUsers.map(u => u.email))

    console.log('Auth users query result:', authUsers, authError)

    return new Response(
      JSON.stringify({
        success: true,
        testResults,
        authUsersCount: authUsers?.length || 0,
        authError: authError?.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Error in test-user-login:', error)
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})