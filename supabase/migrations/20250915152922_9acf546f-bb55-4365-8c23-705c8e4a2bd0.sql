-- Create shared routes table
CREATE TABLE public.shared_routes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  route_id TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('cobranca', 'recolhimento', 'emprestimo')),
  label TEXT NOT NULL,
  coords JSONB NOT NULL,
  address TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user positions table for real-time tracking
CREATE TABLE public.user_positions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  coords JSONB NOT NULL,
  accuracy FLOAT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.shared_routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_positions ENABLE ROW LEVEL SECURITY;

-- Create policies for shared routes (readable by everyone, writable by everyone)
CREATE POLICY "Shared routes are viewable by everyone" 
ON public.shared_routes 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create shared routes" 
ON public.shared_routes 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update shared routes" 
ON public.shared_routes 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete shared routes" 
ON public.shared_routes 
FOR DELETE 
USING (true);

-- Create policies for user positions (readable by everyone, writable by everyone)
CREATE POLICY "User positions are viewable by everyone" 
ON public.user_positions 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create user positions" 
ON public.user_positions 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update user positions" 
ON public.user_positions 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete user positions" 
ON public.user_positions 
FOR DELETE 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
NEW.updated_at = now();
RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_shared_routes_updated_at
BEFORE UPDATE ON public.shared_routes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_positions_updated_at
BEFORE UPDATE ON public.user_positions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for both tables
ALTER PUBLICATION supabase_realtime ADD TABLE shared_routes;
ALTER PUBLICATION supabase_realtime ADD TABLE user_positions;

-- Set replica identity for real-time updates
ALTER TABLE public.shared_routes REPLICA IDENTITY FULL;
ALTER TABLE public.user_positions REPLICA IDENTITY FULL;