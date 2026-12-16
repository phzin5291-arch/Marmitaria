# Project memory

## Product intent & audience

- Vite-React app on Bolt Cloud (Supabase): online ordering system (feijoada/marmita "monte sua marmita" flow) with pickup scheduling; fixed marmita price R$ 18,00.
- Two audiences: end customers placing orders and the store owner managing menu/orders via `/admin`; all communication in pt-BR.

## Brand personality & voice

- pt-BR throughout customer-facing UI, admin labels, and assistant replies.

## Visual design & UX direction

- Customer home: single vertical column, one item per line (iFood-style), sections with headings (Acompanhamentos, Carnes, Bebidas); horizontal tabs were removed.
- Item row: icon, name, price, circular selection control on the right.
- Header: vibrant yellow (#FACC15) with store name/title; black banner strip: "Agende seu horário e retire sem fila".
- Fixed "Sua Marmita" block at top of the list (before Acompanhamentos) with red "OBRIGATÓRIO" tag, showing "Marmita — R$ 18,00" always selected.
- Sold-out items stay visible (grayed, red "ESGOTADO" tag); hidden items hidden; section counters next to titles.
- Admin cardápio: explicit side-by-side buttons — Feijoada mode: "Só sexta"/"Sempre"/"Nunca" (active highlighted yellow); item status: "Ativo" (green)/"Esgotado" (red)/"Oculto" (gray); editable name/price fields per item.
- Button state pattern: yellow "Continuar" enabled only when valid; gray disabled button with instructional label ("Escolha ao menos 1 carne") otherwise.

## Decisions, constraints & rationale

- Bolt Cloud provides a single auto-provisioned Supabase database; creating a separate database is impossible and breaks connectivity — never suggest it.
- Schema: `configuracoes`, `itens_cardapio`, `pedidos`, all with RLS enabled.
- Order flow uses DB functions `criar_pedido` (order without number until payment) and `marcar_pago` (sequential daily order numbers).
- Store config: order time limit 999; Feijoada in automatic mode (only-Friday availability); "Tamanho (Marmita)" category removed from admin list — marmita fixed at R$ 18,00.
- All migrations in `supabase/migrations` are applied; DB credentials auto-injected — never edit env manually; never record keys/URLs/tokens in memory.
- Constraint honored: on DB/config tasks, do not modify files under `src`.
- Selection limits: Acompanhamentos unlimited ("Escolha quantos quiser"); Carnes up to 3, dropping to 2 when Feijoada is selected; ≥1 carne required to continue.
- Sold-out items are 100% unclickable (no selection/cart add); items that become sold-out or hidden are immediately deselected from the cart.
- Visual/UI changes must not alter logic beyond the request, other screens, admin panels, or the database; the vertical-list visual and DB were explicitly preserved in the last change.

## Open questions & assumptions

- Assumption: no connection errors; if the user reports preview errors, investigate the actual cause.
- Unknown whether the user ever wants a fresh/blank database vs. a working connection — clarify if it recurs.
- Typography and admin styling beyond the cardápio tab are not yet defined.