# Project memory

## Product intent & audience

- Vite-React app backed by Bolt Cloud (Supabase), featuring an online feijoada/restaurant ordering system.
- Audience: end customers placing orders and the store owner managing menu/orders; interaction in Portuguese (pt-BR).

## Brand personality & voice

- Not yet established beyond pt-BR communication; assistant replies to user in Portuguese.

## Visual design & UX direction

- No explicit design decisions recorded yet.

## Decisions, constraints & rationale

- Bolt Cloud provides a single auto-provisioned Supabase database per project; creating a separate/new database is not possible and would break connectivity — avoid suggesting it.
- Database schema includes tables `configuracoes`, `itens_cardapio`, `pedidos`, all with RLS enabled.
- Order flow uses DB functions: `criar_pedido` (order created without number until payment) and `marcar_pago` (assigns sequential daily order numbers #1, #2, …).
- Store config: order time limit set to 999 (effectively unlimited); feijoada in automatic mode; menu contains 11 items.
- All migrations in `supabase/migrations` are applied to the current database.
- Database credentials are auto-injected into the project environment (`.env` locally and published environment) and must not be edited manually — doing so breaks the DB connection. Keep credential references generic; never record actual keys/URLs in memory.
- Constraint honored: user requests must not modify files under `src` when working on DB/config tasks.

## Open questions & assumptions

- Assumption: no connection errors exist; if the user reports an error message in the preview, investigate the actual cause.
- Unknown whether the user expected a fresh/blank database (data reset) vs. a working connection — clarify intent if the request recurs.