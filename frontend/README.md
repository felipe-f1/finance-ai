# Finance AI — Frontend

Dashboard web do Finance AI: React + Vite + TypeScript + Tailwind, consumindo a API do backend (`../backend`).

## Como rodar

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL se o backend não estiver em localhost:3000
npm run dev
```

Acesse `http://localhost:5173`. O backend (`../backend`) precisa estar rodando em paralelo.

## Estrutura

- `src/api/` — cliente axios e chamadas tipadas à API (auth, accounts, transactions)
- `src/contexts/AuthContext.tsx` — sessão do usuário (token + dados), persistida em `localStorage`
- `src/components/` — componentes de UI reutilizáveis (Button, Input, Card, Modal, layout)
- `src/pages/` — telas: login, registro, resumo mensal (com gráfico de gastos por categoria), contas e transações

## Build

```bash
npm run build
```
