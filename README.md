# Controle Financeiro

Sistema web de controle financeiro familiar/pessoal — dashboard visual, lançamentos por mês, cartão de crédito com controle de parcelas e metas de orçamento.

**Acesso:** https://controle-financeiro-sigma-seven.vercel.app

**Repositório:** https://github.com/GuilhermeGardesh/controle-financeiro (privado)

## Stack utilizada

| Camada       | Tecnologia                          |
|--------------|--------------------------------------|
| Frontend     | Next.js 16 (App Router) + TypeScript |
| Estilização  | Tailwind CSS                          |
| Gráficos     | Recharts                              |
| Validação    | Yup                                    |
| PDF          | jsPDF + jspdf-autotable                |
| Banco        | Supabase (PostgreSQL) + Auth + RLS    |
| Hospedagem   | Vercel (deploy automático a cada push)|

Custo do projeto: **R$ 0,00** — todos os serviços usados estão nos planos gratuitos (Supabase Free, Vercel Hobby, GitHub free).

## Login e acesso

O sistema exige login (e-mail e senha) e **não tem cadastro público** — não existe uma tela de "criar conta" para qualquer pessoa se registrar sozinha.

Para uma nova pessoa ter acesso, o **administrador** (quem tem acesso ao painel do Supabase) precisa criar a conta manualmente em **Supabase Studio → Authentication → Users → Add User**, definindo um e-mail e uma senha temporária para essa pessoa. No primeiro login, o sistema **obriga a troca dessa senha temporária** antes de liberar o acesso ao restante do app.

Cada conta enxerga **apenas os próprios dados** — tipos de gasto/entrada, lançamentos, dashboard e metas são isolados por usuário (via Row Level Security no banco). Isso significa que dá para mostrar o app para um amigo com segurança: crie uma conta separada para ele e os seus dados financeiros continuam privados, sem que ele tenha acesso a nada seu.

No menu do usuário (canto superior direito, ao lado do nome) é possível:
- **Editar conta** — alterar o nome exibido
- **Alterar senha**
- **Sair**

## Telas do sistema

O menu lateral é dividido em três grupos:

### 📊 Dashboard
Visão consolidada do mês selecionado: cards de total de Recebimentos, Gastos Fixos, Cartão, Gastos Gerais e Saldo do mês; tabela de gastos por tipo (com indicador de meta de orçamento, quando definida); gráfico de pizza (distribuição por tipo), gráfico de barras (receitas vs. despesas dos últimos 6 meses) e gráfico de linha (evolução do saldo). Também alerta quando alguma compra no cartão está a 1 ou 2 parcelas de terminar. Tem um botão para **exportar o relatório do mês em PDF**.

### 💵 Entradas e Saídas
- **Recebimentos** — lista simples de entradas do mês (nome, tipo de entrada, valor)
- **Gastos Fixos** — despesas recorrentes (água, luz, internet...). O valor de um mês é herdado automaticamente do mês anterior até ser editado manualmente
- **Cartão de Crédito** — compras parceladas. O sistema calcula sozinho em qual parcela a compra está e a remove da lista quando termina de pagar
- **Gastos Gerais** — lista simples de despesas avulsas do mês (mercado, farmácia etc.)

Todas essas telas têm um botão **"+"** para adicionar um novo lançamento e um botão **"Importar por mês"**, que copia os lançamentos de um mês escolhido para o mês atual (útil quando os gastos se repetem).

### ⚙️ Configurações
- **Tipos de Gasto** — categorias usadas nos Gastos Fixos, Cartão e Gastos Gerais (ex: Casa, Comida, Streaming). Dá para criar, renomear, mudar a cor, desativar, reordenar e definir uma **meta mensal** de gasto por tipo
- **Tipos de Entrada** — mesma ideia, mas para as categorias de Recebimentos (ex: Salário, Freelance)

### Seletor de mês/ano
Fica no topo, ao lado do menu do usuário. Clicar nele abre um calendário para pular direto para qualquer mês/ano; as setas ao lado navegam mês a mês. Essa seleção é compartilhada entre todas as telas.

### Tema claro/escuro
Alternável pelo botão de toggle (☀️/🌙) no topo, ao lado do seletor de mês.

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
