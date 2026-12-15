/*
# Correção final: numeração de pedido reiniciando em #1 a cada dia

1. Modified Functions
- `public.criar_pedido(...)`: substitui `SELECT pg_advisory_xact_lock(...)`
  por `PERFORM pg_advisory_xact_lock(...)` (forma correta de chamar função
  sem capturar resultado dentro de PL/pgSQL — era a causa do erro 42601).
  Lógica inalterada: maior código dos pedidos criados HOJE + 1, começando em #1
  a cada dia, com trava de concorrência contra números duplicados.

2. Security
- Sem mudanças: mantém SECURITY INVOKER e EXECUTE para anon + authenticated.
*/

CREATE OR REPLACE FUNCTION public.criar_pedido(
  p_nome text,
  p_whatsapp text,
  p_itens jsonb,
  p_valor numeric,
  p_horario text
) RETURNS SETOF pedidos
LANGUAGE plpgsql
AS $$
DECLARE
  v_codigo integer;
BEGIN
  PERFORM pg_advisory_xact_lock(918273645);

  SELECT COALESCE(MAX(codigo_pedido), 0) + 1
  INTO v_codigo
  FROM pedidos
  WHERE criado_em >= date_trunc('day', now());

  RETURN QUERY
  INSERT INTO pedidos (
    codigo_pedido, nome_cliente, whatsapp_cliente,
    itens_selecionados, valor_total, horario_retirada
  )
  VALUES (v_codigo, p_nome, p_whatsapp, p_itens, p_valor, p_horario)
  RETURNING *;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.criar_pedido(text, text, jsonb, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_pedido(text, text, jsonb, numeric, text) TO anon, authenticated;