-- Update the existing user password
UPDATE auth.users 
SET encrypted_password = crypt('Civic0811.', gen_salt('bf')),
    updated_at = now()
WHERE email = 'carvalhoempreendimentos00@gmail.com';

-- Ensure the profile exists with admin role
INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active)
SELECT u.id, u.email, 'Administrador', 'admin', true
FROM auth.users u
WHERE u.email = 'carvalhoempreendimentos00@gmail.com'
ON CONFLICT (user_id) DO UPDATE SET 
    role = 'admin',
    is_active = true,
    full_name = 'Administrador',
    updated_at = now();

-- Verify the setup
SELECT 
    u.email, 
    u.encrypted_password IS NOT NULL as has_password,
    p.role,
    p.is_active
FROM auth.users u
LEFT JOIN user_profiles p ON u.id = p.user_id
WHERE u.email = 'carvalhoempreendimentos00@gmail.com';