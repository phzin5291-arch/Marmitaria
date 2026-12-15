/*
# Numeração diária de pedido no fuso de Brasília (correção de fuso)

1. Modified Functions
- `public.criar_pedido(...)`: corrige o cálculo do início do dia — agora constrói
  a meia-noite de Brasília no fuso correto ('America/Sao_Paulo'), e não mais
  meia-noite UTC. Continua: maior código dos pedidos criados hoje + 1, começando
  em #1 a cada dia, com trava de concorrência contra números duplicados.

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
  v_inicio_dia timestamptz;
BEGIN
  PERFORM pg_advisory_xact_lock(918273645);

  v_inicio_dia := (
    ((now() AT TIME ZONE 'America/Sao_Paulo')::date)::text || ' 00:00'
  )::timestamp AT TIME ZONE 'America/Sao_Paulo';

  SELECT COALESCE(MAX(codigo_pedido), 0) + 1
  INTO v_codigo
  FROM pedidos
  WHERE criado_em >= v_inicio_dia;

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