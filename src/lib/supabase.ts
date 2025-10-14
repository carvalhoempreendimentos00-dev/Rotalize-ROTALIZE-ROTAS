// Re-export the integrated Supabase client
export { supabase } from '@/integrations/supabase/client';

// Database types
export interface User {
  id: string;
  email: string;
  role: 'admin' | 'user';
  created_at: string;
  is_active: boolean;
  full_name?: string;
}

export interface SavedRoute {
  id: string;
  user_id: string;
  type: 'cobranca' | 'recolhimento' | 'emprestimo';
  label: string;
  start_coords: [number, number];
  end_coords: [number, number];
  created_at: string;
}