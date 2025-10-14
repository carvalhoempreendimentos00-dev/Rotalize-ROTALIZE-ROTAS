-- Create the admin user with the correct password
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'carvalhoempreendimentos00@gmail.com',
  crypt('Civic0811.', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Administrador"}',
  false,
  '',
  '',
  '',
  ''
);

-- Get the user ID and create the profile
DO $$ 
DECLARE
    admin_user_id uuid;
BEGIN
    SELECT id INTO admin_user_id 
    FROM auth.users 
    WHERE email = 'carvalhoempreendimentos00@gmail.com';
    
    IF admin_user_id IS NOT NULL THEN
        INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active)
        VALUES (admin_user_id, 'carvalhoempreendimentos00@gmail.com', 'Administrador', 'admin', true)
        ON CONFLICT (user_id) DO UPDATE SET 
            role = 'admin',
            is_active = true,
            full_name = 'Administrador';
    END IF;
END $$;