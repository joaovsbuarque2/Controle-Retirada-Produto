-- ============================================================
-- Schema do Sistema de Controle de Entrega de Produtos
-- ============================================================

-- Tabela de pedidos
CREATE TABLE pedidos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  colaborador_nome TEXT NOT NULL,
  colaborador_re TEXT NOT NULL,
  numero_pedido TEXT NOT NULL,
  data TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'solicitado' CHECK (status IN ('solicitado', 'recebido', 'disponivel', 'entregue', 'cancelado')),
  armario_numero INTEGER CHECK (armario_numero >= 1 AND armario_numero <= 370),
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Índices para busca rápida
CREATE INDEX idx_pedidos_nome ON pedidos (colaborador_nome);
CREATE INDEX idx_pedidos_re ON pedidos (colaborador_re);
CREATE INDEX idx_pedidos_numero ON pedidos (numero_pedido);
CREATE INDEX idx_pedidos_status ON pedidos (status);
CREATE INDEX idx_pedidos_armario ON pedidos (armario_numero);
CREATE INDEX idx_pedidos_created_at ON pedidos (created_at DESC);

-- Tabela de timeline/histórico
CREATE TABLE pedido_timeline (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pedido_id UUID NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL,
  observacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_timeline_pedido ON pedido_timeline (pedido_id);
CREATE INDEX idx_timeline_created ON pedido_timeline (created_at);

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pedidos_updated_at
  BEFORE UPDATE ON pedidos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- View para armários ocupados
CREATE VIEW armarios_ocupados AS
SELECT
  armario_numero,
  COUNT(*) as quantidade_pedidos,
  json_agg(json_build_object(
    'id', id,
    'colaborador_nome', colaborador_nome,
    'colaborador_re', colaborador_re,
    'numero_pedido', numero_pedido,
    'status', status
  )) as pedidos
FROM pedidos
WHERE armario_numero IS NOT NULL
  AND status IN ('recebido', 'disponivel')
GROUP BY armario_numero
ORDER BY armario_numero;

-- RLS (Row Level Security) - desabilitado para rede interna
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedido_timeline ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Acesso total para todos" ON pedidos FOR ALL USING (true);
CREATE POLICY "Acesso total para todos" ON pedido_timeline FOR ALL USING (true);
