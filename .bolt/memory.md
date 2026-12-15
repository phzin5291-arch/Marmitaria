# Project memory

## Product intent & audience

- Brazilian restaurant ordering app (Feijoada-focused), built with Vite + React and Bolt Cloud/Supabase backend.
- Two customer-facing flows: ordering with Pix payment and time-slot pickup/delivery scheduling; plus staff/admin access.
- Audience: end customers (mobile-first ordering) and the owner/admin staff.

## Brand personality & voice

- Friendly, direct Portuguese (pt-BR) UI copy; payment-pending state phrased as "Aguardando Pagamento".
- Admin panel uses plain operational labels ("Fila de Pagos", "Cardápio", "ESGOTADO").

## Visual design & UX direction

- Order number badge (#N) only appears after payment confirmation; pending payments show a text status instead of an empty/placeholder number.
- Menu items have 3 visual states: Active (normal), Sold Out (grayed out, red "ESGOTADO" tag, still visible), Hidden (removed from customer view).
- Time-slot buttons show only the time (no remaining-slot counters); slot capacity effectively unlimited.
- Footer has two discreet padlock icons: left → `/master`, right → `/admin`. Admin panel keeps only two tabs; Master functions live in a separate `/master` route.
- Existing app theme was preserved when rebuilding missing components.

## Decisions, constraints & rationale

- Database: all migrations in `supabase/migrations` applied (configuracoes, itens_cardapio, pedidos) plus a new migration for payment-driven numbering.
- `codigo_pedido` is nullable: null while `status_pagamento = "pendente"`; on payment, next sequential number assigned by counting paid orders for the current date, resetting daily (America/Sao_Paulo timezone).
- `limite_por_horario` set to 999 (unlimited slots) — customer-facing slot-availability text removed.
- Admin/master separation: `/admin` (owner password) restricted to "Fila de Pagos" and "Cardápio"; `/master` (PIN-protected, see security note) holds "Chave Geral do Sistema" and "Alterar Senha Admin". Master tab removed from `/admin`.
- Feijoada is a special item with mode toggle (Auto on Fridays / Always / Never) and follows the same 3-state rule.
- Order creation requires customer name and WhatsApp, collected on the schedule screen.
- Access credentials (admin password, Master PIN) are stored securely — never write actual values into memory or code comments.
- Imported project was missing all screen components; they were rebuilt from scratch to match existing theme.

## Open questions & assumptions

- Rebuilt components were not visually verified by the user yet — confirm the rebuilt screens match the original design.
- Assumed daily numbering restart at midnight Brasília time is the desired behavior; confirm if a different reset boundary is needed.
- Daily sequence is computed by counting paid orders — assumes no deletions of paid orders; if orders can be deleted, numbering may develop gaps.
- Master PIN is a static default; consider whether it should be changeable from the Master panel.