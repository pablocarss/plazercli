<p align="center">
  <h1 align="center">PlazerCLI v3.1</h1>
  <p align="center">
    Gerador de projetos fullstack SaaS prontos para producao.<br/>
    <strong>106+ integracoes</strong> · <strong>93 installers</strong> · <strong>12 presets</strong> · <strong>Liz AI Agent</strong><br/>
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
# Modo interativo (8 steps, 31 perguntas)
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
5. **Conecta** todos os 93 modulos automaticamente (auto-wiring)
6. **Gera** docker-compose.yml, .env, README, CI/CD, Dockerfiles
7. **Instala** as dependencias
8. **Inicializa** o git com commit inicial
9. **Configura** a si mesma (Liz) como AI agent no projeto

Resultado: projeto pronto pra rodar com `docker compose up -d && pnpm dev`

## Features

### SaaS Core
| Feature | O que configura |
|---------|----------------|
| **RBAC** | Roles (Admin/User/Owner), CASL abilities, guards por framework |
| **Organizations** | Workspaces com CRUD, convites por email, gestao de membros |
| **Stripe Billing** | Planos Free/Pro/Enterprise, checkout, portal, webhooks |

### Autenticacao (11 OAuth providers + 5 auth services)
| Metodo | O que configura |
|--------|----------------|
| **JWT** | Login/register com bcrypt, guards/middleware, strategy |
| **Magic Link** | Token por email, verificacao, auto-habilita SMTP |
| **Google OAuth** | Strategy Passport, rotas de callback, env vars |
| **GitHub OAuth** | Login com GitHub, essencial pra dev tools |
| **Apple Sign-In** | Verificacao de identity tokens Apple |
| **Discord OAuth** | Login com Discord, popular em comunidades |
| **Facebook OAuth** | Login com Facebook, profileFields completos |
| **Microsoft OAuth** | Login com Azure AD, OIDC strategy |
| **LinkedIn OAuth** | Login profissional com OpenID Connect |
| **Twitter OAuth** | Login com Twitter/X |
| **Spotify OAuth** | Login com Spotify, acesso a playlists |
| **Clerk** | Auth completo com UI pronto, popular com Next.js |
| **NextAuth/Auth.js** | Auth nativo do Next.js com Prisma adapter |
| **Auth0** | Auth enterprise com SSO, MFA e admin console |
| **Supabase Auth** | Auth integrado ao Supabase com social login |
| **2FA/TOTP** | Autenticacao de dois fatores com QR code |

Todos adaptados automaticamente ao backend escolhido (Express/Fastify/NestJS).

### API Quality & Patterns
| Feature | O que configura |
|---------|----------------|
| **Zod** | Schemas de validacao prontos, pipes (NestJS) ou middleware |
| **Rate Limiting** | Limites globais e por rota, configuraveis por framework |
| **Pino Logging** | Logging estruturado com request ID, pretty-print em dev |
| **Swagger/OpenAPI** | Documentacao automatica da API em `/api/docs` |
| **tRPC** | API typesafe end-to-end, integrado com Next.js |
| **GraphQL** | Apollo Server com schema/resolvers, code-first (NestJS) |
| **Health Checks** | Endpoint `/api/health` com status de DB, Redis, memoria |
| **Compression** | gzip/brotli automatico (compression ou @fastify/compress) |

### AI/ML (5 integracoes)
| Integracao | O que configura |
|------------|----------------|
| **OpenAI** | Chat completions, embeddings, assistants |
| **Anthropic** | Chat com Claude, completions |
| **Google Gemini** | Content generation, chat com Gemini Pro |
| **Vercel AI SDK** | SDK unificado, generateText, streamText |
| **LangChain** | RAG, chains, agents, embeddings, text splitting |

### Pagamentos (8 gateways)
| Integracao | O que configura |
|------------|----------------|
| **Stripe** | Checkout, PaymentIntent, webhooks |
| **PayPal** | Orders, captures, checkout |
| **Mercado Pago** | Preferences, pagamentos PIX |
| **AbacatePay** | Pagamentos, PIX |
| **Paddle** | Checkout, subscriptions, merchant of record |
| **Lemon Squeezy** | Digital products, subscriptions, checkout |
| **PagSeguro** | Checkout, PIX, boleto |
| **Asaas** | Cobrancas, PIX, boleto, cartao |

