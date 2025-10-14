-- Create a table to store active routes that users are currently following
CREATE TABLE IF NOT EXISTS public.active_routes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL, -- Changed from UUID to TEXT to match user_positions
  user_email TEXT NOT NULL,
  route_id TEXT NOT NULL,
  start_coords JSONB NOT NULL,
  end_coords JSONB NOT NULL,
  route_geometry JSONB, -- Store the full route geometry for display
  label TEXT NOT NULL,
  type TEXT NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.active_routes ENABLE ROW LEVEL SECURITY;

-- Create policies for active routes (everyone can see active routes)
CREATE POLICY "Everyone can view active routes" 
ON public.active_routes 
FOR SELECT 
USING (true);

CREATE POLICY "Users can manage their own active routes" 
ON public.active_routes 
FOR ALL 
USING (auth.uid()::text = user_id);

-- Add trigger for timestamps
CREATE TRIGGER update_active_routes_updated_at
BEFORE UPDATE ON public.active_routes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for active routes
ALTER TABLE public.active_routes REPLICA IDENTITY FULL;
ALTER publication supabase_realtime ADD TABLE public.active_routes;