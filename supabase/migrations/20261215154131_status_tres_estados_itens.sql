/*
# Status de 3 estados para itens do cardápio (Ativo / Esgotado / Oculto)

1. Modified Tables
- `itens_cardapio`: nova coluna `status` (texto: 'ativo' | 'esgotado' | 'oculto',
  padrão 'ativo').
  - 'ativo': item aparece normalmente para o cliente.
  - 'esgotado': item continua visível na lista, porém apagado/bloqueado com etiqueta
    vermelha "ESGOTADO".
  - 'oculto': item some completamente da tela do cliente (itens fora do cardápio do dia).
- Migração inicializa `status` a partir da coluna antiga `disponivel`
  (true → 'ativo', false → 'esgotado'), preservando o comportamento atual.
- A coluna `disponivel` é mantida no banco (sem DROP, por segurança de dados).

2. Security
- Nenhuma mudança: políticas RLS e grants existentes cobrem a nova coluna.
*/

ALTER TABLE itens_cardapio
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'ativo'
  CHECK (status IN ('ativo', 'esgotado', 'oculto'));

UPDATE itens_cardapio
SET status = CASE WHEN disponivel THEN 'ativo' ELSE 'esgotado' END
WHERE status = 'ativo' AND disponivel = false;