### Comunicacao (7 canais)
| Integracao | O que configura |
|------------|----------------|
| **WhatsApp** | Service para API Meta WhatsApp Business |
| **Twilio SMS** | Envio de SMS e verificacao por telefone |
| **Telegram Bot** | Bot para notificacoes de sistema |
| **Slack Webhook** | Notificacoes via Slack Web API + webhooks |
| **Discord Webhook** | Notificacoes e mensagens via Discord.js |
| **Firebase FCM** | Push notifications para mobile |
| **OneSignal** | Push notifications multi-plataforma |

### Monitoring & Analytics (6 ferramentas)
| Feature | O que configura |
|---------|----------------|
| **Sentry** | Error tracking + performance monitoring |
| **Google Analytics 4** | Analytics no frontend com GA4 |
| **PostHog** | Product analytics open-source, backend + frontend |
| **Plausible** | Analytics leve, privacy-first, sem cookies |
| **Mixpanel** | Event tracking no backend |
| **Hotjar** | Heatmaps e session recordings no frontend |

### Search (4 engines)
| Opcao | O que configura |
|-------|----------------|
| **Meilisearch** | Busca full-text, indexacao, docker service |
| **Algolia** | Busca gerenciada, alta performance |
| **Elasticsearch** | Busca avancada, aggregations, docker service |
| **Typesense** | Alternativa leve ao Algolia, docker service |

### Email (4 provedores)
| Opcao | O que configura |
|-------|----------------|
| **SMTP** | Nodemailer com templates HTML |
| **Resend** | API moderna com React Email |
| **SendGrid** | Email transacional em escala |
| **Amazon SES** | Alto volume, baixo custo na AWS |

### Storage (5 opcoes)
| Opcao | O que configura |
|-------|----------------|
| **MinIO** | S3-compatible local, docker service |
| **AWS S3** | Upload, download, presigned URLs |
| **Cloudflare R2** | S3-compatible sem egress fees |
| **Cloudinary** | Media management com transformacoes |
| **UploadThing** | Upload simples para Next.js/React |

### BaaS (4 opcoes)
| Opcao | O que configura |
|-------|----------------|
| **Supabase** | Client completo: storage, database, auth (backend + frontend) |
| **Firebase** | Admin SDK + client: Auth, Firestore, Storage, Messaging |
| **Neon DB** | PostgreSQL serverless para edge functions |
| **Upstash Redis** | Redis serverless via REST API |

### CMS (2 opcoes)
| Opcao | O que configura |
|-------|----------------|
| **Strapi** | REST API client com CRUD completo |
| **Sanity** | Client com queries GROQ e mutations |

### Feature Flags (2 opcoes)
| Opcao | O que configura |
|-------|----------------|
| **Flagsmith** | Feature toggles open-source, self-hostable |
| **LaunchDarkly** | Feature flags enterprise-grade |

### Testing (2 opcoes)
| Opcao | O que configura |
|-------|----------------|
| **Vitest + Supertest** | Unit tests + HTTP tests, config pronta |
| **Playwright** | E2E tests com config e teste de exemplo |

### Security
| Feature | O que configura |
|---------|----------------|
| **reCAPTCHA** | Verificacao de bots com Google reCAPTCHA v3 |
| **2FA/TOTP** | Autenticacao de dois fatores com QR code |

### Extras
| Feature | O que configura |
|---------|----------------|
| **WebSockets** | Socket.IO com rooms, broadcast e notificacoes |
| **Tailwind CSS** | Config + paginas SaaS prontas (landing, login, dashboard) |
| **CI/CD** | GitHub Actions + Dockerfiles multi-stage |
| **i18n** | Internacionalizacao pt-BR + en |
| **Cron Jobs** | Tarefas agendadas com node-cron |
| **Inngest** | Event-driven background jobs |
| **PDFKit** | Gerar PDFs (notas fiscais, relatorios) |
| **Puppeteer** | HTML to PDF, screenshots |
| **ViaCEP** | Consulta de CEP |
| **Google Maps** | Maps, Places, Geocoding, Directions |
| **Mapbox** | Geocoding, directions, places |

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

