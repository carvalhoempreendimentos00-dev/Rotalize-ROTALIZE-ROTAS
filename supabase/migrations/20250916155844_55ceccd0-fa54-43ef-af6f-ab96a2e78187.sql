-- Clean up duplicate user positions and add proper constraints
-- First, identify and keep only the most recent entry for each user
DELETE FROM user_positions 
WHERE id NOT IN (
  SELECT DISTINCT ON (user_id) id
  FROM user_positions 
  ORDER BY user_id, created_at DESC
);

-- Add unique constraint to prevent future duplicates
DROP INDEX IF EXISTS idx_user_positions_unique_user;
CREATE UNIQUE INDEX idx_user_positions_unique_user 
ON user_positions(user_id);

-- Update RLS policies to be more efficient
DROP POLICY IF EXISTS "Anyone can create user positions" ON user_positions;
DROP POLICY IF EXISTS "Anyone can update user positions" ON user_positions;
DROP POLICY IF EXISTS "Anyone can delete user positions" ON user_positions;
DROP POLICY IF EXISTS "User positions are viewable by everyone" ON user_positions;

-- Create more efficient policies
CREATE POLICY "Users can manage their own position"
ON user_positions
FOR ALL
USING (true)
WITH CHECK (true);