/*
# Marmitaria Express - schema, seed and security

1. New Tables
- `configuracoes`: single-row store config (nome_loja, sistema_ativo, senha_admin, limite_por_horario).
- `itens_cardapio`: menu items (categoria, nome, preco, disponivel).
- `pedidos`: customer orders (codigo_pedido, dados do cliente, itens, valor_total, horario_retirada, status_pagamento, status_preparo, criado_em).

2. Security
- RLS enabled on all three tables.
- This app has NO login for customers: all policies target `anon, authenticated`.
- The data is intentionally shared/public for this single-tenant ordering app
  (menu is public; orders are created by customers and read back by code).
- Full CRUD granted to anon + authenticated on all tables.
- Note: senha_admin lives in the DB by product requirement (PIN gate in the UI).

3. Seed
- Config row: "Marmitaria Express", sistema_ativo true, senha_admin "1234", limite 6.
- Menu: 3 sizes (P/M/G), acompanhamentos "Comida 1..4", carnes "Comida 1..3", 1 bebida.
*/

CREATE TABLE IF NOT EXISTS configuracoes (
  id integer PRIMARY KEY DEFAULT 1,
  nome_loja text NOT NULL DEFAULT 'Marmitaria Express',
  sistema_ativo boolean NOT NULL DEFAULT true,
  senha_admin text NOT NULL DEFAULT '1234',
  limite_por_horario integer NOT NULL DEFAULT 6,
  CONSTRAINT configuracoes_single_row CHECK (id = 1)
);

CREATE TABLE IF NOT EXISTS itens_cardapio (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  categoria text NOT NULL CHECK (categoria IN ('Tamanho', 'Acompanhamento', 'Carne', 'Bebida')),
  nome text NOT NULL,
  preco numeric(10, 2) NOT NULL DEFAULT 0,
  disponivel boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS pedidos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo_pedido integer NOT NULL,
  nome_cliente text NOT NULL,
  whatsapp_cliente text NOT NULL,
  itens_selecionados jsonb NOT NULL DEFAULT '[]'::jsonb,
  valor_total numeric(10, 2) NOT NULL,
  horario_retirada text NOT NULL,
  status_pagamento text NOT NULL DEFAULT 'pendente' CHECK (status_pagamento IN ('pendente', 'pago')),
  status_preparo text NOT NULL DEFAULT 'aguardando' CHECK (status_preparo IN ('aguardando', 'pronto', 'entregue')),
  criado_em timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE configuracoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE itens_cardapio ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON configuracoes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON itens_cardapio TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON pedidos TO anon, authenticated;
GRANT USAGE ON SEQUENCE itens_cardapio_id_seq TO anon, authenticated;
GRANT USAGE ON SEQUENCE pedidos_id_seq TO anon, authenticated;

DROP POLICY IF EXISTS "configuracoes_select" ON configuracoes;
CREATE POLICY "configuracoes_select" ON configuracoes FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "configuracoes_insert" ON configuracoes;
CREATE POLICY "configuracoes_insert" ON configuracoes FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "configuracoes_update" ON configuracoes;
CREATE POLICY "configuracoes_update" ON configuracoes FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "configuracoes_delete" ON configuracoes;
CREATE POLICY "configuracoes_delete" ON configuracoes FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "itens_select" ON itens_cardapio;
CREATE POLICY "itens_select" ON itens_cardapio FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "itens_insert" ON itens_cardapio;
CREATE POLICY "itens_insert" ON itens_cardapio FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "itens_update" ON itens_cardapio;
CREATE POLICY "itens_update" ON itens_cardapio FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "itens_delete" ON itens_cardapio;
CREATE POLICY "itens_delete" ON itens_cardapio FOR DELETE TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "pedidos_select" ON pedidos;
CREATE POLICY "pedidos_select" ON pedidos FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "pedidos_insert" ON pedidos;
CREATE POLICY "pedidos_insert" ON pedidos FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "pedidos_update" ON pedidos;
CREATE POLICY "pedidos_update" ON pedidos FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "pedidos_delete" ON pedidos;
CREATE POLICY "pedidos_delete" ON pedidos FOR DELETE TO anon, authenticated USING (true);

INSERT INTO configuracoes (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

INSERT INTO itens_cardapio (categoria, nome, preco) VALUES
  ('Tamanho', 'Marmita P - R$ 18', 18.00),
  ('Tamanho', 'Marmita M - R$ 22', 22.00),
  ('Tamanho', 'Marmita G - R$ 26', 26.00),
  ('Acompanhamento', 'Comida 1', 0),
  ('Acompanhamento', 'Comida 2', 0),
  ('Acompanhamento', 'Comida 3', 0),
  ('Acompanhamento', 'Comida 4', 0),
  ('Carne', 'Comida 1', 0),
  ('Carne', 'Comida 2', 0),
  ('Carne', 'Comida 3', 0),
  ('Bebida', 'Refrigerante Lata - R$ 6', 6.00)
ON CONFLICT DO NOTHING;