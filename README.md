<p align="center">
  <h1 align="center">PlazerCLI v2.0</h1>
  <p align="center">
    Gerador de projetos fullstack SaaS prontos para producao.<br/>
    Responda as perguntas e a <strong>Liz</strong> monta tudo pra voce.
  </p>
</p>

<p align="center">
  <a href="#quick-start">Quick Start</a> |
  <a href="#features">Features</a> |
  <a href="#presets">Presets</a> |
  <a href="#stack-suportada">Stack</a> |
  <a href="#cli-flags">CLI Flags</a> |
  <a href="#liz---ai-agent">Liz AI</a> |
  <a href="#como-funciona">Como Funciona</a> |
  <a href="https://pablocarss.github.io/plazercli/">Docs</a>
</p>

---

## Quick Start

```bash
# Modo interativo (18 perguntas)
npx plazercli

# Preset rapido
npx plazercli --preset saas-starter

# Zero perguntas com defaults inteligentes
npx plazercli --yes --name meu-saas
```

Ou instale globalmente:

```bash
npm install -g plazercli
plazercli
```

A Liz vai te perguntar sobre o projeto e configurar tudo automaticamente.

## O que a Liz faz por voce

Ao rodar o `plazercli`, a Liz:

1. **Pergunta** o nome do projeto e o que ele faz
2. **Pergunta** qual stack voce quer (frontend, backend, banco, auth, billing, etc.)
3. **Cria** o monorepo completo com `apps/web` + `apps/api`
4. **Configura** banco de dados, autenticacao, RBAC, billing
5. **Conecta** todos os modulos automaticamente (auto-wiring)
6. **Gera** docker-compose.yml, .env, README, CI/CD, Dockerfiles
7. **Instala** as dependencias
8. **Inicializa** o git com commit inicial
9. **Configura** a si mesma (Liz) como AI agent no projeto

Resultado: projeto pronto pra rodar com `docker compose up -d && pnpm dev`

## Features

### SaaS Core (v2.0)
| Feature | O que configura |
|---------|----------------|
| **RBAC** | Roles (Admin/User/Owner), CASL abilities, guards por framework |
| **Organizations** | Workspaces com CRUD, convites por email, gestao de membros |
| **Stripe Billing** | Planos Free/Pro/Enterprise, checkout, portal, webhooks |

### API Quality (v2.0)
| Feature | O que configura |
|---------|----------------|
| **Zod** | Schemas de validacao prontos, pipes (NestJS) ou middleware |
| **Rate Limiting** | Limites globais e por rota, configuraveis por framework |
| **Pino Logging** | Logging estruturado com request ID, pretty-print em dev |
| **Swagger/OpenAPI** | Documentacao automatica da API em `/api/docs` |

### Autenticacao (multipla escolha)
| Metodo | O que configura |
|--------|----------------|
| **JWT** | Login/register com bcrypt, guards/middleware, strategy |
| **Magic Link** | Token por email, verificacao, auto-habilita SMTP |
| **Google OAuth** | Strategy Passport, rotas de callback, env vars |

Todos adaptados automaticamente ao backend escolhido (Express/Fastify/NestJS).

### Frontend
| Framework | Descricao |
|-----------|----------|
| **Next.js** | React SSR/SSG com App Router |
| **React (Vite)** | SPA com Vite + React |
| **Vue** | SPA com Vite + Vue 3 |
| **Angular** | SPA com Angular standalone |

### Backend
| Framework | Descricao |
|-----------|----------|
| **NestJS** | Enterprise, modular, decorators |
| **Express** | Minimalista, flexivel |
| **Fastify** | Alta performance, plugins |

### Banco de Dados
| Banco | ORM/ODM | Auto-config |
|-------|---------|-------------|
| **PostgreSQL** | Prisma | Schema com User model, docker service, DATABASE_URL |
| **MySQL** | Prisma | Schema com User model, docker service, DATABASE_URL |
| **MongoDB** | Mongoose | Models, conexao, docker service, MONGODB_URI |

### Filas e Jobs
| Tecnologia | O que configura |
|------------|----------------|
| **BullMQ** | Queue config, worker de exemplo, auto-habilita Redis |
| **RabbitMQ** | Producer/consumer, docker service, connection manager |

