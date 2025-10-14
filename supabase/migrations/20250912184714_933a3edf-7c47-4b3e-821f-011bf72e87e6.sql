-- Update the admin user password to match the expected one
UPDATE auth.users 
SET encrypted_password = crypt('Civic0811.', gen_salt('bf'))
WHERE email = 'carvalhoempreendimentos00@gmail.com';

-- Verify the user exists
SELECT email, encrypted_password IS NOT NULL as has_password 
FROM auth.users 
WHERE email = 'carvalhoempreendimentos00@gmail.com';