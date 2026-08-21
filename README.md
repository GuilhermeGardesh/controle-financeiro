# Controle Financeiro

Sistema web de controle financeiro familiar.

**Acesso:** https://controle-financeiro-sigma-seven.vercel.app/gastos-gerais

## Stack

Next.js + Tailwind CSS + Supabase (PostgreSQL) + Vercel

## Desenvolvimento local

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador. É necessário um arquivo `.env.local` com:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

## Deploy

Deploy automático na Vercel a cada push na branch `main`.
