-- Create saved_routes table for storing user routes
CREATE TABLE public.saved_routes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('cobranca', 'recolhimento', 'emprestimo')),
  label TEXT NOT NULL,
  start_coords DOUBLE PRECISION[] NOT NULL,
  end_coords DOUBLE PRECISION[] NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.saved_routes ENABLE ROW LEVEL SECURITY;

-- Create policies for saved_routes
CREATE POLICY "Users can view their own routes" 
ON public.saved_routes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own routes" 
ON public.saved_routes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own routes" 
ON public.saved_routes 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own routes" 
ON public.saved_routes 
FOR DELETE 
USING (auth.uid() = user_id);

-- Add trigger for timestamps
CREATE TRIGGER update_saved_routes_updated_at
  BEFORE UPDATE ON public.saved_routes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();