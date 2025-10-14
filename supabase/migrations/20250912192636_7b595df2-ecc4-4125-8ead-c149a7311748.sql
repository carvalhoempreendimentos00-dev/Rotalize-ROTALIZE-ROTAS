-- Verificar se existe o trigger handle_new_user e removê-lo se causar conflitos
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Recriar o trigger de forma mais robusta para evitar conflitos
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Inserir perfil apenas se não existir já
  INSERT INTO public.user_profiles (user_id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    CASE 
      WHEN NEW.email = 'carvalhoempreendimentos00@gmail.com' THEN 'admin'
      ELSE 'user'
    END
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Recriar o trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Garantir que não há problema com a constraint unique do user_id
ALTER TABLE public.user_profiles 
DROP CONSTRAINT IF EXISTS user_profiles_user_id_key;

ALTER TABLE public.user_profiles 
ADD CONSTRAINT user_profiles_user_id_key UNIQUE (user_id);

-- Garantir que RLS está habilitado
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;