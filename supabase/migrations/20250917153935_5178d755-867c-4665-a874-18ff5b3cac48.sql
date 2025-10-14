-- Update RLS policy for action_history to ensure admin can see all records
DROP POLICY IF EXISTS "Admins can view all action history" ON public.action_history;

CREATE POLICY "Admins can view all action history" 
ON public.action_history 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1
    FROM auth.users
    WHERE users.id = auth.uid() 
    AND users.email = 'carvalhoempreendimentos00@gmail.com'
  )
);