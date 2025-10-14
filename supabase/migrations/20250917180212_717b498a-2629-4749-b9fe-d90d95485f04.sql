-- Add idle tracking columns to user_positions table
ALTER TABLE user_positions 
ADD COLUMN idle_timer_started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN idle_warning_started_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN last_movement_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();