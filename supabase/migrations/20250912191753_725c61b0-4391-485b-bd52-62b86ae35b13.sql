-- Primeiro, vamos remover as políticas que causam recursão
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can insert any profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.user_profiles;

-- Criar função SECURITY DEFINER para verificar se o usuário é admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Verificar se é o email específico do admin
  RETURN EXISTS (
    SELECT 1 
    FROM auth.users 
    WHERE id = user_id 
    AND email = 'carvalhoempreendimentos00@gmail.com'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recriar políticas sem recursão
CREATE POLICY "Admins can view all profiles" 
ON public.user_profiles 
FOR SELECT 
USING (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

CREATE POLICY "Admins can insert any profile" 
ON public.user_profiles 
FOR INSERT 
WITH CHECK (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

CREATE POLICY "Admins can update profiles" 
ON public.user_profiles 
FOR UPDATE 
USING (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

CREATE POLICY "Admins can delete profiles" 
ON public.user_profiles 
FOR DELETE 
USING (
  public.is_admin(auth.uid())
);

-- Garantir que a tabela tenha RLS habilitado
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;