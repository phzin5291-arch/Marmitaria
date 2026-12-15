/*
# Marmita única, carnes de churrasco e regra da Feijoada

1. Modified Tables
- `configuracoes`: nova coluna `feijoada_modo` (texto: 'auto' | 'sempre' | 'nunca', padrão 'auto').
  Em 'auto', a Feijoada aparece no cardápio somente às sextas-feiras; 'sempre' força
  a exibição em qualquer dia; 'nunca' esconde mesmo na sexta (controle manual no /admin).
- `itens_cardapio`:
  - Removidas as opções de tamanho "Marmita P - R$ 18", "Marmita M - R$ 22" e "Marmita G - R$ 26".
  - Criada a opção única "Marmita" com preço fixo de R$ 18,00 (categoria Tamanho).
  - Carnes renomeadas de "Comida 1/2/3" para "Carne", "Linguiça" e "Frango".
  - Novos acompanhamentos: "Feijão Marrom" (R$ 0) e "Feijoada" (R$ 0).

2. Security
- Nenhuma mudança: as políticas RLS existentes continuam válidas.

3. Notes
- Migração idempotente: pode ser reaplicada sem duplicar dados.
*/

ALTER TABLE configuracoes ADD COLUMN IF NOT EXISTS feijoada_modo text NOT NULL DEFAULT 'auto';

DELETE FROM itens_cardapio WHERE categoria = 'Tamanho' AND nome LIKE 'Marmita %';

INSERT INTO itens_cardapio (categoria, nome, preco)
SELECT 'Tamanho', 'Marmita', 18.00
WHERE NOT EXISTS (SELECT 1 FROM itens_cardapio WHERE categoria = 'Tamanho' AND nome = 'Marmita');

UPDATE itens_cardapio SET nome = 'Carne' WHERE categoria = 'Carne' AND nome = 'Comida 1';
UPDATE itens_cardapio SET nome = 'Linguiça' WHERE categoria = 'Carne' AND nome = 'Comida 2';
UPDATE itens_cardapio SET nome = 'Frango' WHERE categoria = 'Carne' AND nome = 'Comida 3';
DELETE FROM itens_cardapio WHERE categoria = 'Carne' AND nome IN ('Comida 1', 'Comida 2', 'Comida 3');

INSERT INTO itens_cardapio (categoria, nome, preco)
SELECT 'Acompanhamento', 'Feijão Marrom', 0.00
WHERE NOT EXISTS (SELECT 1 FROM itens_cardapio WHERE categoria = 'Acompanhamento' AND nome = 'Feijão Marrom');

INSERT INTO itens_cardapio (categoria, nome, preco)
SELECT 'Acompanhamento', 'Feijoada', 0.00
WHERE NOT EXISTS (SELECT 1 FROM itens_cardapio WHERE categoria = 'Acompanhamento' AND nome = 'Feijoada');