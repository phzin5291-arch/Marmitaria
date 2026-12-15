/*
# Numeração de pedido somente após o pagamento (#1, #2, #3... por dia)

1. Modified Tables
- `pedidos`: a coluna `codigo_pedido` passa a aceitar NULO e o CHECK antigo é
  substituído por um que permite nulo (pedidos aguardando pagamento não têm número).
  Pedidos novos são criados SEM número; o número só é atribuído quando o pedido
  fica 'pago', contando quantos pedidos pagos existem no DIA (fuso de Brasília)
  e atribuindo o próximo da sequência, reiniciando em #1 a cada dia.

2. New Functions
- `public.criar_pedido(p_nome, p_whatsapp, p_itens, p_valor, p_horario)`:
  insere o pedido com `codigo_pedido` NULO (aguardando pagamento) e retorna a linha.
- `public.marcar_pago(p_pedido_id bigint) RETURNS SETOF pedidos`:
  com trava de concorrência (pg_advisory_xact_lock), se o pedido ainda não tem
  número, calcula (maior `codigo_pedido` dos pedidos PAGOS de hoje) + 1 no fuso
  'America/Sao_Paulo' e marca o pedido como 'pago' já numerado. Idempotente:
  chamar de novo não muda o número nem recalcula a sequência.

3. Security
- Ambas as funções são SECURITY INVOKER (respeitam as políticas RLS existentes).
- EXECUTE concedido a anon e authenticated (papéis usados pelo app); revogado de PUBLIC.
*/

ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_codigo_pedido_not_null;
ALTER TABLE pedidos ALTER COLUMN codigo_pedido DROP NOT NULL;
ALTER TABLE pedidos DROP CONSTRAINT IF EXISTS pedidos_codigo_range;
ALTER TABLE pedidos ADD CONSTRAINT pedidos_codigo_range CHECK (codigo_pedido IS NULL OR codigo_pedido >= 1);

CREATE OR REPLACE FUNCTION public.criar_pedido(
  p_nome text,
  p_whatsapp text,
  p_itens jsonb,
  p_valor numeric,
  p_horario text
) RETURNS SETOF pedidos
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  INSERT INTO pedidos (
    codigo_pedido, nome_cliente, whatsapp_cliente,
    itens_selecionados, valor_total, horario_retirada
  )
  VALUES (NULL, p_nome, p_whatsapp, p_itens, p_valor, p_horario)
  RETURNING *;
END;
$$;

CREATE OR REPLACE FUNCTION public.marcar_pago(p_pedido_id bigint) RETURNS SETOF pedidos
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

  IF EXISTS (SELECT 1 FROM pedidos WHERE id = p_pedido_id AND codigo_pedido IS NOT NULL) THEN
    RETURN QUERY SELECT * FROM pedidos WHERE id = p_pedido_id;
    RETURN;
  END IF;

  SELECT COALESCE(MAX(codigo_pedido), 0) + 1
  INTO v_codigo
  FROM pedidos
  WHERE status_pagamento = 'pago' AND criado_em >= v_inicio_dia;

  RETURN QUERY
  UPDATE pedidos
  SET status_pagamento = 'pago', codigo_pedido = v_codigo
  WHERE id = p_pedido_id
  RETURNING *;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.criar_pedido(text, text, jsonb, numeric, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_pedido(text, text, jsonb, numeric, text) TO anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.marcar_pago(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.marcar_pago(bigint) TO anon, authenticated;