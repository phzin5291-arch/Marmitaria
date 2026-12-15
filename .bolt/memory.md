# Project memory

## Product intent & audience

- App de marmitaria delivery brasileira ("Marmitaria Express"): cliente monta a marmita (carne + acompanhamentos), escolhe horário de entrega e finaliza pedido.
- Público: clientes finais em Português (pt-BR), fluxo sem cadastro/login do cliente.

## Brand personality & voice

- Tom simples e prático, voltado a pequenas marmitarias; textos em português do Brasil.

## Visual design & UX direction

- Fluxo principal: montagem da marmita → seleção de horário → finalização do pedido.
- Nenhuma alteração visual solicitada; UI já consolidada — evitar mudanças de tela/layout sem pedido explícito.

## Decisions, constraints & rationale

- Stack: Vite + React com banco Bolt Cloud (Supabase).
- Banco já conectado; migrations aplicadas (tabelas `configuracoes`, `itens_cardapio`, `pedidos`) com RLS ativado e políticas que permitem acesso público de leitura/escrita para o site funcionar sem autenticação do cliente.
- Função `criar_pedido`: pedido nasce sem número, aguardando confirmação de pagamento.
- Função `marcar_pago`: atribui o próximo número sequencial do dia (#1, #2…), reiniciando diariamente no fuso de Brasília (America/Sao_Paulo).
- Configuração da loja: senha do dono existe para acesso administrativo (valor armazenado somente no banco; nunca expor em código ou memória); limite de vagas por horário configurável (valor atual: 999, tratado como ilimitado).
- Cardápio inicial (11 itens): Marmita única (R$ 18), carnes (Carne, Linguiça, Frango), acompanhamentos (incluindo Feijão Marrom e Feijoada) e refrigerante.
- Conexão Supabase via URL/chave já presentes no projeto; não mexer nessas credenciais.

## Open questions & assumptions

- Suposição: acesso público sem login atende ao fluxo do cliente; painel do dono usa senha própria.
- Pendência verificar: necessidade futura de autenticação real para admin e rotacionamento da senha do dono.