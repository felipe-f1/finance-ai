# Finance AI

Seu consultor financeiro inteligente no WhatsApp.

## Estrutura

- `backend`: API Node.js + TypeScript + Express + Prisma
- `frontend`: futuro dashboard web
- `docs`: documentação do projeto
- `docker`: arquivos auxiliares

## Como rodar o backend

```bash
cd backend
npm install
docker compose up -d
npm run prisma:migrate
npm run dev
```

Acesse:

```txt
http://localhost:3000
```

## Banco

PostgreSQL local via Docker.

Usuário: `postgres`  
Senha: `postgres`  
Banco: `finance_ai`
