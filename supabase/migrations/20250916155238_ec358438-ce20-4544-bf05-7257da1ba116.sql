-- Create action_history table for tracking user actions
CREATE TABLE public.action_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  user_email TEXT NOT NULL,
  action_type TEXT NOT NULL,
  action_description TEXT NOT NULL,
  route_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.action_history ENABLE ROW LEVEL SECURITY;

-- Create policies for action_history
CREATE POLICY "Admins can view all action history" 
ON public.action_history 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM auth.users 
    WHERE id = auth.uid() 
    AND email = 'carvalhoempreendimentos00@gmail.com'
  )
);

CREATE POLICY "Anyone can insert action history" 
ON public.action_history 
FOR INSERT 
WITH CHECK (true);

-- Create function to log actions
CREATE OR REPLACE FUNCTION public.log_user_action(
  p_action_type TEXT,
  p_action_description TEXT,
  p_route_id UUID DEFAULT NULL
) RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.action_history (
    user_id,
    user_email,
    action_type,
    action_description,
    route_id
  ) VALUES (
    auth.uid(),
    (SELECT email FROM auth.users WHERE id = auth.uid()),
    p_action_type,
    p_action_description,
    p_route_id
  );
END;
$$;