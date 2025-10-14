-- Add extra form fields for different route types
ALTER TABLE shared_routes ADD COLUMN form_data JSONB DEFAULT NULL;

-- Add comment to explain the structure
COMMENT ON COLUMN shared_routes.form_data IS 'Stores route-specific form data: emprestimo (nome, valor_capital, juros, valor_pagar, contrato, prazo, whatsapp), cobranca (nome, atraso, valor, whatsapp), recolhimento (nome, valor, whatsapp)';

-- Also add to user_positions for user identification
ALTER TABLE user_positions ADD COLUMN user_email TEXT DEFAULT NULL;

-- Add comment
COMMENT ON COLUMN user_positions.user_email IS 'Email of the user for identification on map with proper abbreviations';