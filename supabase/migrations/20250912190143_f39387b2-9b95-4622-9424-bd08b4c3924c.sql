-- Ajustar políticas RLS para permitir que admins criem perfis de usuários
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.user_profiles;

-- Política mais permissiva para inserção de perfis por admins
CREATE POLICY "Admins can insert any profile" 
ON public.user_profiles 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_profiles admin_profile
    WHERE admin_profile.user_id = auth.uid() 
    AND admin_profile.role = 'admin'
  )
  OR 
  auth.uid() = user_id -- Permite inserir seu próprio perfil
);

-- Verificar se o usuário admin existe e tem as permissões corretas
SELECT 
  u.id,
  u.email,
  p.role,
  p.is_active,
  CASE 
    WHEN p.role = 'admin' THEN 'Admin permissions OK'
    ELSE 'Not admin'
  END as status
FROM auth.users u
JOIN user_profiles p ON u.id = p.user_id
WHERE u.email = 'carvalhoempreendimentos00@gmail.com';