### Integracoes (multipla escolha)
| Integracao | O que configura |
|------------|----------------|
| **ViaCEP** | Service para consulta de CEP |
| **WhatsApp** | Service para API Meta WhatsApp Business |
| **Stripe** | Checkout, PaymentIntent, webhooks |
| **Mercado Pago** | Preferences, pagamentos PIX |
| **AbacatePay** | Pagamentos, PIX |

### Infraestrutura
| Feature | O que configura |
|---------|----------------|
| **Redis** | Service com ioredis, docker service |
| **SMTP** | Email service com Nodemailer, template HTML |
| **MinIO** | Storage S3-compatible, upload/download, docker service |
| **PM2** | ecosystem.config.cjs, cluster mode, zero-downtime |
| **Multi-tenant** | Middleware de isolamento por header/subdomain |

### Extras (v2.0)
| Feature | O que configura |
|---------|----------------|
| **WebSockets** | Socket.IO com rooms, broadcast e notificacoes |
| **Tailwind CSS** | Config + paginas SaaS prontas (landing, login, dashboard, settings) |
| **CI/CD** | GitHub Actions (lint, build, Docker) + Dockerfiles multi-stage |
| **i18n** | Internacionalizacao pt-BR + en, setup por framework |

## Presets

Use `--preset <nome>` pra criar projetos com configuracoes prontas:

| Preset | Stack | Descricao |
|--------|-------|-----------|
| `saas-starter` | NestJS + Next.js + PostgreSQL | Stack completa: auth, billing, RBAC, dashboard |
| `saas-multi-tenant` | NestJS + Next.js + PostgreSQL | SaaS B2B com isolamento por tenant |
| `ecommerce` | NestJS + Next.js + PostgreSQL | Loja online com pagamentos e storage |
| `api-platform` | Fastify + Next.js + PostgreSQL | API robusta com docs e monitoramento |
| `realtime-app` | NestJS + Next.js + PostgreSQL | App com comunicacao em tempo real |
| `minimal` | Express + Next.js + PostgreSQL | Minimo necessario pra comecar |

```bash
# Exemplo
npx plazercli --preset saas-starter --name minha-plataforma
```

## Stack Suportada

### Runtimes
- pnpm (recomendado)
- bun
- npm

### Estrutura
Monorepo com workspaces nativos do runtime escolhido.

```
meu-saas/
├── apps/
│   ├── api/                    # Backend
│   │   ├── src/
│   │   │   ├── auth/           # JWT, Magic Link, OAuth
│   │   │   ├── rbac/           # Roles + CASL
│   │   │   ├── organizations/  # Workspaces + convites
│   │   │   ├── billing/        # Stripe subscriptions
│   │   │   ├── database/       # Prisma/Mongoose
│   │   │   ├── infra/          # Redis, Email, Storage
│   │   │   ├── queue/          # Workers e jobs
│   │   │   ├── websockets/     # Socket.IO
│   │   │   ├── common/         # Validation, Logging
│   │   │   ├── integrations/   # APIs externas
│   │   │   ├── routes/
│   │   │   └── config/
│   │   ├── prisma/
│   │   └── .env
│   └── web/                    # Frontend
│       └── src/
├── docker-compose.yml
├── .github/workflows/          # CI/CD
├── CLAUDE.md                   # Liz (Claude Code)
├── AGENTS.md                   # Liz (geral)
├── .cursor/rules/              # Liz (Cursor)
└── README.md
```

## CLI Flags

```bash
plazercli --version                    # Mostra versao
plazercli --name meu-app               # Pre-define nome
plazercli --yes                        # Defaults inteligentes, sem perguntas
plazercli --preset saas-starter        # Usa preset pronto
plazercli --dry-run                    # Mostra o que seria gerado
plazercli --save-config config.json    # Salva config pra reutilizar
plazercli --config config.json         # Carrega config salva
```

### Valores padrao (--yes)

| Opcao | Default |
|-------|---------|
| Runtime | pnpm |
| Database | PostgreSQL (Prisma) |
| Frontend | Next.js |
| Backend | NestJS |
| Auth | JWT |
| Queue | BullMQ |
| RBAC / Zod / Rate Limiting / Pino / Swagger | Sim |
| Tailwind / CI/CD | Sim |
| Redis / SMTP / PM2 | Sim |

