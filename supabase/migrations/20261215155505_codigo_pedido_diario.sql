/*
# Numeração de pedido reiniciando em #1 a cada dia

1. New Functions
- `public.criar_pedido(p_nome text, p_whatsapp text, p_itens jsonb, p_valor numeric, p_horario text)`
  RETURNS SETOF pedidos:
  - Calcula o `codigo_pedido` como (maior código dos pedidos criados HOJE) + 1,
    começando em #1 a cada novo dia (substituindo o padrão antigo #101/#102...).
  - Usa `pg_advisory_xact_lock` para garantir que dois pedidos simultâneos nunca
    recebam o mesmo número.
  - Insere o pedido com status 'pendente'/'aguardando' (padrões da tabela) e
    retorna a linha criada.

2. Security
- Função com SECURITY INVOKER (respeita as políticas RLS existentes de INSERT em `pedidos`).
- EXECUTE concedido a anon e authenticated (papéis usados pelo app); revogado de PUBLIC.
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
  SELECT pg_advisory_xact_lock(918273645);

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