-- Fix user_positions table constraint issue
-- Add unique constraint on user_id to allow ON CONFLICT
ALTER TABLE public.user_positions 
ADD CONSTRAINT user_positions_user_id_unique UNIQUE (user_id);