-- Drop existing problematic policies and recreate them properly
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can update profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can delete profiles" ON public.user_profiles;

-- Create a security definer function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_profiles 
    WHERE user_profiles.user_id = $1 AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Recreate policies using the security definer function
CREATE POLICY "Admins can view all profiles" 
ON public.user_profiles 
FOR SELECT 
USING (
  auth.uid() = user_id OR public.is_admin(auth.uid())
);

CREATE POLICY "Admins can insert profiles" 
ON public.user_profiles 
FOR INSERT 
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update profiles" 
ON public.user_profiles 
FOR UPDATE 
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can delete profiles" 
ON public.user_profiles 
FOR DELETE 
USING (public.is_admin(auth.uid()));

-- Now create the admin user if it doesn't exist
DO $$
DECLARE
    user_uuid uuid;
BEGIN
    -- Check if user exists
    SELECT id INTO user_uuid FROM auth.users WHERE email = 'carvalhoempreendimentos00@gmail.com';
    
    IF user_uuid IS NULL THEN
        -- Create user manually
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
            raw_user_meta_data
        ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            gen_random_uuid(),
            'authenticated',
            'authenticated',
            'carvalhoempreendimentos00@gmail.com',
            crypt('Civic0811', gen_salt('bf')),
            now(),
            now(),
            now(),
            '{"provider":"email","providers":["email"]}',
            '{"full_name":"Administrador"}'
        ) RETURNING id INTO user_uuid;
        
        -- Create profile
        INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active)
        VALUES (user_uuid, 'carvalhoempreendimentos00@gmail.com', 'Administrador', 'admin', true);
        
        RAISE NOTICE 'Admin user created with ID: %', user_uuid;
    ELSE
        -- User exists, ensure profile exists with admin role
        INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active)
        VALUES (user_uuid, 'carvalhoempreendimentos00@gmail.com', 'Administrador', 'admin', true)
        ON CONFLICT (user_id) DO UPDATE SET 
            role = 'admin',
            is_active = true,
            full_name = 'Administrador';
            
        RAISE NOTICE 'Admin profile updated for existing user: %', user_uuid;
    END IF;
END $$;