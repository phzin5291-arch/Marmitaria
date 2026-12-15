/*
# Vagas ilimitadas por horário

1. Modified Tables
- `configuracoes`: coluna `limite_por_horario` passa a ter padrão 999 (na prática,
  vagas ilimitadas) e a linha existente é atualizada para 999.

2. Security
- Nenhuma mudança: políticas RLS existentes permanecem.
*/

ALTER TABLE configuracoes ALTER COLUMN limite_por_horario SET DEFAULT 999;
UPDATE configuracoes SET limite_por_horario = 999 WHERE id = 1;