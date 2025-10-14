-- Clean up duplicate user positions and add proper constraints
-- First, delete duplicate entries keeping only the most recent one for each user
DELETE FROM user_positions a USING (
  SELECT MIN(id) as id, user_id 
  FROM user_positions 
  GROUP BY user_id HAVING COUNT(*) > 1
) b  
WHERE a.user_id = b.user_id AND a.id <> b.id;

-- Add unique constraint to prevent future duplicates
CREATE UNIQUE INDEX IF NOT EXISTS idx_user_positions_unique_user 
ON user_positions(user_id);

-- Update RLS policies to be more efficient
DROP POLICY IF EXISTS "Anyone can create user positions" ON user_positions;
DROP POLICY IF EXISTS "Anyone can update user positions" ON user_positions;

CREATE POLICY "Users can manage their own position"
ON user_positions
FOR ALL
USING (user_id = auth.uid()::text OR user_id = auth.uid()::uuid::text)
WITH CHECK (user_id = auth.uid()::text OR user_id = auth.uid()::uuid::text);