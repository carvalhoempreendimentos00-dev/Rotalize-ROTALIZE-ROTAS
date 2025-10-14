-- Criar usuários pré-cadastrados no sistema

-- Primeiro, inserir perfis de usuários na tabela user_profiles
INSERT INTO public.user_profiles (user_id, email, full_name, role, is_active) VALUES
  ('11111111-1111-1111-1111-111111111111', 'motoboy1@gmail.com', 'Motoboy 1', 'user', true),
  ('22222222-2222-2222-2222-222222222222', 'motoboy2@gmail.com', 'Motoboy 2', 'user', true),
  ('33333333-3333-3333-3333-333333333333', 'motoboy3@gmail.com', 'Motoboy 3', 'user', true),
  ('44444444-4444-4444-4444-444444444444', 'motoboy4@gmail.com', 'Motoboy 4', 'user', true),
  ('55555555-5555-5555-5555-555555555555', 'motoboy5@gmail.com', 'Motoboy 5', 'user', true),
  ('66666666-6666-6666-6666-666666666666', 'motoboy6@gmail.com', 'Motoboy 6', 'user', true),
  ('77777777-7777-7777-7777-777777777777', 'motoboy7@gmail.com', 'Motoboy 7', 'user', true),
  ('88888888-8888-8888-8888-888888888888', 'motoboy8@gmail.com', 'Motoboy 8', 'user', true),
  ('99999999-9999-9999-9999-999999999999', 'motoboy9@gmail.com', 'Motoboy 9', 'user', true),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'motoboy10@gmail.com', 'Motoboy 10', 'user', true)
ON CONFLICT (email) DO NOTHING;