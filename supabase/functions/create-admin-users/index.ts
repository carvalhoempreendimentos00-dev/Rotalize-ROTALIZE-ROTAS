import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Administradores para criar
    const adminUsers = [
      { email: 'administradorkayque@gmail.com', password: 'kayque961098', fullName: 'Administrador Kayque' },
      { email: 'administradorigor@gmail.com', password: 'Maeteamo16.', fullName: 'Administrador Igor' },
      { email: 'administradordaniel@gmail.com', password: 'daniel72645217', fullName: 'Administrador Daniel' },
      { email: 'administradorathays@gmail.com', password: 'thays362514', fullName: 'Administrador Athays' },
      { email: 'administradorcaua@gmail.com', password: 'caua300508', fullName: 'Administrador Caua' },
      { email: 'administradornunes@gmail.com', password: 'nunes123', fullName: 'Administrador Nunes' }
    ]

    const results = []

    for (const admin of adminUsers) {
      try {
        console.log(`Criando administrador: ${admin.email}`)
        
        const { data, error } = await supabaseAdmin.auth.admin.createUser({
          email: admin.email,
          password: admin.password,
          email_confirm: true,
          user_metadata: {
            full_name: admin.fullName,
            role: 'admin'
          }
        })

        if (error) {
          console.error(`Erro ao criar ${admin.email}:`, error)
          results.push({ email: admin.email, success: false, error: error.message })
        } else {
          console.log(`Sucesso ao criar ${admin.email}`)
          results.push({ email: admin.email, success: true, user_id: data.user?.id })
        }
      } catch (err) {
        console.error(`Exceção ao criar ${admin.email}:`, err)
        results.push({ email: admin.email, success: false, error: err.message })
      }
    }

    return new Response(
      JSON.stringify({ 
        message: 'Processo de criação de administradores concluído',
        results: results
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200
      }
    )

  } catch (error) {
    console.error('Erro geral:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500
      }
    )
  }
})