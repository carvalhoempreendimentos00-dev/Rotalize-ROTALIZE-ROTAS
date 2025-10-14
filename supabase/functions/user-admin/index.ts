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

    const { action, userId, isActive } = await req.json()
    console.log('Ação recebida:', action)

    if (action === 'list') {
      console.log('Listando usuários...')
      
      const { data: users, error } = await supabaseClient
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Erro ao buscar usuários:', error)
        throw error
      }

      console.log('Usuários encontrados:', users?.length || 0)
      return new Response(
        JSON.stringify({ users: users || [] }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    if (action === 'toggle_status') {
      console.log(`Alterando status do usuário ${userId} para ${isActive}`)
      
      const { data, error } = await supabaseClient
        .from('user_profiles')
        .update({ is_active: isActive })
        .eq('user_id', userId)
        .select()

      if (error) {
        console.error('Erro ao alterar status:', error)
        throw error
      }

      return new Response(
        JSON.stringify({ 
          message: isActive ? 'Usuário ativado com sucesso' : 'Usuário desativado com sucesso',
          user: data?.[0] 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    if (action === 'delete') {
      console.log(`Excluindo usuário ${userId}`)
      
      // Primeiro excluir do auth
      const { error: authError } = await supabaseClient.auth.admin.deleteUser(userId)
      if (authError) {
        console.error('Erro ao excluir usuário do auth:', authError)
      }

      // Depois excluir do perfil (cascade vai cuidar disso automaticamente)
      const { error: profileError } = await supabaseClient
        .from('user_profiles')
        .delete()
        .eq('user_id', userId)

      if (profileError) {
        console.error('Erro ao excluir perfil:', profileError)
        throw profileError
      }

      return new Response(
        JSON.stringify({ message: 'Usuário excluído com sucesso' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    return new Response(
      JSON.stringify({ error: 'Ação não reconhecida' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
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