## Liz - AI Agent

Todo projeto gerado vem com a **Liz**, uma agente de IA configurada pra conhecer a arquitetura do projeto.

### O que a Liz sabe
- Toda a stack escolhida
- Estrutura de diretorios
- Convencoes de codigo
- Como criar novas features seguindo os patterns
- Como adicionar endpoints, models, workers e integracoes

### Integracao com editores

| Editor | Arquivo | Como funciona |
|--------|---------|--------------|
| **Claude Code** | `CLAUDE.md` | Carrega automaticamente |
| **Cursor** | `.cursor/rules/liz.mdc` | Regras contextuais |
| **Copilot / Outros** | `AGENTS.md` | Referencia completa |

### Exemplo de uso

```
"Liz, cria um endpoint de listagem de produtos"
"Liz, adiciona um model de Order no Prisma"
"Liz, cria um job para enviar email de boas-vindas"
"Liz, integra o webhook do Stripe"
```

## Como Funciona

### Fluxo interativo (18 perguntas)

```
 1. Modo (Custom ou Preset)
 2. Nome do projeto              (validado como pacote npm)
 3. Descricao                    (texto)
 4. Runtime                      pnpm | bun | npm
 5. Banco de dados               PostgreSQL | MySQL | MongoDB | None
 6. Frontend                     Next.js | React | Vue | Angular
 7. Backend                      NestJS | Express | Fastify
 8. Autenticacao                 JWT | Magic Link | Google (multipla)
 9. SaaS Features                RBAC | Organizations | Stripe (multipla)
10. API Quality                  Zod | Rate Limiting | Pino | Swagger (multipla)
11. Multi-tenant?                sim | nao
12. SMTP (emails)?               sim | nao
13. Redis?                       sim | nao
14. Filas/Jobs                   BullMQ | RabbitMQ | None
15. Integracoes                  ViaCEP | WhatsApp | Stripe | MP | Abacate (multipla)
16. MinIO (storage)?             sim | nao
17. Extras                       Tailwind | CI/CD | WebSockets | i18n (multipla)
18. PM2 (zero-downtime)?         sim | nao
```

### Dependencias implicitas

| Voce escolhe | Liz habilita |
|-------------|-------------|
| BullMQ | Redis |
| Magic Link | SMTP |
| Stripe Billing | Integracao Stripe |

### Auto-wiring

A Liz reescreve o arquivo principal do backend pra importar e conectar todos os modulos:

- **NestJS:** Todos os modules importados no `app.module.ts`
- **Express:** Todas as rotas registradas no `app.ts`, conexoes no `index.ts`
- **Fastify:** Todos os plugins registrados no `app.ts`, conexoes no `index.ts`

## Documentacao

O PlazerCLI tem um site de documentacao completo com 39 paginas cobrindo todas as features:

- **[Documentacao Online](https://pablocarss.github.io/plazercli/)** — Site completo com Next.js

### Rodar localmente

```bash
cd docs
npm install
npm run dev
```

### O que tem na documentacao

| Categoria | Paginas |
|-----------|---------|
| Comecando | Introducao, Instalacao, Quick Start, CLI Flags, Presets, Arquitetura |
| Stack | Frontend, Backend, Banco de Dados |
| Autenticacao | Visao Geral, JWT, Magic Link, Google OAuth |
| SaaS Features | RBAC, Organizations, Stripe Billing |
| API Quality | Zod, Rate Limiting, Pino Logging, Swagger |
| Infraestrutura | Redis, SMTP, MinIO, WebSockets, Filas, Multi-tenant, PM2 |
| Extras | Tailwind CSS, CI/CD, i18n |
| Integracoes | Visao Geral, ViaCEP, WhatsApp, Stripe, Mercado Pago, AbacatePay |
| IA | Liz AI Agent |
| Avancado | Docker, Variaveis de Ambiente |

## Desenvolvimento

```bash
git clone https://github.com/pablocarss/plazercli.git
cd plazercli
npm install
npm run dev      # Watch mode
npm run build    # Build para dist/
node dist/index.js
```

## Licenca

MIT

---

Feito por [@pablocarss](https://github.com/pablocarss)