### Infraestrutura
| Feature | O que configura |
|---------|----------------|
| **Redis** | Service com ioredis, docker service |
| **BullMQ** | Queue config, worker de exemplo, auto-habilita Redis |
| **RabbitMQ** | Producer/consumer, docker service |
| **PM2** | ecosystem.config.cjs, cluster mode, zero-downtime |
| **Multi-tenant** | Middleware de isolamento por header/subdomain |

## Presets

Use `--preset <nome>` pra criar projetos com configuracoes prontas:

| Preset | Stack | Descricao |
|--------|-------|-----------|
| `saas-starter` | NestJS + Next.js + PostgreSQL | Stack completa: auth, billing, RBAC, Sentry, dashboard |
| `saas-multi-tenant` | NestJS + Next.js + PostgreSQL | SaaS B2B com isolamento por tenant |
| `ecommerce` | NestJS + Next.js + PostgreSQL | Loja online com pagamentos e storage |
| `api-platform` | Fastify + Next.js + PostgreSQL | API robusta com docs, Sentry e Health Checks |
| `realtime-app` | NestJS + Next.js + PostgreSQL | App com comunicacao em tempo real |
| `minimal` | Express + Next.js + PostgreSQL | Minimo necessario pra comecar |
| `ai-saas` | NestJS + Next.js + PostgreSQL | SaaS com IA: OpenAI, Anthropic, LangChain, Clerk, PostHog |
| `devtool` | NestJS + Next.js + PostgreSQL | Dev tool: GitHub Auth, tRPC, Sentry, Playwright, Flagsmith |
| `brazil-saas` | NestJS + Next.js + PostgreSQL | SaaS BR: Mercado Pago, PagSeguro, Asaas, ViaCEP, WhatsApp |
| `marketplace` | NestJS + Next.js + PostgreSQL | Marketplace: Algolia, Cloudinary, Stripe, Mercado Pago |
| `mobile-backend` | Fastify + Next.js + PostgreSQL | Backend mobile: FCM, OneSignal, Twilio, Apple Auth, 2FA |
| `content-platform` | NestJS + Next.js + PostgreSQL | Plataforma de conteudo: Sanity, Meilisearch, PostHog, i18n |

```bash
# Exemplo
npx plazercli --preset ai-saas --name minha-plataforma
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
│   │   │   ├── auth/           # JWT, Magic Link, 11 OAuth, Clerk, Auth0, 2FA
│   │   │   ├── rbac/           # Roles + CASL
│   │   │   ├── organizations/  # Workspaces + convites
│   │   │   ├── billing/        # Stripe subscriptions
│   │   │   ├── database/       # Prisma/Mongoose
│   │   │   ├── infra/          # Redis, Email, Storage, Sentry, PDF
│   │   │   ├── queue/          # Workers e jobs
│   │   │   ├── jobs/           # Cron jobs + Inngest
│   │   │   ├── health/         # Health checks
│   │   │   ├── trpc/           # tRPC router
│   │   │   ├── graphql/        # GraphQL schema + resolvers
│   │   │   ├── websockets/     # Socket.IO
│   │   │   ├── analytics/      # PostHog, Mixpanel
│   │   │   ├── feature-flags/  # Flagsmith, LaunchDarkly
│   │   │   ├── common/         # Validation, Logging, Compression
│   │   │   ├── integrations/   # AI, Payments, Communication, Maps, etc.
│   │   │   ├── routes/
│   │   │   └── config/
│   │   ├── prisma/
│   │   └── .env
│   └── web/                    # Frontend
│       └── src/
│           ├── lib/            # Supabase, Firebase clients
│           └── analytics/      # GA4, Plausible, Hotjar
├── e2e/                        # Playwright tests
├── docker-compose.yml
├── playwright.config.ts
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
| RBAC / Zod / Rate Limiting / Pino / Swagger / Health Checks | Sim |
| Tailwind / CI/CD | Sim |
| Redis / SMTP / PM2 | Sim |

## Liz - AI Agent

Todo projeto gerado vem com a **Liz**, uma agente de IA configurada pra conhecer a arquitetura do projeto.

### O que a Liz sabe
- Toda a stack escolhida e as 93 configuracoes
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
"Liz, configura o PostHog para tracking de eventos"
"Liz, adiciona busca com Algolia nos produtos"
```

