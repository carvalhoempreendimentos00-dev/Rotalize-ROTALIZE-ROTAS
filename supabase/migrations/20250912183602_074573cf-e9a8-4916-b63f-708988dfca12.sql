-- Create the admin user directly in auth.users
INSERT INTO auth.users (
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  recovery_token,
  email_change_token_new,
  email_change,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  phone,
  phone_confirmed_at,
  phone_change,
  phone_change_token,
  email_change_token_current,
  email_change_confirm_status,
  banned_until,
  reauthentication_token,
  reauthentication_sent_at,
  is_sso_user,
  deleted_at,
  is_anonymous
) VALUES (
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'carvalhoempreendimentos00@gmail.com',
  crypt('Civic0811', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  '',
  '',
  '',
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Administrador"}',
  false,
  null,
  null,
  '',
  '',
  '',
  0,
  null,
  '',
  null,
  false,
  null,
  false
);

-- Insert corresponding profile
INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active)
SELECT id, email, 'Administrador', 'admin', true
FROM auth.users 
WHERE email = 'carvalhoempreendimentos00@gmail.com';