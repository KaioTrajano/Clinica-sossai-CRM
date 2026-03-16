-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Tabela de Profissionais
CREATE TABLE profissionais (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  telefone VARCHAR(20),
  email VARCHAR(255) UNIQUE NOT NULL,
  endereco TEXT,
  tipo VARCHAR(50) NOT NULL, -- Psicólogo, Psiquiatra, Neuropsicólogo
  crp VARCHAR(20),
  crm VARCHAR(20),
  rqe VARCHAR(20),
  chave_pix VARCHAR(255),
  banco VARCHAR(100),
  agencia VARCHAR(20),
  conta VARCHAR(20),
  locais_atendimento TEXT[], -- Array de locais (online, consultório, etc)
  status VARCHAR(20) DEFAULT 'Ativo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Tabela de Pacientes
CREATE TABLE pacientes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  data_nascimento DATE NOT NULL,
  pais VARCHAR(100) DEFAULT 'Brasil',
  endereco TEXT,
  telefone VARCHAR(20),
  codigo_internacional VARCHAR(5) DEFAULT '+55',
  email VARCHAR(255) UNIQUE,
  precisa_nf BOOLEAN DEFAULT FALSE,
  responsavel_nome VARCHAR(255),
  responsavel_cpf VARCHAR(14),
  responsavel_email VARCHAR(255),
  responsavel_telefone VARCHAR(20),
  responsavel_dados_fiscais TEXT,
  origem VARCHAR(50), -- Google, Instagram, Indicação, etc
  status VARCHAR(20) DEFAULT 'Ativo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabela de Pacotes/Contratos
CREATE TABLE pacotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID REFERENCES pacientes(id) ON DELETE CASCADE,
  profissional_id UUID REFERENCES profissionais(id) ON DELETE SET NULL,
  tipo_atendimento VARCHAR(100) NOT NULL, -- Terapia, Psiquiatria, Avaliação
  frequencia VARCHAR(50), -- Semanal, Quinzenal, Avulsa
  valor_mensal DECIMAL(10, 2),
  valor_sessao DECIMAL(10, 2),
  data_inicio DATE NOT NULL,
  data_fim DATE,
  dia_semana INTEGER, -- 0 (Domingo) a 6 (Sábado)
  horario TIME,
  dia_pagamento INTEGER, -- 1 a 31
  status VARCHAR(20) DEFAULT 'Ativo',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. Tabela de Consultas/Agenda
CREATE TABLE consultas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID REFERENCES pacientes(id) ON DELETE CASCADE,
  profissional_id UUID REFERENCES profissionais(id) ON DELETE SET NULL,
  pacote_id UUID REFERENCES pacotes(id) ON DELETE SET NULL,
  data_consulta DATE NOT NULL,
  horario_inicio TIME NOT NULL,
  horario_fim TIME,
  tipo_atendimento VARCHAR(100) NOT NULL,
  modalidade VARCHAR(50) NOT NULL, -- Online, Presencial
  local_atendimento VARCHAR(255),
  status VARCHAR(50) DEFAULT 'Agendada', -- Realizada, Falta, Cancelada, Reposição
  motivo_cancelamento TEXT,
  consulta_origem_id UUID REFERENCES consultas(id), -- Para reposições
  link_teleconsulta TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Tabela Financeira (Transações)
CREATE TABLE transacoes_financeiras (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  consulta_id UUID REFERENCES consultas(id) ON DELETE SET NULL,
  pacote_id UUID REFERENCES pacotes(id) ON DELETE SET NULL,
  paciente_id UUID REFERENCES pacientes(id) ON DELETE SET NULL,
  profissional_id UUID REFERENCES profissionais(id) ON DELETE SET NULL,
  tipo_transacao VARCHAR(20) NOT NULL, -- Receita (Paciente paga), Despesa (Repasse, Custos)
  descricao TEXT NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  forma_pagamento VARCHAR(50), -- Pix, Cartão, Boleto, Transferência
  taxa_pagamento DECIMAL(10, 2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'Pendente', -- Pendente, Pago, Atrasado, Cancelado
  nf_emitida BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. Tabela de Prontuários
CREATE TABLE prontuarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID REFERENCES pacientes(id) ON DELETE CASCADE,
  profissional_id UUID REFERENCES profissionais(id) ON DELETE SET NULL,
  consulta_id UUID REFERENCES consultas(id) ON DELETE SET NULL,
  data_registro TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  conteudo_criptografado TEXT NOT NULL, -- O conteúdo deve ser criptografado na aplicação antes de salvar
  tipo_registro VARCHAR(50) DEFAULT 'Evolução', -- Evolução, Anamnese, Receita, Atestado
  anexos TEXT[], -- URLs de arquivos no storage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Tabela de Diário Emocional (App do Paciente)
CREATE TABLE diario_emocional (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  paciente_id UUID REFERENCES pacientes(id) ON DELETE CASCADE,
  data_registro DATE NOT NULL DEFAULT CURRENT_DATE,
  emocao VARCHAR(50) NOT NULL, -- Feliz, Triste, Ansioso, etc
  intensidade INTEGER CHECK (intensidade >= 1 AND intensidade <= 10),
  notas TEXT,
  compartilhar_terapeuta BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Funções e Triggers para updated_at
CREATE OR REPLACE FUNCTION update_modified_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profissionais_modtime BEFORE UPDATE ON profissionais FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_pacientes_modtime BEFORE UPDATE ON pacientes FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_pacotes_modtime BEFORE UPDATE ON pacotes FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_consultas_modtime BEFORE UPDATE ON consultas FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_transacoes_modtime BEFORE UPDATE ON transacoes_financeiras FOR EACH ROW EXECUTE PROCEDURE update_modified_column();
CREATE TRIGGER update_prontuarios_modtime BEFORE UPDATE ON prontuarios FOR EACH ROW EXECUTE PROCEDURE update_modified_column();

-- Row Level Security (RLS) - Políticas de Segurança Básicas
-- Habilitar RLS em todas as tabelas
ALTER TABLE profissionais ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultas ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacoes_financeiras ENABLE ROW LEVEL SECURITY;
ALTER TABLE prontuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE diario_emocional ENABLE ROW LEVEL SECURITY;

-- Exemplo de política: Apenas usuários autenticados podem ler/escrever
-- Nota: Estas políticas precisam ser refinadas com base nas roles (Admin, Profissional, Paciente)
CREATE POLICY "Permitir acesso total para usuários autenticados" ON profissionais FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON pacientes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON pacotes FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON consultas FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON transacoes_financeiras FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON prontuarios FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Permitir acesso total para usuários autenticados" ON diario_emocional FOR ALL USING (auth.role() = 'authenticated');
