# Configuração do Projeto

## Variáveis de Ambiente

Copie `.env.local.example` para `.env.local` e preencha com as credenciais do Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://seu-projeto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua-chave-anon
```

## Banco de Dados

Execute o script `supabase-schema.sql` no SQL Editor do Supabase para criar as tabelas:

- `pedidos` - Tabela principal de pedidos
- `pedido_timeline` - Histórico de eventos dos pedidos
- `armarios_ocupados` - View para consulta de armários

## Comandos

```bash
npm run dev      # Desenvolvimento
npm run build    # Produção
npm run lint     # Lint
```

## Estrutura

```
src/
├── app/
│   ├── layout.tsx          # Layout root
│   ├── page.tsx            # Página inicial (pedidos)
│   ├── armarios/page.tsx   # Página de armários
│   └── globals.css         # Estilos globais e tokens
├── components/
│   ├── layout/header.tsx   # Header com navegação
│   ├── orders/
│   │   ├── order-card.tsx  # Card de pedido
│   │   ├── order-actions.tsx # Ações (novo, importar)
│   │   └── order-timeline.tsx # Timeline do pedido
│   └── ui/
│       ├── badge.tsx       # Badge de status
│       ├── button.tsx      # Botões premium
│       ├── input.tsx       # Inputs grandes
│       ├── modal.tsx       # Modal/Diálogo
│       ├── search-bar.tsx  # Barra de pesquisa
│       └── select.tsx      # Select estilizado
├── hooks/
│   ├── use-orders.ts       # React Query hooks
│   └── use-theme.tsx       # Tema light/dark
├── lib/
│   ├── constants.ts        # Status e configurações
│   ├── supabase.ts         # Cliente Supabase
│   └── utils.ts            # Utilitários
└── types/
    └── database.ts         # Tipos TypeScript
```

## Fluxo de Status

```
Solicitado → Recebido → Disponível → Entregue
                                              ↘ Reabrir → Disponível
Cancelado (a qualquer momento antes de entregue)
```
