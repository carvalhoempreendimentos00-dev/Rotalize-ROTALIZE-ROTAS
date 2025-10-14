-- Just update the existing profile to ensure it's admin
UPDATE public.user_profiles 
SET role = 'admin', is_active = true, full_name = 'Administrador'
WHERE email = 'carvalhoempreendimentos00@gmail.com';

-- Verify the user exists and has admin role
SELECT u.email, p.role, p.is_active, p.full_name 
FROM auth.users u 
JOIN user_profiles p ON u.id = p.user_id 
WHERE u.email = 'carvalhoempreendimentos00@gmail.com';