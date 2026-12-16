# Project memory

## Product intent & audience

- Vite-React app backed by Bolt Cloud (Supabase): online ordering system (feijoada/marmita-style "monte sua marmita" flow) with pickup scheduling.
- Two audiences: end customers placing orders and the store owner managing menu/orders; interaction with the user in Portuguese (pt-BR).

## Brand personality & voice

- pt-BR communication throughout the customer-facing UI and assistant replies.

## Visual design & UX direction

- Customer home screen: single vertical column, one item per line (iFood-style), sections with headings (Acompanhamentos, Carnes, Bebidas) — horizontal tabs were removed by request.
- Each item row: icon, name, price, circular selection control on the right.
- Top of screen: vibrant yellow (#FACC15) header with store name and title; black banner strip below with the message "Agende seu horário e retire sem fila".
- Sold-out items remain visible (grayed, red "ESGOTADO" tag); hidden items stay hidden; section counters next to section titles.
- Preference: visual changes should not alter logic, other screens, admin panels, or the database.

## Decisions, constraints & rationale

- Bolt Cloud provides a single auto-provisioned Supabase database per project; creating a separate/new database is not possible and would break connectivity — avoid suggesting it.
- Schema includes tables `configuracoes`, `itens_cardapio`, `pedidos`, all with RLS enabled.
- Order flow uses DB functions: `criar_pedido` (order created without number until payment) and `marcar_pago` (assigns sequential daily order numbers #1, #2, …).
- Store config: order time limit effectively unlimited (999); feijoada in automatic mode; menu has 11 items.
- All migrations in `supabase/migrations` are applied to the current database.
- Database credentials are auto-injected into the environment and must not be edited manually — doing so breaks the DB connection. Never record actual keys/URLs/tokens in memory.
- Constraint honored: when working on DB/config tasks, do not modify files under `src`.
- Item selection limits enforced in UI: 4 acompanhamentos, 2 carnes.

## Open questions & assumptions

- Assumption: no connection errors exist; if the user reports an error message in the preview, investigate the actual cause.
- Unknown whether the user ever expects a fresh/blank database (data reset) vs. a working connection — clarify intent if the request recurs.
- Visual direction beyond the home screen (typography, admin styling) is not yet defined.