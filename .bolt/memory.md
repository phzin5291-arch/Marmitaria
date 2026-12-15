# Project memory

## Product intent & audience

- App de marmitaria delivery brasileira ("Marmitaria Express"): cliente monta a marmita (carne + acompanhamentos), escolhe horário de entrega e finaliza pedido com pagamento via Pix.
- Público: clientes finais em português do Brasil, fluxo sem cadastro/login do cliente.

## Brand personality & voice

- Tom simples e prático, voltado a pequenas marmitarias; textos em pt-BR.

## Visual design & UX direction

- Telas do cliente (em `src/components/client`, importadas por `src/ClientApp.tsx`): montagem da marmita (menu), escolha de horário + dados do cliente, tela do Pix, comprovante com número do pedido.
- Estados adicionais: tela de "sistema suspenso" (quando ativado pelo dono).
- Painel admin com duas abas: Fila de Pagos e Cardápio.
- Cardápio com 3 estados por item: Ativo / Esgotado (etiqueta vermelha) / Oculto.
- Horários exibidos sem texto de "vagas restantes".
- Dois cadeados no rodapé: esquerda = acesso Master, direita = Admin (senha do dono).
- Na tela do Pix, status "Aguardando Pagamento" até confirmação; número do pedido só aparece após pagamento.

## Decisions, constraints & rationale

- Stack: Vite + React com banco Bolt Cloud (Supabase).
- Banco conectado; migrations aplicadas (tabelas `configuracoes`, `itens_cardapio`, `pedidos`) com RLS e políticas públicas de leitura/escrita (site funciona sem autenticação do cliente).
- Função `criar_pedido`: pedido nasce sem número, aguardando confirmação de pagamento (campo de número é nullable).
- Função `marcar_pago`: atribui o próximo número sequencial do dia (#1, #2…), reiniciando diariamente no fuso de Brasília (America/Sao_Paulo).
- Configuração da loja: acessos administrativos (Master e dono) usam credenciais armazenadas somente no banco; nunca expor em código ou memória. Limite de vagas por horário configurável (valor atual tratado como ilimitado).
- Cardápio inicial (11 itens): Marmita única (R$ 18), carnes (Carne, Linguiça, Frango), acompanhamentos (incluindo Feijão Marrom e Feijoada) e refrigerante.
- Credenciais de conexão Supabase já presentes no projeto; não mexer nelas.
- Histórico de incidente: arquivos de componentes em `src/components/client` foram perdidos e quebraram o build (`vite:load-fallback`/ENOENT); foram recriados do zero respeitando as regras acima. Verificar no preview se as telas recriadas batem com o esperado.

## Open questions & assumptions

- Suposição: acesso público sem login atende ao fluxo do cliente; admin usa credenciais próprias (Master + dono).
- Pendência verificar: necessidade futura de autenticação real para admin e rotacionamento das credenciais.
- Confirmar com o usuário que as telas recriadas após o incidente de build estão conforme esperado.