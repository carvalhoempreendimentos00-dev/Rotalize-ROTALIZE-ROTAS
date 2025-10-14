-- Limpar dados duplicados e órfãos
DELETE FROM user_profiles 
WHERE user_id NOT IN (
  SELECT id FROM auth.users
);

-- Remover duplicatas mantendo apenas o mais recente
DELETE FROM user_profiles 
WHERE id NOT IN (
  SELECT DISTINCT ON (email) id 
  FROM user_profiles 
  ORDER BY email, created_at DESC
);