## Como Funciona

### Fluxo interativo (8 steps, 31 perguntas)

```
Step 1/8 — Stack Principal
 1. Modo (Custom ou Preset)
 2. Nome do projeto              (validado como pacote npm)
 3. Descricao                    (texto)
 4. Runtime                      pnpm | bun | npm
 5. Banco de dados               PostgreSQL | MySQL | MongoDB | None
 6. Frontend                     Next.js | React | Vue | Angular
 7. Backend                      NestJS | Express | Fastify

Step 2/8 — Autenticacao
 8. OAuth providers              Google | GitHub | Apple | Discord | Facebook |
                                 Microsoft | LinkedIn | Twitter | Spotify
 9. Auth methods                 JWT | Magic Link
10. Auth services                Clerk | NextAuth | Auth0 | Supabase Auth | 2FA/TOTP

Step 3/8 — SaaS Features
11. SaaS                         RBAC | Organizations | Stripe Billing

Step 4/8 — API Quality & Patterns
12. API                          Zod | Rate Limiting | Pino | Swagger |
                                 tRPC | GraphQL | Health Checks

Step 5/8 — Infraestrutura
13. Multi-tenant                 sim | nao
14. Email                        SMTP | Resend | SendGrid | Amazon SES
15. Redis                        sim | nao
16. Filas/Jobs                   BullMQ | RabbitMQ | Inngest | None
17. Storage                      MinIO | AWS S3 | Cloudflare R2 |
                                 Cloudinary | UploadThing
18. Search                       Meilisearch | Algolia | Elasticsearch | Typesense
19. Scheduling                   node-cron | Inngest

Step 6/8 — Integracoes
20. Pagamentos                   Stripe | PayPal | Mercado Pago | AbacatePay |
                                 Paddle | Lemon Squeezy | PagSeguro | Asaas
21. Comunicacao                  WhatsApp | Twilio SMS | Telegram Bot |
                                 Slack | Discord | Firebase FCM | OneSignal
22. AI                           OpenAI | Anthropic | Google Gemini |
                                 Vercel AI SDK | LangChain
23. Outras                       ViaCEP | Google Maps | Mapbox

Step 7/8 — Monitoring & Analytics
24. Monitoring                   Sentry | Google Analytics | PostHog |
                                 Plausible | Mixpanel | Hotjar

Step 8/8 — Extras
25. Testes                       Vitest + Supertest | Playwright
26. PDF                          PDFKit | Puppeteer
27. CMS                          Strapi | Sanity
28. BaaS                         Supabase | Firebase | Neon DB | Upstash Redis
29. Feature Flags                Flagsmith | LaunchDarkly
30. Extras                       Tailwind | CI/CD | WebSockets | i18n | Compression
31. PM2                          sim | nao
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

O PlazerCLI tem um site de documentacao completo com 63 paginas cobrindo todas as features:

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
| Autenticacao | Visao Geral, JWT, Magic Link, Google OAuth, GitHub OAuth, Outros OAuth, Auth Services |
| SaaS Features | RBAC, Organizations, Stripe Billing |
| API Quality | Zod, Rate Limiting, Pino, Swagger, tRPC, GraphQL |
| Infraestrutura | Redis, Email, Storage, WebSockets, Filas, Multi-tenant, PM2 |
| AI & ML | Visao Geral, OpenAI, Anthropic |
| Pagamentos | Visao Geral, Stripe, Mercado Pago, Outros Gateways |
| Analytics | Sentry, Analytics (GA4, PostHog, Plausible, Mixpanel, Hotjar) |
| Search | Meilisearch, Algolia, Elasticsearch, Typesense |
| Comunicacao | WhatsApp, Twilio, Telegram, Slack, Discord, FCM, OneSignal |
| Extras | Tailwind, CI/CD, i18n, Testing, Feature Flags, CMS, BaaS |
| Integracoes | ViaCEP, AbacatePay |
| Avancado | Liz AI Agent, Docker, Variaveis de Ambiente |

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
