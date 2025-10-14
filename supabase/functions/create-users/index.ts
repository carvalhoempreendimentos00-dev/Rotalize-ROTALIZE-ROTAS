import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    // Usuários pré-definidos incluindo novos administradores
    const predefinedUsers = [
      // Administradores
      { email: 'carvalhoempreendimentos00@gmail.com', password: 'admin123', fullName: 'Administrador Principal', user_id: '00000000-0000-0000-0000-000000000000', role: 'admin' },
      { email: 'administradorkayque@gmail.com', password: 'kayque961098', fullName: 'Administrador Kayque', user_id: 'a0000000-0000-0000-0000-000000000001', role: 'admin' },
      { email: 'administradorigor@gmail.com', password: 'Maeteamo16.', fullName: 'Administrador Igor', user_id: 'a0000000-0000-0000-0000-000000000002', role: 'admin' },
      { email: 'administradordaniel@gmail.com', password: 'daniel72645217', fullName: 'Administrador Daniel', user_id: 'a0000000-0000-0000-0000-000000000003', role: 'admin' },
      { email: 'administradorathays@gmail.com', password: 'thays362514', fullName: 'Administrador Athays', user_id: 'a0000000-0000-0000-0000-000000000004', role: 'admin' },
      { email: 'administradorcaua@gmail.com', password: 'caua300508', fullName: 'Administrador Caua', user_id: 'a0000000-0000-0000-0000-000000000005', role: 'admin' },
      { email: 'administradornunes@gmail.com', password: 'nunes123', fullName: 'Administrador Nunes', user_id: 'a0000000-0000-0000-0000-000000000006', role: 'admin' },
      
      // Motoboys
      { email: 'motoboy1@gmail.com', password: 'motoca1', fullName: 'Motoboy 1', user_id: '11111111-1111-1111-1111-111111111111', role: 'user' },
      { email: 'motoboy2@gmail.com', password: 'motoca2', fullName: 'Motoboy 2', user_id: '22222222-2222-2222-2222-222222222222', role: 'user' },
      { email: 'motoboy3@gmail.com', password: 'motoca3', fullName: 'Motoboy 3', user_id: '33333333-3333-3333-3333-333333333333', role: 'user' },
      { email: 'motoboy4@gmail.com', password: 'motoca4', fullName: 'Motoboy 4', user_id: '44444444-4444-4444-4444-444444444444', role: 'user' },
      { email: 'motoboy5@gmail.com', password: 'motoca5', fullName: 'Motoboy 5', user_id: '55555555-5555-5555-5555-555555555555', role: 'user' },
      { email: 'motoboy6@gmail.com', password: 'motoca6', fullName: 'Motoboy 6', user_id: '66666666-6666-6666-6666-666666666666', role: 'user' },
      { email: 'motoboy7@gmail.com', password: 'motoca7', fullName: 'Motoboy 7', user_id: '77777777-7777-7777-7777-777777777777', role: 'user' },
      { email: 'motoboy8@gmail.com', password: 'motoca8', fullName: 'Motoboy 8', user_id: '88888888-8888-8888-8888-888888888888', role: 'user' },
      { email: 'motoboy9@gmail.com', password: 'motoca9', fullName: 'Motoboy 9', user_id: '99999999-9999-9999-9999-999999999999', role: 'user' },
      { email: 'motoboy10@gmail.com', password: 'motoca10', fullName: 'Motoboy 10', user_id: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', role: 'user' },
    ]

    console.log('Criando usuários no auth...')

    for (const userData of predefinedUsers) {
      try {
        // Verificar se usuário já existe no auth
        const { data: existingUser } = await supabaseClient.auth.admin.getUserById(userData.user_id)
        
        if (!existingUser.user) {
          // Criar usuário no Supabase Auth
          const { data: authUser, error: authError } = await supabaseClient.auth.admin.createUser({
            user_id: userData.user_id,
            email: userData.email,
            password: userData.password,
            email_confirm: true,
            user_metadata: {
              full_name: userData.fullName,
              role: userData.role
            }
          })

          if (authError) {
            console.error(`Erro ao criar usuário ${userData.email}:`, authError)
            continue
          }

          console.log(`Usuário criado no auth: ${userData.email} (${userData.role})`)
        } else {
          console.log(`Usuário já existe no auth: ${userData.email}`)
        }
        
      } catch (error) {
        console.error(`Erro ao processar usuário ${userData.email}:`, error)
      }
    }

    return new Response(
      JSON.stringify({ message: 'Usuários criados com sucesso!' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Erro:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})