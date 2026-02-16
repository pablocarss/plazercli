export interface DocPage {
  slug: string;
  title: string;
  description: string;
  sections: { heading?: string; content: string }[];
}

export const docs: DocPage[] = [
  // ============================================================================
  // CATEGORIA 1: COMECANDO
  // ============================================================================

  // --------------------------------------------------------------------------
  // Introducao (slug: '')
  // --------------------------------------------------------------------------
  {
    slug: '',
    title: 'Introducao',
    description: 'Visao geral do PlazerCLI, o gerador de projetos fullstack SaaS pronto para producao.',
    sections: [
      {
        content: `
<p>O <strong>PlazerCLI</strong> e um gerador de projetos fullstack que cria boilerplates completos para aplicacoes SaaS, e-commerce, APIs e apps em tempo real. Em poucos segundos voce tem um monorepo com frontend, backend, banco de dados, autenticacao, billing e dezenas de features — tudo ja integrado e pronto para rodar.</p>

<blockquote>
  <p>Pare de perder dias configurando projetos. O PlazerCLI gera em segundos o que levaria semanas para montar manualmente.</p>
</blockquote>
`
      },
      {
        heading: 'O que o PlazerCLI gera?',
        content: `
<ul>
  <li><strong>Monorepo</strong> com <code>apps/api</code> (backend) e <code>apps/web</code> (frontend)</li>
  <li><strong>4 opcoes de frontend:</strong> Next.js, React/Vite, Vue, Angular — todos com Tailwind CSS</li>
  <li><strong>3 opcoes de backend:</strong> NestJS, Express, Fastify — todos com TypeScript strict</li>
  <li><strong>Banco de dados:</strong> PostgreSQL ou MySQL (Prisma ORM) ou MongoDB (Mongoose ODM)</li>
  <li><strong>Autenticacao:</strong> 11 OAuth providers (Google, GitHub, Apple, Facebook, Microsoft, LinkedIn, Twitter, Spotify, Discord) + JWT, Magic Link, Clerk, NextAuth, Auth0, Supabase Auth, 2FA/TOTP</li>
  <li><strong>SaaS features:</strong> RBAC com CASL, Organizations/Workspaces, Stripe Billing</li>
  <li><strong>API quality:</strong> Zod, Rate Limiting, Pino, Swagger, tRPC, GraphQL, Health Checks, Compression</li>
  <li><strong>Pagamentos:</strong> Stripe, PayPal, Mercado Pago, AbacatePay, Paddle, Lemon Squeezy, PagSeguro, Asaas</li>
  <li><strong>AI/ML:</strong> OpenAI, Anthropic, Google Gemini, Vercel AI SDK, LangChain</li>
  <li><strong>Comunicacao:</strong> WhatsApp, Twilio SMS, Telegram, Slack, Discord, Firebase FCM, OneSignal</li>
  <li><strong>Analytics:</strong> Sentry, Google Analytics, PostHog, Plausible, Mixpanel, Hotjar</li>
  <li><strong>Search:</strong> Meilisearch, Algolia, Elasticsearch, Typesense</li>
  <li><strong>Email:</strong> SMTP, Resend, SendGrid, Amazon SES</li>
  <li><strong>Storage:</strong> MinIO, AWS S3, Cloudflare R2, Cloudinary, UploadThing</li>
  <li><strong>BaaS:</strong> Supabase, Firebase, Neon DB, Upstash Redis</li>
  <li><strong>Infra:</strong> Redis, BullMQ/RabbitMQ, Inngest, WebSockets, Docker Compose</li>
  <li><strong>DevOps:</strong> CI/CD, Docker multi-stage, PM2, Feature Flags (Flagsmith, LaunchDarkly)</li>
  <li><strong>Testing:</strong> Vitest + Supertest, Playwright E2E</li>
  <li><strong>CMS:</strong> Strapi, Sanity</li>
</ul>
`
      },
      {
        heading: 'Conheca a Liz',
        content: `
<p>Cada projeto gerado pelo PlazerCLI vem com a <strong>Liz</strong>, uma agente de IA pre-configurada que conhece toda a stack do seu projeto. Ela e configurada automaticamente em tres arquivos:</p>

<ul>
  <li><strong>AGENTS.md</strong> — para Claude Code e GitHub Copilot</li>
  <li><strong>.cursor/rules/liz.mdc</strong> — para Cursor AI</li>
  <li><strong>CLAUDE.md</strong> — para Claude Code (instrucoes especificas)</li>
</ul>

<p>A Liz sabe quais frameworks voce escolheu, quais features estao ativadas, onde fica cada arquivo e quais convencoes seguir. Basta abrir seu editor com IA e pedir para ela criar endpoints, models, integracoes — tudo seguindo a arquitetura do projeto.</p>
`
      },
      {
        heading: 'Filosofia',
        content: `
<ul>
  <li><strong>Zero config manual</strong> — tudo ja vem integrado e conectado (auto-wiring)</li>
  <li><strong>Production-ready</strong> — TypeScript strict, error handling, Docker, CI/CD</li>
  <li><strong>Flexivel</strong> — escolha exatamente o que precisa, sem bloatware</li>
  <li><strong>Opinativo mas extensivel</strong> — padroes solidos que voce pode customizar</li>
  <li><strong>AI-first</strong> — projetos otimizados para desenvolvimento assistido por IA</li>
</ul>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Instalacao
  // --------------------------------------------------------------------------
  {
    slug: 'installation',
    title: 'Instalacao',
    description: 'Requisitos do sistema, instalacao global vs npx e verificacao.',
    sections: [
      {
        heading: 'Requisitos',
        content: `
<table>
  <thead>
    <tr><th>Requisito</th><th>Versao minima</th><th>Nota</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Node.js</strong></td><td>18.0.0+</td><td>Recomendado: LTS 20.x ou 22.x</td></tr>
    <tr><td><strong>npm / pnpm / bun</strong></td><td>npm 9+, pnpm 8+, bun 1+</td><td>Voce escolhe o runtime no wizard</td></tr>
    <tr><td><strong>Git</strong></td><td>2.x</td><td>Para inicializar o repositorio</td></tr>
    <tr><td><strong>Docker</strong></td><td>20+ (opcional)</td><td>Para rodar PostgreSQL, Redis, etc.</td></tr>
  </tbody>
</table>

<p>Verifique sua versao do Node:</p>
<pre><code>node --version
# v20.11.0 ou superior</code></pre>
`
      },
      {
        heading: 'Instalacao global (recomendado)',
        content: `
<p>Instalar globalmente permite usar o comando <code>plazercli</code> de qualquer lugar:</p>

<pre><code># Com npm
npm install -g plazercli

# Com pnpm
pnpm add -g plazercli

# Com bun
bun add -g plazercli</code></pre>

<p>Apos instalar, verifique:</p>

<pre><code>plazercli --version
# 2.0.0</code></pre>
`
      },
      {
        heading: 'Uso com npx (sem instalar)',
        content: `
<p>Se preferir nao instalar globalmente, use <code>npx</code> para executar diretamente:</p>

<pre><code>npx plazercli</code></pre>

<p>Ou com <code>pnpm</code>:</p>

<pre><code>pnpm dlx plazercli</code></pre>

<p>Ou com <code>bunx</code>:</p>

<pre><code>bunx plazercli</code></pre>
`
      },
      {
        heading: 'Atualizacao',
        content: `
<p>Para atualizar para a versao mais recente:</p>

<pre><code># npm
npm update -g plazercli

# pnpm
pnpm update -g plazercli

# Verificar versao atual
plazercli --version</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Quick Start
  // --------------------------------------------------------------------------
  {
    slug: 'quick-start',
    title: 'Quick Start',
    description: 'Crie seu primeiro projeto em 3 minutos com os 3 modos de uso.',
    sections: [
      {
        heading: 'Modo 1: Interativo (padrao)',
        content: `
<p>O modo interativo guia voce por cada escolha com um wizard no terminal:</p>

<pre><code>plazercli</code></pre>

<p>O wizard vai perguntar:</p>
<ol>
  <li>Nome do projeto</li>
  <li>Descricao</li>
  <li>Runtime (npm, pnpm ou bun)</li>
  <li>Framework frontend (Next.js, React/Vite, Vue, Angular)</li>
  <li>Framework backend (NestJS, Express, Fastify)</li>
  <li>Banco de dados (PostgreSQL, MySQL, MongoDB, nenhum)</li>
  <li>Metodos de autenticacao</li>
  <li>Features SaaS (RBAC, Organizations, Billing)</li>
  <li>API quality (Zod, Rate Limiting, Logging, Swagger)</li>
  <li>Infra (Redis, filas, SMTP, MinIO, WebSockets)</li>
  <li>Integracoes (Stripe, Mercado Pago, WhatsApp, etc.)</li>
</ol>
`
      },
      {
        heading: 'Modo 2: Preset (rapido)',
        content: `
<p>Use um preset pre-configurado para pular o wizard:</p>

<pre><code># SaaS completo com todas as features
plazercli --preset saas-starter --name meu-saas

# E-commerce com pagamentos
plazercli --preset ecommerce --name minha-loja

# API robusta com Fastify
plazercli --preset api-platform --name minha-api

# App com WebSockets em tempo real
plazercli --preset realtime-app --name meu-chat

# Minimo necessario
plazercli --preset minimal --name meu-app</code></pre>

<p>Veja todos os presets disponiveis na pagina <a href="/docs/presets">Presets</a>.</p>
`
      },
      {
        heading: 'Modo 3: --yes (defaults)',
        content: `
<p>O modo <code>--yes</code> usa valores padrao para tudo (Next.js + Express + PostgreSQL):</p>

<pre><code>plazercli --yes --name meu-projeto</code></pre>

<p>Isso gera um projeto com a stack mais simples possivel, sem features extras.</p>
`
      },
      {
        heading: 'Rodando o projeto',
        content: `
<p>Apos gerar o projeto, siga estes passos:</p>

<pre><code># 1. Entrar no diretorio
cd meu-projeto

# 2. Subir a infra (PostgreSQL, Redis, etc.)
docker compose up -d

# 3. Instalar dependencias (se nao foram instaladas automaticamente)
pnpm install

# 4. Configurar o banco de dados (se usar Prisma)
cd apps/api && npx prisma db push && cd ../..

# 5. Iniciar o desenvolvimento
pnpm run dev</code></pre>

<p>Seu projeto estara disponivel em:</p>
<ul>
  <li><strong>Frontend:</strong> <code>http://localhost:3000</code></li>
  <li><strong>Backend API:</strong> <code>http://localhost:3001</code></li>
  <li><strong>Health check:</strong> <code>http://localhost:3001/api/health</code></li>
  <li><strong>Swagger docs:</strong> <code>http://localhost:3001/api/docs</code> (se habilitado)</li>
</ul>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // CLI Reference
  // --------------------------------------------------------------------------
  {
    slug: 'cli',
    title: 'Referencia da CLI',
    description: 'Todas as flags e opcoes de linha de comando do PlazerCLI.',
    sections: [
      {
        heading: 'Uso basico',
        content: `
<pre><code>plazercli [opcoes]</code></pre>
`
      },
      {
        heading: 'Flags disponiveis',
        content: `
<table>
  <thead>
    <tr><th>Flag</th><th>Alias</th><th>Descricao</th><th>Exemplo</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><code>--version</code></td>
      <td><code>-v</code></td>
      <td>Mostra a versao do PlazerCLI</td>
      <td><code>plazercli -v</code></td>
    </tr>
    <tr>
      <td><code>--name &lt;name&gt;</code></td>
      <td><code>-n</code></td>
      <td>Define o nome do projeto (deve ser valido para npm)</td>
      <td><code>plazercli -n meu-app</code></td>
    </tr>
    <tr>
      <td><code>--yes</code></td>
      <td><code>-y</code></td>
      <td>Pula todas as perguntas usando valores padrao</td>
      <td><code>plazercli -y -n app</code></td>
    </tr>
    <tr>
      <td><code>--preset &lt;preset&gt;</code></td>
      <td><code>-p</code></td>
      <td>Usa um preset pre-configurado</td>
      <td><code>plazercli -p saas-starter</code></td>
    </tr>
    <tr>
      <td><code>--dry-run</code></td>
      <td>-</td>
      <td>Mostra o que seria gerado sem criar arquivos</td>
      <td><code>plazercli --dry-run</code></td>
    </tr>
    <tr>
      <td><code>--save-config &lt;path&gt;</code></td>
      <td>-</td>
      <td>Salva a configuracao escolhida em um arquivo JSON</td>
      <td><code>plazercli --save-config config.json</code></td>
    </tr>
    <tr>
      <td><code>--config &lt;path&gt;</code></td>
      <td>-</td>
      <td>Carrega configuracao de um arquivo JSON</td>
      <td><code>plazercli --config config.json</code></td>
    </tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Combinando flags',
        content: `
<p>As flags podem ser combinadas livremente:</p>

<pre><code># Gerar com preset e nome
plazercli --preset saas-starter --name meu-saas

# Dry run de um preset para ver o que seria gerado
plazercli --preset ecommerce --name loja --dry-run

# Salvar configuracao interativa para reusar depois
plazercli --save-config minha-stack.json

# Reusar configuracao salva
plazercli --config minha-stack.json --name novo-projeto</code></pre>
`
      },
      {
        heading: 'Configuracao reutilizavel',
        content: `
<p>O recurso de <code>--save-config</code> e <code>--config</code> permite criar templates de projeto reutilizaveis. O arquivo JSON salvo contem todas as escolhas feitas no wizard:</p>

<pre><code>{
  "runtime": "pnpm",
  "frontend": "nextjs",
  "backend": "nestjs",
  "database": "postgresql",
  "auth": { "jwt": true, "magicLink": true, "googleOAuth": false },
  "rbac": true,
  "organizations": true,
  "stripeBilling": true,
  "zod": true,
  "rateLimiting": true,
  "logging": true,
  "swagger": true,
  "redis": true,
  "queue": "bullmq",
  "smtp": true,
  "tailwind": true,
  "cicd": true
}</code></pre>

<p>Compartilhe este arquivo com sua equipe para garantir que todos usem a mesma stack.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Presets
  // --------------------------------------------------------------------------
  {
    slug: 'presets',
    title: 'Presets',
    description: 'Os 6 presets pre-configurados para diferentes tipos de aplicacao.',
    sections: [
      {
        content: `
<p>Presets sao conjuntos de configuracao pre-definidos que permitem gerar projetos otimizados para casos de uso especificos. Use <code>--preset &lt;nome&gt;</code> na CLI.</p>
`
      },
      {
        heading: 'saas-starter',
        content: `
<p><strong>Stack completa para SaaS: auth, billing, RBAC, dashboard</strong></p>
<p>O preset mais completo para quem quer lancar um SaaS rapidamente.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>NestJS</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma)</td></tr>
    <tr><td>Auth</td><td>JWT + Magic Link + Google OAuth</td></tr>
    <tr><td>SaaS</td><td>RBAC + Organizations + Stripe Billing</td></tr>
    <tr><td>API</td><td>Zod + Rate Limiting + Logging + Swagger</td></tr>
    <tr><td>Infra</td><td>Redis + BullMQ + SMTP + PM2</td></tr>
    <tr><td>DevOps</td><td>CI/CD + Docker</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset saas-starter --name meu-saas</code></pre>
`
      },
      {
        heading: 'saas-multi-tenant',
        content: `
<p><strong>SaaS com isolamento por tenant, ideal para B2B</strong></p>
<p>Similar ao SaaS Starter, mas com multi-tenancy habilitado. Cada cliente (tenant) tem seus dados isolados via header <code>x-tenant-id</code> ou subdomain.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>NestJS</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma com tenantId)</td></tr>
    <tr><td>Auth</td><td>JWT + Google OAuth</td></tr>
    <tr><td>Multi-tenant</td><td>Sim (header/subdomain)</td></tr>
    <tr><td>SaaS</td><td>RBAC + Organizations + Stripe Billing</td></tr>
    <tr><td>Storage</td><td>MinIO (S3-compatible)</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset saas-multi-tenant --name meu-b2b</code></pre>
`
      },
      {
        heading: 'ecommerce',
        content: `
<p><strong>Loja online com pagamentos, storage e email</strong></p>
<p>Otimizado para e-commerce com multiplas integracoes de pagamento e servicos de comunicacao.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>NestJS</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma)</td></tr>
    <tr><td>Auth</td><td>JWT + Google OAuth</td></tr>
    <tr><td>Pagamentos</td><td>Stripe + Mercado Pago</td></tr>
    <tr><td>Comunicacao</td><td>WhatsApp + SMTP</td></tr>
    <tr><td>Endereco</td><td>ViaCEP (busca CEP)</td></tr>
    <tr><td>Storage</td><td>MinIO (imagens de produtos)</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset ecommerce --name minha-loja</code></pre>
`
      },
      {
        heading: 'api-platform',
        content: `
<p><strong>API robusta com docs, rate limiting, logging e monitoramento</strong></p>
<p>Para quem precisa de uma API performatica com Fastify, sem features SaaS extras.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>Fastify (alta performance)</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma)</td></tr>
    <tr><td>Auth</td><td>JWT</td></tr>
    <tr><td>RBAC</td><td>Sim</td></tr>
    <tr><td>API Quality</td><td>Zod + Rate Limiting + Logging + Swagger</td></tr>
    <tr><td>Infra</td><td>Redis + BullMQ + PM2</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset api-platform --name minha-api</code></pre>
`
      },
      {
        heading: 'realtime-app',
        content: `
<p><strong>App com WebSockets, filas e Redis para comunicacao em tempo real</strong></p>
<p>Ideal para chats, dashboards em tempo real, notificacoes push e colaboracao.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>NestJS</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma)</td></tr>
    <tr><td>Auth</td><td>JWT</td></tr>
    <tr><td>WebSockets</td><td>Socket.IO</td></tr>
    <tr><td>Filas</td><td>BullMQ</td></tr>
    <tr><td>Cache</td><td>Redis</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset realtime-app --name meu-chat</code></pre>
`
      },
      {
        heading: 'minimal',
        content: `
<p><strong>Minimo necessario: frontend + backend + banco</strong></p>
<p>Para projetos simples ou para quem quer adicionar features gradualmente.</p>

<table>
  <thead><tr><th>Feature</th><th>Configuracao</th></tr></thead>
  <tbody>
    <tr><td>Frontend</td><td>Next.js + Tailwind CSS</td></tr>
    <tr><td>Backend</td><td>Express</td></tr>
    <tr><td>Banco</td><td>PostgreSQL (Prisma)</td></tr>
    <tr><td>Auth</td><td>Nenhuma</td></tr>
    <tr><td>Extras</td><td>Nenhum</td></tr>
  </tbody>
</table>

<pre><code>plazercli --preset minimal --name meu-app</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Arquitetura
  // --------------------------------------------------------------------------
  {
    slug: 'architecture',
    title: 'Arquitetura',
    description: 'Estrutura monorepo, arvore de diretorios e fluxo de auto-wiring.',
    sections: [
      {
        heading: 'Estrutura monorepo',
        content: `
<p>Todo projeto gerado pelo PlazerCLI segue uma estrutura de <strong>monorepo</strong> com dois workspaces principais:</p>

<pre><code>meu-projeto/
├── apps/
│   ├── api/                    # Backend
│   │   ├── src/
│   │   │   ├── config/         # Configuracoes (env, cors, etc.)
│   │   │   ├── routes/         # Rotas da API
│   │   │   ├── middlewares/    # Middlewares (Express) ou plugins (Fastify)
│   │   │   ├── database/       # Prisma service ou Mongoose connection
│   │   │   ├── auth/           # Autenticacao (se habilitada)
│   │   │   ├── rbac/           # Roles e permissoes (se habilitado)
│   │   │   ├── organizations/  # Workspaces (se habilitado)
│   │   │   ├── billing/        # Stripe Billing (se habilitado)
│   │   │   ├── common/         # Validacao, throttle, logger, swagger
│   │   │   ├── infra/          # Redis, email, storage
│   │   │   ├── queue/          # BullMQ ou RabbitMQ workers
│   │   │   ├── integrations/   # Stripe, WhatsApp, ViaCEP, etc.
│   │   │   ├── tenant/         # Multi-tenant middleware (se habilitado)
│   │   │   ├── websockets/     # Socket.IO gateway (se habilitado)
│   │   │   ├── app.ts          # App principal (Express/Fastify)
│   │   │   ├── app.module.ts   # Module principal (NestJS)
│   │   │   └── index.ts        # Entry point
│   │   ├── prisma/             # Schema do banco (se usar Prisma)
│   │   │   └── schema.prisma
│   │   ├── .env                # Variaveis de ambiente
│   │   └── package.json
│   └── web/                    # Frontend
│       ├── src/
│       │   ├── app/            # Paginas (Next.js)
│       │   └── ...
│       └── package.json
├── docker-compose.yml          # Infra (PostgreSQL, Redis, etc.)
├── .env.example                # Template de variaveis
├── .gitignore
├── .editorconfig
├── .nvmrc
├── AGENTS.md                   # Liz AI agent config
├── CLAUDE.md                   # Claude Code config
├── README.md                   # Documentacao gerada
└── package.json                # Root package com scripts</code></pre>
`
      },
      {
        heading: 'Scripts do root package.json',
        content: `
<p>O <code>package.json</code> raiz contem scripts para gerenciar todo o monorepo:</p>

<pre><code>{
  "scripts": {
    "dev": "npm run dev:api & npm run dev:web",
    "dev:api": "cd apps/api && npm run dev",
    "dev:web": "cd apps/web && npm run dev",
    "build": "npm run build:api && npm run build:web",
    "build:api": "cd apps/api && npm run build",
    "build:web": "cd apps/web && npm run build"
  }
}</code></pre>

<p>Se voce escolheu <code>pnpm</code> como runtime, o projeto usa <code>pnpm-workspace.yaml</code> para gerenciar os workspaces nativamente.</p>
`
      },
      {
        heading: 'Auto-wiring',
        content: `
<p>O <strong>auto-wiring</strong> e o processo que conecta automaticamente todas as features escolhidas. Dependendo do backend:</p>

<h4>NestJS</h4>
<p>O arquivo <code>app.module.ts</code> e reescrito automaticamente com todos os modulos importados:</p>

<pre><code>import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RbacModule } from './rbac/rbac.module';
import { OrganizationsModule } from './organizations/organizations.module';
import { BillingModule } from './billing/billing.module';
import { ThrottleModule } from './common/throttle/throttle.module';
import { LoggerModule } from './common/logger/logger.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    RbacModule,
    OrganizationsModule,
    BillingModule,
    ThrottleModule,
    LoggerModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}</code></pre>

<h4>Express</h4>
<p>O arquivo <code>app.ts</code> registra automaticamente todos os routers e middlewares:</p>

<pre><code>app.use('/api/auth', authRouter);
app.use('/api/auth/magic-link', magicLinkRouter);
app.use('/api/organizations', organizationsRouter);
app.use('/api/billing', billingRouter);
setupSwagger(app);</code></pre>

<h4>Fastify</h4>
<p>O arquivo <code>app.ts</code> registra automaticamente todos os plugins:</p>

<pre><code>await app.register(rateLimitPlugin);
await app.register(swaggerPlugin);
await app.register(tenantPlugin);
await app.register(authRoutes);
await app.register(billingRoutes);</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<p>Cada feature adicionada injeta suas variaveis no arquivo <code>.env</code> automaticamente. Um projeto completo pode ter:</p>

<pre><code># Server
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/meu_projeto

# Authentication
JWT_SECRET=change-me-in-production-use-a-strong-secret
JWT_EXPIRES_IN=7d

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback

# Stripe Billing
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_FREE=
STRIPE_PRICE_PRO=
STRIPE_PRICE_ENTERPRISE=

# Redis
REDIS_URL=redis://localhost:6379

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW_MS=60000

# Logging
LOG_LEVEL=info

# Organizations
APP_URL=http://localhost:3000</code></pre>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 2: STACK
  // ============================================================================

  // --------------------------------------------------------------------------
  // Frontend
  // --------------------------------------------------------------------------
  {
    slug: 'frontend',
    title: 'Frontend',
    description: 'Os 4 frameworks frontend suportados: Next.js, React/Vite, Vue e Angular.',
    sections: [
      {
        content: `
<p>O PlazerCLI suporta 4 frameworks frontend. Todos sao configurados com TypeScript e, se habilitado, Tailwind CSS. O frontend e gerado em <code>apps/web/</code>.</p>
`
      },
      {
        heading: 'Next.js',
        content: `
<p>O framework padrao e recomendado. Usa o App Router (Next.js 14+) com Server Components.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/web/
├── src/
│   └── app/
│       ├── layout.tsx        # Layout raiz com metadata
│       ├── page.tsx          # Pagina inicial
│       └── globals.css       # Estilos globais
├── public/
├── next.config.ts
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Exemplo do layout gerado:</strong></p>
<pre><code>import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'meu-projeto',
  description: 'Descricao do projeto',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    &lt;html lang="pt-BR"&gt;
      &lt;body&gt;{children}&lt;/body&gt;
    &lt;/html&gt;
  );
}</code></pre>

<p><strong>Scripts:</strong> <code>dev</code> (next dev), <code>build</code> (next build), <code>start</code> (next start), <code>lint</code> (next lint)</p>
`
      },
      {
        heading: 'React + Vite',
        content: `
<p>React com Vite para quem prefere uma SPA (Single Page Application) rapida.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/web/
├── src/
│   ├── App.tsx               # Componente principal
│   ├── main.tsx              # Entry point com React 18 createRoot
│   └── index.css             # Estilos globais
├── public/
├── index.html                # HTML template
├── vite.config.ts            # Vite config (porta 3000)
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Scripts:</strong> <code>dev</code> (vite), <code>build</code> (tsc -b && vite build), <code>preview</code> (vite preview)</p>
`
      },
      {
        heading: 'Vue',
        content: `
<p>Vue 3 com Composition API e Vue Router, rodando sobre Vite.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/web/
├── src/
│   ├── App.vue               # Componente raiz
│   ├── main.ts               # Entry point com createApp
│   └── style.css             # Estilos globais
├── public/
├── index.html
├── vite.config.ts            # Plugin @vitejs/plugin-vue
├── env.d.ts                  # Tipos do Vite
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Scripts:</strong> <code>dev</code> (vite), <code>build</code> (vue-tsc -b && vite build), <code>preview</code> (vite preview)</p>
`
      },
      {
        heading: 'Angular',
        content: `
<p>Angular 19+ com Standalone Components (sem NgModules).</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/web/
├── src/
│   ├── app/
│   │   └── app.component.ts  # Componente standalone
│   ├── main.ts               # bootstrapApplication
│   ├── index.html
│   └── styles.css            # Estilos globais
├── angular.json              # Angular CLI config
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Scripts:</strong> <code>dev</code> (ng serve --port 3000), <code>build</code> (ng build), <code>lint</code> (ng lint)</p>
`
      },
      {
        heading: 'Tailwind CSS',
        content: `
<p>Se habilitado, o Tailwind CSS e configurado automaticamente para qualquer framework frontend. Alem disso, paginas SaaS pre-desenhadas sao geradas:</p>

<ul>
  <li><strong>Landing page</strong> — hero, features, pricing, CTA</li>
  <li><strong>Login / Register</strong> — formularios de autenticacao</li>
  <li><strong>Dashboard</strong> — layout com sidebar e conteudo</li>
  <li><strong>Pricing</strong> — tabela de planos (Free, Pro, Enterprise)</li>
</ul>

<p>Todas as paginas usam classes utilitarias do Tailwind e sao responsivas.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Backend
  // --------------------------------------------------------------------------
  {
    slug: 'backend',
    title: 'Backend',
    description: 'Os 3 frameworks backend suportados: NestJS, Express e Fastify.',
    sections: [
      {
        content: `
<p>O backend e gerado em <code>apps/api/</code> e roda na porta <strong>3001</strong> por padrao. Todos os backends usam TypeScript strict e vem com health check, CORS, Helmet e error handling.</p>
`
      },
      {
        heading: 'NestJS',
        content: `
<p>O framework mais completo, com arquitetura modular, decorators e injecao de dependencias. Recomendado para projetos SaaS complexos.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/api/
├── src/
│   ├── app.module.ts         # Modulo principal (auto-wired)
│   ├── app.controller.ts     # Controller com health check
│   ├── app.service.ts        # Service padrao
│   ├── main.ts               # Bootstrap + Swagger
│   ├── database/             # PrismaModule + PrismaService
│   ├── auth/                 # AuthModule, JwtStrategy, guards
│   ├── rbac/                 # RbacModule, RolesGuard, CASL
│   ├── billing/              # BillingModule, controller, service
│   └── ...
├── prisma/
│   └── schema.prisma
├── nest-cli.json
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Como features se adaptam:</strong> Cada feature gera um <code>Module</code>, <code>Controller</code> e <code>Service</code> separados. O auto-wiring importa todos os modulos no <code>AppModule</code> automaticamente.</p>

<p><strong>Scripts:</strong> <code>dev</code> (nest start --watch), <code>build</code> (nest build), <code>start</code> (node dist/main.js)</p>
`
      },
      {
        heading: 'Express',
        content: `
<p>Framework minimalista e flexivel. Cada feature gera middlewares e routers que sao registrados automaticamente no <code>app.ts</code>.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/api/
├── src/
│   ├── app.ts                # Express app (auto-wired)
│   ├── index.ts              # Server startup
│   ├── config/
│   │   └── index.ts          # Env config (port, cors, etc.)
│   ├── routes/
│   │   └── index.ts          # Router com health check
│   ├── middlewares/
│   │   ├── errorHandler.ts   # Error handler global
│   │   ├── rateLimiter.ts    # Rate limiting (se habilitado)
│   │   └── logger.ts         # Pino HTTP (se habilitado)
│   ├── auth/
│   │   ├── jwt.ts            # generateToken / verifyToken
│   │   ├── hash.ts           # bcrypt helpers
│   │   ├── auth.middleware.ts # Bearer token middleware
│   │   └── auth.routes.ts    # /login, /register
│   └── ...
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Exemplo do app.ts gerado:</strong></p>
<pre><code>import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { router } from './routes/index.js';
import { authRouter } from './auth/auth.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api', router);

app.use(errorHandler);

export { app };</code></pre>

<p><strong>Scripts:</strong> <code>dev</code> (tsx watch src/index.ts), <code>build</code> (tsc), <code>start</code> (node dist/index.js)</p>
`
      },
      {
        heading: 'Fastify',
        content: `
<p>Framework de alta performance. Features sao registradas como plugins Fastify com <code>fastify-plugin</code>.</p>

<p><strong>Estrutura gerada:</strong></p>
<pre><code>apps/api/
├── src/
│   ├── app.ts                # buildApp() function (auto-wired)
│   ├── index.ts              # Server startup
│   ├── config/
│   │   ├── index.ts          # Env config
│   │   └── logger.ts         # Pino config (se habilitado)
│   ├── routes/
│   │   └── index.ts          # registerRoutes com health check
│   ├── plugins/
│   │   ├── rateLimiter.ts    # @fastify/rate-limit (se habilitado)
│   │   └── swagger.ts        # @fastify/swagger (se habilitado)
│   ├── auth/
│   │   ├── jwt.ts            # generateToken / verifyToken
│   │   ├── hash.ts           # bcrypt helpers
│   │   ├── auth.hook.ts      # preHandler hook
│   │   └── auth.routes.ts    # Plugin de rotas
│   └── ...
├── tsconfig.json
└── package.json</code></pre>

<p><strong>Como features se adaptam:</strong> Cada feature gera um plugin Fastify que e registrado no <code>buildApp()</code>. Guards de autenticacao sao implementados como <code>preHandler</code> hooks.</p>

<p><strong>Scripts:</strong> <code>dev</code> (tsx watch src/index.ts), <code>build</code> (tsc), <code>start</code> (node dist/index.js)</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Database
  // --------------------------------------------------------------------------
  {
    slug: 'database',
    title: 'Banco de Dados',
    description: 'PostgreSQL/MySQL com Prisma ou MongoDB com Mongoose.',
    sections: [
      {
        content: `
<p>O PlazerCLI suporta 3 bancos de dados. PostgreSQL e MySQL usam <strong>Prisma ORM</strong>; MongoDB usa <strong>Mongoose ODM</strong>. Todos sao configurados com Docker Compose automaticamente.</p>
`
      },
      {
        heading: 'PostgreSQL / MySQL com Prisma',
        content: `
<p>O Prisma e o ORM padrao para bancos SQL. O PlazerCLI gera o schema, o service e os scripts de migration.</p>

<p><strong>Arquivos gerados:</strong></p>
<pre><code>apps/api/
├── prisma/
│   └── schema.prisma         # Schema do banco
├── src/
│   └── database/
│       ├── prisma.service.ts  # PrismaService (NestJS)
│       ├── prisma.module.ts   # PrismaModule global (NestJS)
│       └── prisma.ts          # Singleton client (Express/Fastify)</code></pre>

<p><strong>Schema do User gerado:</strong></p>
<pre><code>generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("users")
}</code></pre>

<p>Se <strong>multi-tenant</strong> estiver habilitado, o schema inclui o model <code>Tenant</code> e a relacao com <code>User</code>:</p>
<pre><code>model User {
  // ... campos base
  tenantId  String   @map("tenant_id")
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
  @@map("users")
}

model Tenant {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  users     User[]
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  @@map("tenants")
}</code></pre>
`
      },
      {
        heading: 'Prisma Service por framework',
        content: `
<p><strong>NestJS</strong> — Service injetavel com lifecycle hooks:</p>
<pre><code>@Injectable()
export class PrismaService extends PrismaClient
  implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }
  async onModuleDestroy() {
    await this.$disconnect();
  }
}</code></pre>

<p><strong>Express / Fastify</strong> — Singleton com cache global:</p>
<pre><code>import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;</code></pre>
`
      },
      {
        heading: 'Scripts Prisma',
        content: `
<p>Os seguintes scripts sao adicionados ao <code>package.json</code> da API:</p>

<table>
  <thead><tr><th>Script</th><th>Comando</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>db:push</code></td><td><code>prisma db push</code></td><td>Sincroniza schema com o banco (dev)</td></tr>
    <tr><td><code>db:migrate</code></td><td><code>prisma migrate dev</code></td><td>Cria e aplica migration</td></tr>
    <tr><td><code>db:studio</code></td><td><code>prisma studio</code></td><td>Abre admin visual do banco</td></tr>
    <tr><td><code>db:seed</code></td><td><code>prisma db seed</code></td><td>Roda seed do banco</td></tr>
    <tr><td><code>db:generate</code></td><td><code>prisma generate</code></td><td>Regenera o client</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'MongoDB com Mongoose',
        content: `
<p>Para MongoDB, o Mongoose ODM e usado com schemas tipados.</p>

<p><strong>Arquivos gerados:</strong></p>
<pre><code>apps/api/src/database/
├── connection.ts             # connectDB function
└── models/
    └── user.model.ts         # IUser interface + UserSchema</code></pre>

<p><strong>Model do User:</strong></p>
<pre><code>import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  name?: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema&lt;IUser&gt;(
  {
    email: { type: String, required: true, unique: true },
    name: { type: String },
    password: { type: String },
  },
  { timestamps: true }
);

export const User = mongoose.model&lt;IUser&gt;('User', UserSchema);</code></pre>

<p>Se <strong>multi-tenant</strong> estiver habilitado, a conexao suporta criar conexoes separadas por tenant usando <code>getTenantConnection(tenantId)</code>.</p>
`
      },
      {
        heading: 'Docker Compose',
        content: `
<p>O banco de dados e configurado automaticamente no <code>docker-compose.yml</code>:</p>

<pre><code># PostgreSQL
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: meu_projeto
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

# MongoDB
services:
  mongo:
    image: mongo:7
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db</code></pre>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 3: AUTENTICACAO
  // ============================================================================

  // --------------------------------------------------------------------------
  // Auth Overview
  // --------------------------------------------------------------------------
  {
    slug: 'auth',
    title: 'Autenticacao',
    description: 'Visao geral dos 16+ metodos de autenticacao do PlazerCLI v3.1.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>16+ metodos de autenticacao</strong> organizados em 3 categorias: metodos diretos, OAuth providers e auth services. Todos podem ser combinados e geram codigo real funcional.</p>
`
      },
      {
        heading: 'Metodos diretos',
        content: `
<table>
  <thead>
    <tr><th>Metodo</th><th>Descricao</th><th>Dependencias</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>JWT</strong></td>
      <td>Login tradicional com email/password + Bearer token</td>
      <td>jsonwebtoken, bcryptjs, passport-jwt</td>
    </tr>
    <tr>
      <td><strong>Magic Link</strong></td>
      <td>Login sem senha via link por email</td>
      <td>nanoid (precisa de SMTP)</td>
    </tr>
  </tbody>
</table>
`
      },
      {
        heading: 'OAuth Providers (11)',
        content: `
<table>
  <thead>
    <tr><th>Provider</th><th>Pacote</th><th>Tag</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Google</strong></td><td>passport-google-oauth20</td><td>v1.0</td></tr>
    <tr><td><strong>GitHub</strong></td><td>passport-github2</td><td>v3.0</td></tr>
    <tr><td><strong>Apple</strong></td><td>apple-signin-auth</td><td>v3.0</td></tr>
    <tr><td><strong>Discord</strong></td><td>passport-discord</td><td>v3.0</td></tr>
    <tr><td><strong>Facebook</strong></td><td>passport-facebook</td><td>v3.1</td></tr>
    <tr><td><strong>Microsoft</strong></td><td>passport-azure-ad</td><td>v3.1</td></tr>
    <tr><td><strong>LinkedIn</strong></td><td>passport-linkedin-oauth2</td><td>v3.1</td></tr>
    <tr><td><strong>Twitter</strong></td><td>passport-twitter</td><td>v3.1</td></tr>
    <tr><td><strong>Spotify</strong></td><td>passport-spotify</td><td>v3.1</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Auth Services (5)',
        content: `
<table>
  <thead>
    <tr><th>Service</th><th>Descricao</th><th>Tag</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Clerk</strong></td><td>Auth completo com UI pronto, popular com Next.js</td><td>v3.0</td></tr>
    <tr><td><strong>NextAuth/Auth.js</strong></td><td>Auth nativo do Next.js com Prisma adapter</td><td>v3.0</td></tr>
    <tr><td><strong>Auth0</strong></td><td>Auth enterprise com SSO, MFA e admin console</td><td>v3.1</td></tr>
    <tr><td><strong>Supabase Auth</strong></td><td>Auth integrado ao Supabase com social login</td><td>v3.1</td></tr>
    <tr><td><strong>2FA/TOTP</strong></td><td>Autenticacao de dois fatores com QR code</td><td>v3.0</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Como coexistem',
        content: `
<p>Os metodos sao independentes e se complementam. Um usuario pode:</p>
<ol>
  <li>Registrar com email/password (JWT)</li>
  <li>Fazer login com Google (OAuth)</li>
  <li>Receber um magic link por email (passwordless)</li>
</ol>
<p>Todos geram/validam JWTs ao final do fluxo, entao os guards e middlewares de protecao de rotas funcionam independente do metodo usado para autenticar.</p>
`
      },
      {
        heading: 'Tabela de rotas',
        content: `
<table>
  <thead>
    <tr><th>Metodo</th><th>Rota</th><th>Descricao</th></tr>
  </thead>
  <tbody>
    <tr><td>JWT</td><td><code>POST /api/auth/login</code></td><td>Login com email + password</td></tr>
    <tr><td>JWT</td><td><code>POST /api/auth/register</code></td><td>Registrar novo usuario</td></tr>
    <tr><td>Magic Link</td><td><code>POST /api/auth/magic-link/send</code></td><td>Enviar magic link por email</td></tr>
    <tr><td>Magic Link</td><td><code>GET /api/auth/magic-link/verify</code></td><td>Verificar token do link</td></tr>
    <tr><td>Google</td><td><code>GET /api/auth/google</code></td><td>Redirecionar para Google</td></tr>
    <tr><td>Google</td><td><code>GET /api/auth/google/callback</code></td><td>Callback apos autenticacao</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># JWT
JWT_SECRET=change-me-in-production-use-a-strong-secret
JWT_EXPIRES_IN=7d

# Magic Link
MAGIC_LINK_EXPIRY_MINUTES=15
APP_URL=http://localhost:3000

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Auth JWT
  // --------------------------------------------------------------------------
  {
    slug: 'auth-jwt',
    title: 'Autenticacao JWT',
    description: 'Fluxo JWT completo com login, registro, guards e bcrypt.',
    sections: [
      {
        heading: 'Fluxo de autenticacao',
        content: `
<p>O fluxo JWT segue o padrao industry-standard:</p>
<ol>
  <li>Usuario envia <code>POST /api/auth/register</code> com <code>email</code>, <code>password</code> e <code>name</code></li>
  <li>O password e hasheado com <strong>bcrypt</strong> (10 salt rounds) e salvo no banco</li>
  <li>Um JWT e gerado com payload <code>{ sub: userId, email }</code></li>
  <li>O token e retornado como <code>{ access_token: "eyJ..." }</code></li>
  <li>O cliente envia o token no header <code>Authorization: Bearer &lt;token&gt;</code></li>
  <li>O guard/middleware valida o token e injeta <code>req.user</code></li>
</ol>
`
      },
      {
        heading: 'Arquivos gerados',
        content: `
<p>Dependendo do backend escolhido, diferentes arquivos sao gerados em <code>apps/api/src/auth/</code>:</p>

<h4>NestJS</h4>
<pre><code>auth/
├── auth.module.ts         # Configura JwtModule + PassportModule
├── auth.service.ts        # hashPassword, comparePassword, generateToken
├── auth.controller.ts     # POST /login, POST /register
├── jwt.strategy.ts        # PassportStrategy para validar tokens
└── jwt-auth.guard.ts      # Guard @UseGuards(JwtAuthGuard)</code></pre>

<h4>Express</h4>
<pre><code>auth/
├── jwt.ts                 # generateToken, verifyToken (jsonwebtoken)
├── hash.ts                # hashPassword, comparePassword (bcryptjs)
├── auth.middleware.ts     # Middleware de verificacao Bearer token
└── auth.routes.ts         # Router com /login e /register</code></pre>

<h4>Fastify</h4>
<pre><code>auth/
├── jwt.ts                 # generateToken, verifyToken
├── hash.ts                # hashPassword, comparePassword
├── auth.hook.ts           # preHandler hook para verificar token
└── auth.routes.ts         # Plugin de rotas com /login e /register</code></pre>
`
      },
      {
        heading: 'Protegendo rotas',
        content: `
<p>Apos a autenticacao, voce pode proteger rotas usando o guard/middleware gerado:</p>

<h4>NestJS</h4>
<pre><code>import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

@Controller('users')
export class UsersController {
  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req) {
    return req.user; // { id, email }
  }
}</code></pre>

<h4>Express</h4>
<pre><code>import { authMiddleware } from './auth/auth.middleware.js';

router.get('/me', authMiddleware, (req, res) =&gt; {
  res.json(req.user); // { sub, email }
});</code></pre>

<h4>Fastify</h4>
<pre><code>import { authHook } from './auth/auth.hook.js';

app.get('/me', { preHandler: authHook }, async (request) =&gt; {
  return request.user; // { sub, email }
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># Obrigatorias
JWT_SECRET=change-me-in-production-use-a-strong-secret
JWT_EXPIRES_IN=7d</code></pre>

<p><strong>Importante:</strong> Em producao, use um secret forte e aleatorio (ex: <code>openssl rand -base64 64</code>).</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Auth Magic Link
  // --------------------------------------------------------------------------
  {
    slug: 'auth-magic-link',
    title: 'Magic Link',
    description: 'Autenticacao sem senha via token por email.',
    sections: [
      {
        heading: 'Como funciona',
        content: `
<p>O Magic Link permite login sem senha. O fluxo e:</p>
<ol>
  <li>Usuario informa seu email em <code>POST /api/auth/magic-link/send</code></li>
  <li>Um token unico (nanoid, 32 caracteres) e gerado com expiracao</li>
  <li>Um link e criado: <code>http://localhost:3000/auth/verify?token=abc123...</code></li>
  <li>O link e enviado por email (requer SMTP configurado)</li>
  <li>Usuario clica no link, que chama <code>GET /api/auth/magic-link/verify?token=abc123</code></li>
  <li>O token e validado e consumido (uso unico)</li>
  <li>Um JWT e gerado para o usuario</li>
</ol>
`
      },
      {
        heading: 'Arquivos gerados',
        content: `
<p>O arquivo principal e <code>magic-link.service.ts</code>, compartilhado por todos os backends:</p>

<pre><code>import { nanoid } from 'nanoid';

const EXPIRY_MINUTES = Number(process.env.MAGIC_LINK_EXPIRY_MINUTES) || 15;
const APP_URL = process.env.APP_URL || 'http://localhost:3000';

export function generateMagicLink(email: string): { token: string; url: string } {
  const token = nanoid(32);
  const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000);

  tokens.set(token, { token, email, expiresAt });

  const url = \`\${APP_URL}/auth/verify?token=\${token}\`;
  return { token, url };
}

export function verifyMagicLinkToken(token: string): { valid: boolean; email?: string } {
  const entry = tokens.get(token);
  if (!entry) return { valid: false };
  if (entry.expiresAt &lt; new Date()) {
    tokens.delete(token);
    return { valid: false };
  }
  tokens.delete(token); // uso unico
  return { valid: true, email: entry.email };
}</code></pre>

<p>Alem do service, e gerado um controller (NestJS) ou router (Express/Fastify) com as rotas <code>/send</code> e <code>/verify</code>.</p>
`
      },
      {
        heading: 'Dependencia de SMTP',
        content: `
<p>Para que o magic link funcione em producao, voce precisa do servico de email (SMTP) habilitado. No modo de desenvolvimento, o link e logado no console.</p>

<pre><code># Variaveis de ambiente necessarias
MAGIC_LINK_EXPIRY_MINUTES=15
APP_URL=http://localhost:3000

# Se SMTP estiver habilitado:
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=seu-email@gmail.com
SMTP_PASS=sua-app-password</code></pre>

<blockquote>
  <p><strong>Nota:</strong> Em desenvolvimento, o token e URL sao printados no console do servidor para teste rapido.</p>
</blockquote>
`
      },
      {
        heading: 'Armazenamento de tokens',
        content: `
<p>Por padrao, os tokens sao armazenados em um <code>Map</code> em memoria. Em producao, voce deve migrar para:</p>
<ul>
  <li><strong>Redis</strong> — com TTL automatico (recomendado)</li>
  <li><strong>Banco de dados</strong> — tabela/collection de tokens com campo <code>expiresAt</code></li>
</ul>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Auth Google OAuth
  // --------------------------------------------------------------------------
  {
    slug: 'auth-google-oauth',
    title: 'Google OAuth',
    description: 'Login com Google via OAuth 2.0 e Passport.',
    sections: [
      {
        heading: 'Setup no Google Cloud',
        content: `
<p>Antes de usar, configure as credenciais no Google Cloud Console:</p>

<ol>
  <li>Acesse <a href="https://console.cloud.google.com" target="_blank">console.cloud.google.com</a></li>
  <li>Crie um projeto ou selecione um existente</li>
  <li>Va em <strong>APIs &amp; Services &gt; Credentials</strong></li>
  <li>Clique em <strong>Create Credentials &gt; OAuth Client ID</strong></li>
  <li>Escolha <strong>Web Application</strong></li>
  <li>Em <strong>Authorized redirect URIs</strong>, adicione:<br><code>http://localhost:3001/api/auth/google/callback</code></li>
  <li>Copie o <strong>Client ID</strong> e <strong>Client Secret</strong></li>
</ol>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code>GOOGLE_CLIENT_ID=123456789-abc.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-your-secret-here
GOOGLE_CALLBACK_URL=http://localhost:3001/api/auth/google/callback</code></pre>
`
      },
      {
        heading: 'Implementacao por framework',
        content: `
<h4>NestJS — Passport Strategy</h4>
<p>Usa <code>@nestjs/passport</code> com a estrategia <code>passport-google-oauth20</code>:</p>

<pre><code>@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(accessToken, refreshToken, profile, done) {
    const user = {
      email: profile.emails?.[0]?.value,
      name: profile.displayName,
      googleId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}</code></pre>

<p>Controller com guards:</p>
<pre><code>@Get()
@UseGuards(AuthGuard('google'))
async googleAuth() {
  // Redireciona para o Google
}

@Get('callback')
@UseGuards(AuthGuard('google'))
async googleCallback(@Req() req, @Res() res) {
  const user = req.user;
  // Criar/buscar usuario no banco, gerar JWT
  res.redirect(process.env.APP_URL);
}</code></pre>

<h4>Express — Passport middleware</h4>
<pre><code>passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: process.env.GOOGLE_CALLBACK_URL,
}, async (accessToken, refreshToken, profile, done) =&gt; {
  const user = {
    email: profile.emails?.[0]?.value,
    name: profile.displayName,
    googleId: profile.id,
  };
  done(null, user);
}));

googleRouter.get('/', passport.authenticate('google', { scope: ['profile', 'email'] }));
googleRouter.get('/callback', passport.authenticate('google', { session: false }), handler);</code></pre>

<h4>Fastify — Redirect manual</h4>
<p>Para Fastify, o PlazerCLI gera um fluxo manual de redirect com troca de code:</p>
<pre><code>app.get('/api/auth/google', async (request, reply) =&gt; {
  const url = \`https://accounts.google.com/o/oauth2/v2/auth?client_id=\${clientId}....\`;
  reply.redirect(url);
});

app.get('/api/auth/google/callback', async (request) =&gt; {
  const { code } = request.query;
  // Trocar code por tokens, buscar perfil
});</code></pre>
`
      },
      {
        heading: 'Fluxo completo',
        content: `
<ol>
  <li>Usuario clica em "Login com Google" no frontend</li>
  <li>Frontend redireciona para <code>/api/auth/google</code></li>
  <li>Backend redireciona para Google OAuth consent screen</li>
  <li>Usuario autoriza e Google redireciona para <code>/api/auth/google/callback</code></li>
  <li>Backend recebe o perfil do Google (email, nome, foto)</li>
  <li>Backend cria ou busca o usuario no banco</li>
  <li>Backend gera um JWT e redireciona para o frontend com o token</li>
</ol>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 4: SAAS FEATURES
  // ============================================================================

  // --------------------------------------------------------------------------
  // RBAC
  // --------------------------------------------------------------------------
  {
    slug: 'rbac',
    title: 'RBAC',
    description: 'Controle de acesso baseado em roles com CASL.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>O sistema de RBAC (Role-Based Access Control) usa a biblioteca <strong>CASL</strong> para definir permissoes granulares por role. O PlazerCLI gera 3 roles padrao e toda a infraestrutura de guards e abilities.</p>
`
      },
      {
        heading: 'Roles padrao',
        content: `
<table>
  <thead>
    <tr><th>Role</th><th>Valor</th><th>Permissoes</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Admin</strong></td>
      <td><code>admin</code></td>
      <td>Gerencia tudo (manage all). Acesso total ao sistema.</td>
    </tr>
    <tr>
      <td><strong>User</strong></td>
      <td><code>user</code></td>
      <td>Gerencia proprio perfil. Cria/edita/deleta seus proprios recursos. Leitura da organizacao.</td>
    </tr>
    <tr>
      <td><strong>Owner</strong></td>
      <td><code>owner</code></td>
      <td>Gerencia a organizacao e todos os recursos dentro dela. Nao pode deletar outros owners/admins.</td>
    </tr>
  </tbody>
</table>

<pre><code>export enum Role {
  ADMIN = 'admin',
  USER = 'user',
  OWNER = 'owner',
}</code></pre>
`
      },
      {
        heading: 'CASL Abilities',
        content: `
<p>A <code>AbilitiesFactory</code> (NestJS) ou <code>defineAbilitiesFor()</code> (Express/Fastify) centraliza toda a logica de permissoes:</p>

<pre><code>// Exemplo de abilities para o role OWNER
case Role.OWNER:
  can('manage', 'Organization', { id: user.organizationId });
  can('read', 'Organization');
  can('manage', 'Post', { organizationId: user.organizationId });
  can('manage', 'User', { organizationId: user.organizationId });
  cannot('delete', 'User', { role: { in: [Role.ADMIN, Role.OWNER] } });
  can('manage', 'User', { id: user.id });
  break;

// Exemplo para USER
case Role.USER:
  can('read', 'Organization', { id: user.organizationId });
  can('read', 'User', { id: user.id });
  can('update', 'User', { id: user.id });
  can('create', 'Post');
  can('read', 'Post', { organizationId: user.organizationId });
  can('update', 'Post', { authorId: user.id });
  can('delete', 'Post', { authorId: user.id });
  break;</code></pre>

<p>Se Prisma estiver habilitado, o CASL usa <code>@casl/prisma</code> para queries type-safe. Caso contrario, usa <code>@casl/ability</code> com MongoDB-style.</p>
`
      },
      {
        heading: 'Guards por framework',
        content: `
<h4>NestJS — RolesGuard global + decorators</h4>
<pre><code>// O guard e registrado globalmente via APP_GUARD
@Global()
@Module({
  providers: [
    AbilitiesFactory,
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class RbacModule {}

// Uso em controllers:
@Post('admin-only')
@Roles(Role.ADMIN)
createAdminResource() { ... }

@Delete(':id')
@Roles(Role.ADMIN, Role.OWNER)
deleteResource() { ... }</code></pre>

<h4>Express — Middleware requireRole()</h4>
<pre><code>import { requireRole } from './rbac/rbac.middleware.js';
import { Role } from './rbac/roles.js';

router.delete('/users/:id', requireRole(Role.ADMIN, Role.OWNER), handler);
router.post('/admin-only', requireRole(Role.ADMIN), handler);</code></pre>

<h4>Fastify — preHandler hook requireRole()</h4>
<pre><code>import { requireRole } from './rbac/rbac.hook.js';
import { Role } from './rbac/roles.js';

app.delete('/users/:id', {
  preHandler: [authHook, requireRole(Role.ADMIN, Role.OWNER)]
}, handler);</code></pre>
`
      },
      {
        heading: 'Arquivos gerados',
        content: `
<pre><code>apps/api/src/rbac/
├── roles.enum.ts / roles.ts       # Enum Role (ADMIN, USER, OWNER)
├── roles.decorator.ts             # @Roles() decorator (NestJS)
├── roles.guard.ts                 # Guard global (NestJS)
├── rbac.middleware.ts             # requireRole() (Express)
├── rbac.hook.ts                   # requireRole() (Fastify)
├── abilities.factory.ts          # AbilitiesFactory (NestJS)
├── abilities.ts                   # defineAbilitiesFor() (Express/Fastify)
└── rbac.module.ts                 # Modulo global (NestJS)</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Organizations
  // --------------------------------------------------------------------------
  {
    slug: 'organizations',
    title: 'Organizations',
    description: 'Workspaces, convites por email e gerenciamento de membros.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>O modulo de <strong>Organizations</strong> (ou Workspaces) permite que usuarios criem espacos de trabalho, convidem membros por email e gerenciem roles dentro da organizacao. E a base para qualquer SaaS multi-usuario.</p>
`
      },
      {
        heading: 'Rotas da API',
        content: `
<table>
  <thead>
    <tr><th>Metodo</th><th>Rota</th><th>Descricao</th></tr>
  </thead>
  <tbody>
    <tr><td>POST</td><td><code>/api/organizations</code></td><td>Criar organizacao</td></tr>
    <tr><td>GET</td><td><code>/api/organizations</code></td><td>Listar organizacoes do usuario</td></tr>
    <tr><td>GET</td><td><code>/api/organizations/:orgId</code></td><td>Detalhes da organizacao</td></tr>
    <tr><td>PUT</td><td><code>/api/organizations/:orgId</code></td><td>Atualizar organizacao</td></tr>
    <tr><td>DELETE</td><td><code>/api/organizations/:orgId</code></td><td>Deletar organizacao (owner)</td></tr>
    <tr><td>POST</td><td><code>/api/organizations/:orgId/invite</code></td><td>Convidar membro por email</td></tr>
    <tr><td>POST</td><td><code>/api/organizations/invite/:token/accept</code></td><td>Aceitar convite</td></tr>
    <tr><td>GET</td><td><code>/api/organizations/:orgId/members</code></td><td>Listar membros</td></tr>
    <tr><td>DELETE</td><td><code>/api/organizations/:orgId/members/:id</code></td><td>Remover membro</td></tr>
    <tr><td>PUT</td><td><code>/api/organizations/:orgId/members/:id/role</code></td><td>Alterar role do membro</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Fluxo de convite',
        content: `
<ol>
  <li>Owner/admin chama <code>POST /api/organizations/:orgId/invite</code> com <code>{ email, role }</code></li>
  <li>Um token de convite e gerado</li>
  <li>Um link e criado: <code>http://localhost:3000/invite/&lt;token&gt;</code></li>
  <li>O email e enviado ao convidado (via SMTP se configurado)</li>
  <li>O convidado clica no link e chama <code>POST /api/organizations/invite/:token/accept</code></li>
  <li>O usuario e adicionado como membro da organizacao</li>
</ol>
`
      },
      {
        heading: 'Roles de organizacao',
        content: `
<table>
  <thead>
    <tr><th>Role</th><th>Permissoes</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>owner</strong></td><td>Controle total. Pode deletar a org, mudar roles de membros, convidar.</td></tr>
    <tr><td><strong>admin</strong></td><td>Pode convidar e remover membros, gerenciar recursos.</td></tr>
    <tr><td><strong>member</strong></td><td>Acesso basico aos recursos da organizacao.</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Schema do banco',
        content: `
<p>Se Prisma estiver habilitado, adicione estes models ao <code>schema.prisma</code>:</p>

<pre><code>model Organization {
  id          String      @id @default(cuid())
  name        String
  slug        String      @unique
  description String?
  members     OrgMember[]
  createdAt   DateTime    @default(now())
  updatedAt   DateTime    @updatedAt
  @@map("organizations")
}

model OrgMember {
  id             String       @id @default(cuid())
  userId         String
  email          String
  role           String       @default("member")
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  joinedAt       DateTime     @default(now())
  @@unique([userId, organizationId])
  @@map("org_members")
}

model OrgInvite {
  id             String       @id @default(cuid())
  email          String
  role           String       @default("member")
  token          String       @unique
  organizationId String
  invitedBy      String
  expiresAt      DateTime
  acceptedAt     DateTime?
  @@map("org_invites")
}</code></pre>
`
      },
      {
        heading: 'Variavel de ambiente',
        content: `
<pre><code># Base URL para gerar links de convite
APP_URL=http://localhost:3000</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Stripe Billing
  // --------------------------------------------------------------------------
  {
    slug: 'stripe-billing',
    title: 'Stripe Billing',
    description: 'Planos de assinatura, checkout, webhooks e portal do cliente.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>O modulo de <strong>Stripe Billing</strong> implementa um sistema completo de assinaturas SaaS com 3 planos pre-configurados, Stripe Checkout, Customer Portal e processamento de webhooks.</p>
`
      },
      {
        heading: 'Planos pre-configurados',
        content: `
<table>
  <thead>
    <tr><th>Plano</th><th>Features</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Free</strong></td>
      <td>1 projeto, analytics basico, suporte comunidade, 1 GB storage</td>
    </tr>
    <tr>
      <td><strong>Pro</strong></td>
      <td>Projetos ilimitados, analytics avancado, suporte prioritario, 50 GB, dominio custom, 5 membros</td>
    </tr>
    <tr>
      <td><strong>Enterprise</strong></td>
      <td>Tudo ilimitado, account manager dedicado, SSO/SAML, SLA, audit logs</td>
    </tr>
  </tbody>
</table>

<p>Os planos sao definidos em <code>apps/api/src/billing/plans.config.ts</code>:</p>

<pre><code>export const plans: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    priceId: process.env.STRIPE_PRICE_FREE || 'price_free_placeholder',
    mode: 'subscription',
    interval: 'month',
    features: ['Up to 1 project', 'Basic analytics', ...],
  },
  {
    id: 'pro',
    name: 'Pro',
    priceId: process.env.STRIPE_PRICE_PRO || 'price_pro_placeholder',
    // ...
  },
  // ...
];</code></pre>
`
      },
      {
        heading: 'Rotas da API',
        content: `
<table>
  <thead>
    <tr><th>Metodo</th><th>Rota</th><th>Descricao</th></tr>
  </thead>
  <tbody>
    <tr><td>GET</td><td><code>/api/billing/plans</code></td><td>Lista planos disponiveis</td></tr>
    <tr><td>POST</td><td><code>/api/billing/create-checkout-session</code></td><td>Cria sessao de checkout Stripe</td></tr>
    <tr><td>POST</td><td><code>/api/billing/create-portal-session</code></td><td>Cria sessao do Customer Portal</td></tr>
    <tr><td>GET</td><td><code>/api/billing/subscription-status</code></td><td>Status da assinatura do usuario</td></tr>
    <tr><td>POST</td><td><code>/api/billing/webhook</code></td><td>Webhook do Stripe (raw body)</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Checkout Session',
        content: `
<p>Para iniciar uma assinatura, crie uma Checkout Session:</p>

<pre><code>// Frontend
const response = await fetch('/api/billing/create-checkout-session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerId: 'cus_xxx',        // ID do Stripe Customer
    priceId: 'price_xxx',         // ID do Price no Stripe
    successUrl: 'http://localhost:3000/billing/success',
    cancelUrl: 'http://localhost:3000/billing/cancel',
  }),
});

const { url } = await response.json();
window.location.href = url;       // Redireciona para o Stripe Checkout</code></pre>
`
      },
      {
        heading: 'Webhooks',
        content: `
<p>O endpoint de webhook processa os seguintes eventos do Stripe:</p>

<ul>
  <li><code>customer.subscription.created</code> — Nova assinatura criada</li>
  <li><code>customer.subscription.updated</code> — Assinatura alterada (upgrade/downgrade)</li>
  <li><code>customer.subscription.deleted</code> — Assinatura cancelada</li>
  <li><code>invoice.payment_succeeded</code> — Pagamento realizado com sucesso</li>
  <li><code>invoice.payment_failed</code> — Pagamento falhou</li>
</ul>

<p><strong>Importante:</strong> O endpoint de webhook precisa receber o <code>raw body</code> (Buffer) para verificacao da assinatura Stripe. O PlazerCLI ja configura isso automaticamente para cada backend.</p>

<p>Para testar webhooks localmente, use o Stripe CLI:</p>
<pre><code>stripe listen --forward-to localhost:3001/api/billing/webhook</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># Obtenha em https://dashboard.stripe.com/apikeys
STRIPE_SECRET_KEY=sk_test_...

# Obtenha do Stripe CLI ou dashboard de webhooks
STRIPE_WEBHOOK_SECRET=whsec_...

# IDs dos precos criados no Stripe Dashboard
STRIPE_PRICE_FREE=price_...
STRIPE_PRICE_PRO=price_...
STRIPE_PRICE_ENTERPRISE=price_...</code></pre>
`
      },
      {
        heading: 'Customer Portal',
        content: `
<p>O Stripe Customer Portal permite que o usuario gerencie sua assinatura diretamente (upgrade, downgrade, cancelar, atualizar cartao):</p>

<pre><code>// Frontend
const response = await fetch('/api/billing/create-portal-session', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerId: 'cus_xxx',
    returnUrl: 'http://localhost:3000/settings/billing',
  }),
});

const { url } = await response.json();
window.location.href = url; // Redireciona para o Stripe Portal</code></pre>

<p>Configure o portal no <a href="https://dashboard.stripe.com/settings/billing/portal" target="_blank">Stripe Dashboard &gt; Settings &gt; Billing &gt; Customer Portal</a>.</p>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 5: API QUALITY
  // ============================================================================

  // --------------------------------------------------------------------------
  // Zod
  // --------------------------------------------------------------------------
  {
    slug: 'zod',
    title: 'Validacao Zod',
    description: 'Schemas de validacao com Zod, pipes e middlewares.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p><strong>Zod</strong> e usado para validar e tipar dados de entrada (body, query, params) em todas as rotas da API. O PlazerCLI gera schemas de exemplo e a infraestrutura de validacao especifica para cada framework.</p>
`
      },
      {
        heading: 'Schemas de exemplo',
        content: `
<p>Gerados em <code>apps/api/src/common/validation/schemas/example.schema.ts</code>:</p>

<pre><code>import { z } from 'zod';

// Criar usuario
export const CreateUserSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email('Email invalido'),
  password: z.string()
    .min(8, 'Senha deve ter pelo menos 8 caracteres')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)/,
      'Deve conter minuscula, maiuscula e numero'),
});
export type CreateUserDto = z.infer&lt;typeof CreateUserSchema&gt;;

// Login
export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer&lt;typeof LoginSchema&gt;;

// Paginacao
export const PaginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type PaginationDto = z.infer&lt;typeof PaginationSchema&gt;;

// ID param
export const IdParamSchema = z.object({
  id: z.string().uuid('ID deve ser um UUID valido'),
});
export type IdParamDto = z.infer&lt;typeof IdParamSchema&gt;;</code></pre>
`
      },
      {
        heading: 'NestJS — ZodValidationPipe',
        content: `
<p>O PlazerCLI gera um <code>PipeTransform</code> customizado para NestJS:</p>

<pre><code>@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      throw new BadRequestException({
        message: 'Erro de validacao',
        errors: this.formatErrors(result.error),
      });
    }
    return result.data;
  }
}

// Uso no controller:
@Post()
create(@Body(new ZodValidationPipe(CreateUserSchema)) dto: CreateUserDto) {
  return this.usersService.create(dto);
}</code></pre>
`
      },
      {
        heading: 'Express — Middleware validate()',
        content: `
<p>Para Express, tres middlewares sao gerados:</p>

<pre><code>import { validate, validateQuery, validateParams } from '../common/validation/validate.js';
import { CreateUserSchema, PaginationSchema, IdParamSchema } from '../common/validation/schemas/example.schema.js';

// Validar body
router.post('/users', validate(CreateUserSchema), (req, res) =&gt; {
  // req.body ja esta validado e tipado
  res.json(req.body);
});

// Validar query params
router.get('/users', validateQuery(PaginationSchema), (req, res) =&gt; {
  const { page, limit } = req.validatedQuery;
});

// Validar route params
router.get('/users/:id', validateParams(IdParamSchema), (req, res) =&gt; {
  const { id } = req.params;
});</code></pre>
`
      },
      {
        heading: 'Fastify — preHandler validate()',
        content: `
<p>Para Fastify, os mesmos tres helpers sao gerados como preHandler hooks:</p>

<pre><code>import { validate, validateQuery, validateParams } from '../common/validation/validate.js';
import { CreateUserSchema } from '../common/validation/schemas/example.schema.js';

app.post('/users', {
  preHandler: validate(CreateUserSchema)
}, async (request) =&gt; {
  // request.body ja esta validado
  return request.body;
});</code></pre>
`
      },
      {
        heading: 'Resposta de erro',
        content: `
<p>Quando a validacao falha, o erro retornado segue este formato:</p>

<pre><code>// HTTP 400 Bad Request
{
  "message": "Erro de validacao",
  "errors": {
    "email": ["Email invalido"],
    "password": [
      "Senha deve ter pelo menos 8 caracteres",
      "Deve conter minuscula, maiuscula e numero"
    ]
  }
}</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Rate Limiting
  // --------------------------------------------------------------------------
  {
    slug: 'rate-limiting',
    title: 'Rate Limiting',
    description: 'Protecao contra abuso com limites globais e por rota.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>Rate limiting protege sua API contra abuso, brute force e DDoS. O PlazerCLI configura limites globais com possibilidade de override por rota.</p>
`
      },
      {
        heading: 'Configuracao padrao',
        content: `
<table>
  <thead>
    <tr><th>Variavel</th><th>Padrao</th><th>Descricao</th></tr>
  </thead>
  <tbody>
    <tr><td><code>RATE_LIMIT_MAX</code></td><td>100</td><td>Maximo de requests por janela</td></tr>
    <tr><td><code>RATE_LIMIT_WINDOW_MS</code></td><td>60000</td><td>Janela de tempo em ms (1 minuto)</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'NestJS — @nestjs/throttler',
        content: `
<p>Usa o modulo oficial <code>@nestjs/throttler</code> com 3 presets de throttle:</p>

<pre><code>@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      useFactory: (configService: ConfigService) =&gt; ({
        throttlers: [
          { name: 'short',  ttl: 10_000,   limit: 10  },  // burst
          { name: 'medium', ttl: 60_000,   limit: 100 },  // geral
          { name: 'long',   ttl: 600_000,  limit: 200 },  // sustentado
        ],
      }),
    }),
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class ThrottleModule {}</code></pre>

<p>O guard e registrado <strong>globalmente</strong>. Para pular throttle em uma rota:</p>
<pre><code>import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle()
@Get('health')
health() { ... }

// Override de limite por rota:
@Throttle({ default: { limit: 5, ttl: 60000 } })
@Post('upload')
upload() { ... }</code></pre>
`
      },
      {
        heading: 'Express — express-rate-limit',
        content: `
<p>Dois limiters pre-configurados sao gerados:</p>

<pre><code>// Limiter padrao (100 req / 60s)
export const defaultLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// Limiter estrito para auth (10 req / 15min)
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

// Factory para criar limiters customizados
export function createLimiter(overrides) {
  return rateLimit({ windowMs: 60_000, max: 100, ...overrides });
}

// Uso:
app.use('/api', defaultLimiter);
app.use('/api/auth', strictLimiter);</code></pre>
`
      },
      {
        heading: 'Fastify — @fastify/rate-limit',
        content: `
<p>Plugin Fastify registrado globalmente:</p>

<pre><code>async function rateLimiterPlugin(app: FastifyInstance) {
  await app.register(rateLimit, {
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    timeWindow: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  });
}

// Override por rota:
app.get('/heavy', {
  config: { rateLimit: { max: 5, timeWindow: '1 minute' } }
}, handler);

// Desabilitar por rota:
app.get('/health', {
  config: { rateLimit: false }
}, handler);</code></pre>
`
      },
      {
        heading: 'Resposta de erro (429)',
        content: `
<pre><code>// HTTP 429 Too Many Requests
{
  "error": "Too Many Requests",
  "message": "Too many requests, please try again later.",
  "retryAfter": "30s"
}

// Headers retornados:
RateLimit-Limit: 100
RateLimit-Remaining: 0
RateLimit-Reset: 1708000000
Retry-After: 30</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Logging
  // --------------------------------------------------------------------------
  {
    slug: 'logging',
    title: 'Logging',
    description: 'Logging estruturado com Pino, request IDs e pretty-print.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>O PlazerCLI configura <strong>Pino</strong> como logger estruturado. Em desenvolvimento, logs sao formatados com <code>pino-pretty</code> (coloridos e legíveis). Em producao, sao JSON puro, prontos para ELK Stack, Datadog ou CloudWatch.</p>
`
      },
      {
        heading: 'Niveis de log',
        content: `
<table>
  <thead>
    <tr><th>Nivel</th><th>Valor</th><th>Uso</th></tr>
  </thead>
  <tbody>
    <tr><td><code>trace</code></td><td>10</td><td>Detalhes internos (debug profundo)</td></tr>
    <tr><td><code>debug</code></td><td>20</td><td>Informacoes de debug</td></tr>
    <tr><td><code>info</code></td><td>30</td><td>Eventos normais (padrao)</td></tr>
    <tr><td><code>warn</code></td><td>40</td><td>Situacoes inesperadas</td></tr>
    <tr><td><code>error</code></td><td>50</td><td>Erros recuperaveis</td></tr>
    <tr><td><code>fatal</code></td><td>60</td><td>Erros criticos (app vai crashar)</td></tr>
  </tbody>
</table>

<pre><code># Variavel de ambiente
LOG_LEVEL=info   # trace | debug | info | warn | error | fatal</code></pre>
`
      },
      {
        heading: 'Request ID',
        content: `
<p>Cada request recebe um ID unico (UUID v4) para correlacao entre servicos. Se o header <code>x-request-id</code> ja existir no request (enviado por um load balancer ou API gateway), ele e reaproveitado.</p>

<pre><code>// Log de exemplo em dev:
[14:30:45.123] INFO: GET /api/users completed with 200
  reqId: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
  responseTime: 42
  method: "GET"
  url: "/api/users"

// Log de exemplo em producao (JSON):
{"level":30,"time":1708000000,"reqId":"a1b2c3d4...","method":"GET","url":"/api/users","statusCode":200,"responseTime":42}</code></pre>
`
      },
      {
        heading: 'NestJS — nestjs-pino',
        content: `
<p>Usa <code>nestjs-pino</code> com <code>LoggerModule</code> e um <code>AppLoggerService</code> injetavel:</p>

<pre><code>// Configurado no main.ts:
const app = await NestFactory.create(AppModule, { bufferLogs: true });
app.useLogger(app.get(Logger));

// Uso em services:
@Injectable()
export class OrdersService {
  constructor(private readonly logger: AppLoggerService) {}

  async create(dto: CreateOrderDto) {
    this.logger.info({ orderId: '123' }, 'Pedido criado');
    // ...
  }
}</code></pre>

<p>Headers sensiveis (<code>authorization</code>, <code>cookie</code>) sao automaticamente redatados nos logs.</p>
`
      },
      {
        heading: 'Express — pino-http',
        content: `
<p>Middleware <code>pino-http</code> com request ID e custom log levels:</p>

<pre><code>import { httpLogger, logger, requestIdMiddleware } from './middlewares/logger.js';

// Registrar no app.ts:
app.use(requestIdMiddleware);  // Gera e propaga x-request-id
app.use(httpLogger);           // Log automatico de requests

// Uso manual do logger:
import { logger } from './middlewares/logger.js';
logger.info({ userId: '123' }, 'Usuario atualizado');
logger.error({ err }, 'Falha ao processar pagamento');</code></pre>

<p>Niveis customizados por status code: 5xx = error, 4xx = warn, outros = info.</p>
`
      },
      {
        heading: 'Fastify — Pino nativo',
        content: `
<p>Fastify usa Pino nativamente. O PlazerCLI gera a configuracao em <code>config/logger.ts</code>:</p>

<pre><code>import { loggerConfig } from './config/logger.js';

const app = Fastify({
  ...loggerConfig,
  // Pino ja esta integrado, basta usar request.log:
});

// Uso nas rotas:
app.get('/users', async (request) =&gt; {
  request.log.info({ count: users.length }, 'Listando usuarios');
  return users;
});</code></pre>
`
      },
      {
        heading: 'Pretty-print vs JSON',
        content: `
<p>O comportamento muda automaticamente baseado em <code>NODE_ENV</code>:</p>
<ul>
  <li><strong>development:</strong> <code>pino-pretty</code> com cores, timestamps legíveis, sem pid/hostname</li>
  <li><strong>production:</strong> JSON puro para stdout, consumido por ferramentas de observabilidade</li>
</ul>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Swagger
  // --------------------------------------------------------------------------
  {
    slug: 'swagger',
    title: 'Swagger / OpenAPI',
    description: 'Documentacao automatica da API em /api/docs.',
    sections: [
      {
        heading: 'Visao geral',
        content: `
<p>O PlazerCLI configura <strong>Swagger UI</strong> com especificacao <strong>OpenAPI 3.0</strong> acessivel em <code>/api/docs</code>. A documentacao inclui todos os endpoints, schemas, autenticacao Bearer JWT e permite testar endpoints diretamente pela interface.</p>
`
      },
      {
        heading: 'Acessando a documentacao',
        content: `
<p>Apos iniciar o servidor, acesse:</p>
<ul>
  <li><strong>Swagger UI:</strong> <code>http://localhost:3001/api/docs</code></li>
  <li><strong>OpenAPI JSON:</strong> <code>http://localhost:3001/api/docs/json</code> (Express)</li>
</ul>

<p>A interface vem com:</p>
<ul>
  <li>Autenticacao JWT persistente (persist authorization)</li>
  <li>Filtro de endpoints por tag</li>
  <li>Medicao de tempo de resposta</li>
  <li>Syntax highlighting (tema Monokai)</li>
  <li>Endpoints colapsados por padrao</li>
</ul>
`
      },
      {
        heading: 'NestJS — @nestjs/swagger',
        content: `
<p>Usa o modulo oficial <code>@nestjs/swagger</code> com decorators:</p>

<pre><code>// apps/api/src/common/swagger/swagger.config.ts
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('meu-projeto')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addBearerAuth({
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
    }, 'access-token')
    .addTag('health')
    .addTag('auth')
    .addTag('users')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);
}

// Chamado no main.ts:
setupSwagger(app);</code></pre>

<p>Para documentar endpoints NestJS, use decorators:</p>
<pre><code>import { ApiTags, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';

@ApiTags('users')
@ApiBearerAuth('access-token')
@Controller('users')
export class UsersController {
  @Get()
  @ApiResponse({ status: 200, description: 'Lista de usuarios' })
  findAll() { ... }
}</code></pre>
`
      },
      {
        heading: 'Express — swagger-jsdoc',
        content: `
<p>Usa <code>swagger-jsdoc</code> com comentarios <code>@openapi</code> nos arquivos de rota:</p>

<pre><code>// apps/api/src/config/swagger.ts
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.3',
    info: { title: 'meu-projeto', version: '1.0.0' },
    components: {
      securitySchemes: {
        bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      },
    },
  },
  apis: ['./src/routes/**/*.ts', './src/**/*.routes.ts'],
});

export function setupSwagger(app: Express): void {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  app.get('/api/docs/json', (_req, res) =&gt; res.json(swaggerSpec));
}</code></pre>

<p>Para documentar endpoints, use JSDoc:</p>
<pre><code>/**
 * @openapi
 * /api/users:
 *   get:
 *     tags: [users]
 *     summary: Lista todos os usuarios
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de usuarios
 */
router.get('/users', handler);</code></pre>
`
      },
      {
        heading: 'Fastify — @fastify/swagger',
        content: `
<p>Plugin Fastify com <code>@fastify/swagger</code> e <code>@fastify/swagger-ui</code>:</p>

<pre><code>// apps/api/src/plugins/swagger.ts
async function swaggerPlugin(app: FastifyInstance) {
  await app.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: { title: 'meu-projeto', version: '1.0.0' },
      components: {
        securitySchemes: {
          bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
        },
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
    uiConfig: { persistAuthorization: true },
  });
}</code></pre>

<p>Para documentar endpoints Fastify, use o <code>schema</code> da rota:</p>
<pre><code>app.get('/users', {
  schema: {
    tags: ['users'],
    summary: 'Lista todos os usuarios',
    security: [{ bearerAuth: [] }],
    response: {
      200: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
          },
        },
      },
    },
  },
}, handler);</code></pre>
`
      },
      {
        heading: 'Tags padrao',
        content: `
<p>O PlazerCLI configura 3 tags iniciais na documentacao:</p>
<table>
  <thead><tr><th>Tag</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>health</code></td><td>Health check endpoints</td></tr>
    <tr><td><code>auth</code></td><td>Authentication endpoints</td></tr>
    <tr><td><code>users</code></td><td>User management endpoints</td></tr>
  </tbody>
</table>
<p>Adicione mais tags conforme cria novos modulos (orders, products, billing, etc.).</p>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 6: INFRAESTRUTURA
  // ============================================================================

  // --------------------------------------------------------------------------
  // Redis (slug: 'redis')
  // --------------------------------------------------------------------------
  {
    slug: 'redis',
    title: 'Redis',
    description: 'Configuracao do Redis com ioredis, Docker, cache, sessoes e integracao automatica com BullMQ.',
    sections: [
      {
        content: `
<p>O <strong>Redis</strong> e configurado automaticamente pelo PlazerCLI quando voce seleciona features que dependem dele (BullMQ, rate limiting, sessoes) ou quando voce o habilita diretamente. O PlazerCLI usa o <code>ioredis</code> como client por sua robustez, suporte a cluster e reconnect automatico.</p>

<blockquote>
  <p>O Redis e auto-habilitado quando voce escolhe BullMQ, Rate Limiting ou WebSockets com adapter Redis. Voce nao precisa seleciona-lo manualmente nesses casos.</p>
</blockquote>
`
      },
      {
        heading: 'Docker Compose',
        content: `
<p>O PlazerCLI adiciona o servico Redis ao <code>docker-compose.yml</code>:</p>

<pre><code># docker-compose.yml
services:
  redis:
    image: redis:7-alpine
    container_name: \${PROJECT_NAME}-redis
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  redis_data:</code></pre>
`
      },
      {
        heading: 'Modulo Redis (NestJS)',
        content: `
<p>No NestJS, o PlazerCLI gera um modulo global com provider <code>ioredis</code>:</p>

<pre><code>// apps/api/src/redis/redis.module.ts
import { Global, Module } from '@nestjs/common';
import { RedisService } from './redis.service';

@Global()
@Module({
  providers: [RedisService],
  exports: [RedisService],
})
export class RedisModule {}

// apps/api/src/redis/redis.service.ts
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class RedisService extends Redis implements OnModuleDestroy {
  constructor() {
    super({
      host: process.env.REDIS_HOST || 'localhost',
      port: Number(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || undefined,
      maxRetriesPerRequest: null,
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });
  }

  async onModuleDestroy() {
    await this.quit();
  }
}</code></pre>
`
      },
      {
        heading: 'Cache helper',
        content: `
<p>O PlazerCLI gera um helper de cache reutilizavel:</p>

<pre><code>// apps/api/src/redis/cache.helper.ts
import { RedisService } from './redis.service';

export class CacheHelper {
  constructor(private readonly redis: RedisService) {}

  async get&lt;T&gt;(key: string): Promise&lt;T | null&gt; {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set(key: string, value: unknown, ttlSeconds = 3600): Promise&lt;void&gt; {
    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  }

  async del(key: string): Promise&lt;void&gt; {
    await this.redis.del(key);
  }

  async invalidatePattern(pattern: string): Promise&lt;void&gt; {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}

// Uso em um service:
@Injectable()
export class UsersService {
  private cache: CacheHelper;

  constructor(private redis: RedisService) {
    this.cache = new CacheHelper(redis);
  }

  async findById(id: string) {
    const cached = await this.cache.get(\`user:\${id}\`);
    if (cached) return cached;

    const user = await this.prisma.user.findUnique({ where: { id } });
    await this.cache.set(\`user:\${id}\`, user, 1800); // 30 min
    return user;
  }
}</code></pre>
`
      },
      {
        heading: 'Express / Fastify',
        content: `
<p>Nos frameworks Express e Fastify, o Redis e exportado como singleton:</p>

<pre><code>// apps/api/src/lib/redis.ts
import Redis from 'ioredis';

export const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
});

redis.on('error', (err) => console.error('Redis error:', err));
redis.on('connect', () => console.log('Redis connected'));

// Uso em qualquer rota:
import { redis } from '../lib/redis';

app.get('/api/products/:id', async (req, res) => {
  const cached = await redis.get(\`product:\${req.params.id}\`);
  if (cached) return res.json(JSON.parse(cached));

  const product = await db.product.findUnique({ where: { id: req.params.id } });
  await redis.set(\`product:\${req.params.id}\`, JSON.stringify(product), 'EX', 3600);
  res.json(product);
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Padrao</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>REDIS_HOST</code></td><td><code>localhost</code></td><td>Host do servidor Redis</td></tr>
    <tr><td><code>REDIS_PORT</code></td><td><code>6379</code></td><td>Porta do servidor Redis</td></tr>
    <tr><td><code>REDIS_PASSWORD</code></td><td>(vazio)</td><td>Senha do Redis (opcional em dev)</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // SMTP (slug: 'smtp')
  // --------------------------------------------------------------------------
  {
    slug: 'smtp',
    title: 'SMTP / Email',
    description: 'Envio de emails com Nodemailer, templates HTML e configuracao SMTP.',
    sections: [
      {
        content: `
<p>O PlazerCLI configura o envio de emails usando <strong>Nodemailer</strong> com suporte a templates HTML. O SMTP e auto-habilitado quando voce escolhe <strong>Magic Link</strong> como metodo de autenticacao, mas tambem pode ser habilitado independentemente para emails transacionais.</p>
`
      },
      {
        heading: 'Mail Service',
        content: `
<p>O service gerado abstrai toda a configuracao do Nodemailer:</p>

<pre><code>// apps/api/src/mail/mail.service.ts
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export class MailService {
  private transporter: Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendMail(options: {
    to: string;
    subject: string;
    html: string;
  }): Promise&lt;void&gt; {
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'noreply@example.com',
      ...options,
    });
  }
}</code></pre>
`
      },
      {
        heading: 'Templates HTML',
        content: `
<p>O PlazerCLI gera templates para os cenarios mais comuns:</p>

<pre><code>// apps/api/src/mail/templates/magic-link.template.ts
export function magicLinkTemplate(url: string, appName: string): string {
  return \`
    &lt;!DOCTYPE html&gt;
    &lt;html&gt;
    &lt;body style="font-family: sans-serif; padding: 20px;"&gt;
      &lt;h2&gt;Login em \${appName}&lt;/h2&gt;
      &lt;p&gt;Clique no botao abaixo para acessar sua conta:&lt;/p&gt;
      &lt;a href="\${url}" style="
        display: inline-block;
        padding: 12px 24px;
        background: #6366f1;
        color: white;
        text-decoration: none;
        border-radius: 8px;
      "&gt;Acessar minha conta&lt;/a&gt;
      &lt;p style="color: #666; font-size: 14px;"&gt;
        Este link expira em 15 minutos. Se voce nao solicitou este email, ignore-o.
      &lt;/p&gt;
    &lt;/body&gt;
    &lt;/html&gt;
  \`;
}

// apps/api/src/mail/templates/welcome.template.ts
export function welcomeTemplate(name: string, appName: string): string {
  return \`
    &lt;!DOCTYPE html&gt;
    &lt;html&gt;
    &lt;body style="font-family: sans-serif; padding: 20px;"&gt;
      &lt;h2&gt;Bem-vindo ao \${appName}, \${name}!&lt;/h2&gt;
      &lt;p&gt;Sua conta foi criada com sucesso. Aqui estao os proximos passos:&lt;/p&gt;
      &lt;ul&gt;
        &lt;li&gt;Complete seu perfil&lt;/li&gt;
        &lt;li&gt;Explore o dashboard&lt;/li&gt;
        &lt;li&gt;Convide membros da equipe&lt;/li&gt;
      &lt;/ul&gt;
    &lt;/body&gt;
    &lt;/html&gt;
  \`;
}</code></pre>
`
      },
      {
        heading: 'Uso com Magic Link',
        content: `
<p>Quando Magic Link esta habilitado, o MailService e chamado automaticamente:</p>

<pre><code>// Fluxo interno do auth.service.ts
async sendMagicLink(email: string): Promise&lt;void&gt; {
  const token = crypto.randomUUID();
  await this.redis.set(\`magic:\${token}\`, email, 'EX', 900); // 15 min

  const url = \`\${process.env.APP_URL}/auth/verify?token=\${token}\`;

  await this.mailService.sendMail({
    to: email,
    subject: 'Seu link de acesso',
    html: magicLinkTemplate(url, process.env.APP_NAME || 'App'),
  });
}</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Exemplo</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>SMTP_HOST</code></td><td><code>smtp.gmail.com</code></td><td>Servidor SMTP</td></tr>
    <tr><td><code>SMTP_PORT</code></td><td><code>587</code></td><td>Porta (587 TLS, 465 SSL)</td></tr>
    <tr><td><code>SMTP_USER</code></td><td><code>user@gmail.com</code></td><td>Usuario SMTP</td></tr>
    <tr><td><code>SMTP_PASS</code></td><td><code>app-password</code></td><td>Senha ou app password</td></tr>
    <tr><td><code>SMTP_SECURE</code></td><td><code>false</code></td><td><code>true</code> para porta 465</td></tr>
    <tr><td><code>SMTP_FROM</code></td><td><code>noreply@app.com</code></td><td>Remetente padrao</td></tr>
  </tbody>
</table>

<p><strong>Dica:</strong> Em desenvolvimento, use <a href="https://mailtrap.io" target="_blank">Mailtrap</a> ou <a href="https://ethereal.email" target="_blank">Ethereal</a> para capturar emails sem enviar de verdade.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // MinIO (slug: 'minio')
  // --------------------------------------------------------------------------
  {
    slug: 'minio',
    title: 'MinIO (Object Storage)',
    description: 'Armazenamento de arquivos S3-compatible com MinIO, upload/download e Docker.',
    sections: [
      {
        content: `
<p>O <strong>MinIO</strong> e um servidor de object storage compativel com a API do Amazon S3. O PlazerCLI o usa para armazenamento de arquivos (avatars, documentos, midias) sem depender de servicos cloud em desenvolvimento.</p>

<blockquote>
  <p>Em producao, voce pode trocar o MinIO por AWS S3, Cloudflare R2 ou qualquer storage S3-compatible apenas mudando as variaveis de ambiente.</p>
</blockquote>
`
      },
      {
        heading: 'Docker Compose',
        content: `
<pre><code># docker-compose.yml
services:
  minio:
    image: minio/minio:latest
    container_name: \${PROJECT_NAME}-minio
    ports:
      - '9000:9000'   # API
      - '9001:9001'   # Console Web
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"
    healthcheck:
      test: ['CMD', 'mc', 'ready', 'local']
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  minio_data:</code></pre>

<p>Acesse o console MinIO em <code>http://localhost:9001</code> com as credenciais <code>minioadmin / minioadmin</code>.</p>
`
      },
      {
        heading: 'Storage Service',
        content: `
<p>O PlazerCLI gera um service completo usando o SDK <code>@aws-sdk/client-s3</code>:</p>

<pre><code>// apps/api/src/storage/storage.service.ts
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

export class StorageService {
  private client: S3Client;
  private bucket: string;

  constructor() {
    this.bucket = process.env.S3_BUCKET || 'uploads';
    this.client = new S3Client({
      endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
      region: process.env.S3_REGION || 'us-east-1',
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY || 'minioadmin',
        secretAccessKey: process.env.S3_SECRET_KEY || 'minioadmin',
      },
      forcePathStyle: true, // necessario para MinIO
    });
  }

  async upload(key: string, body: Buffer, contentType: string): Promise&lt;string&gt; {
    await this.client.send(new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    }));
    return key;
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise&lt;string&gt; {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  async delete(key: string): Promise&lt;void&gt; {
    await this.client.send(new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    }));
  }
}</code></pre>
`
      },
      {
        heading: 'Endpoint de upload',
        content: `
<p>Exemplo de rota de upload com Multer:</p>

<pre><code>// apps/api/src/storage/storage.controller.ts
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import path from 'path';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

// POST /api/upload
app.post('/api/upload', authMiddleware, upload.single('file'), async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'Nenhum arquivo enviado' });

  const ext = path.extname(file.originalname);
  const key = \`uploads/\${uuid()}\${ext}\`;

  await storageService.upload(key, file.buffer, file.mimetype);
  const url = await storageService.getSignedUrl(key);

  res.json({ key, url });
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Padrao (dev)</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>S3_ENDPOINT</code></td><td><code>http://localhost:9000</code></td><td>Endpoint do MinIO ou S3</td></tr>
    <tr><td><code>S3_BUCKET</code></td><td><code>uploads</code></td><td>Nome do bucket</td></tr>
    <tr><td><code>S3_ACCESS_KEY</code></td><td><code>minioadmin</code></td><td>Access key</td></tr>
    <tr><td><code>S3_SECRET_KEY</code></td><td><code>minioadmin</code></td><td>Secret key</td></tr>
    <tr><td><code>S3_REGION</code></td><td><code>us-east-1</code></td><td>Regiao (obrigatorio para AWS S3)</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // WebSockets (slug: 'websockets')
  // --------------------------------------------------------------------------
  {
    slug: 'websockets',
    title: 'WebSockets',
    description: 'Socket.IO com rooms, broadcast, notificacoes e setup por framework.',
    sections: [
      {
        content: `
<p>O PlazerCLI configura <strong>Socket.IO</strong> para comunicacao em tempo real. O setup inclui autenticacao por JWT no handshake, rooms por usuario/organizacao e broadcast de eventos.</p>
`
      },
      {
        heading: 'Setup NestJS',
        content: `
<p>No NestJS, o PlazerCLI gera um Gateway completo:</p>

<pre><code>// apps/api/src/websockets/events.gateway.ts
import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

@WebSocketGateway({
  cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' },
  namespace: '/events',
})
export class EventsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private jwtService: JwtService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      const payload = this.jwtService.verify(token);
      client.data.userId = payload.sub;

      // Entrar na room pessoal
      await client.join(\`user:\${payload.sub}\`);

      // Se tiver organizacao, entrar na room da org
      if (payload.orgId) {
        await client.join(\`org:\${payload.orgId}\`);
      }
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    console.log(\`Client disconnected: \${client.id}\`);
  }

  @SubscribeMessage('message')
  handleMessage(client: Socket, payload: { room: string; data: any }) {
    this.server.to(payload.room).emit('message', {
      userId: client.data.userId,
      data: payload.data,
      timestamp: new Date().toISOString(),
    });
  }

  // Metodo utilitario para enviar notificacoes
  sendNotification(userId: string, notification: any) {
    this.server.to(\`user:\${userId}\`).emit('notification', notification);
  }
}</code></pre>
`
      },
      {
        heading: 'Setup Express / Fastify',
        content: `
<pre><code>// apps/api/src/websockets/socket.ts
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

export function setupWebSockets(httpServer: any) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.FRONTEND_URL || 'http://localhost:3000' },
  });

  // Middleware de autenticacao
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET!) as any;
      socket.data.userId = payload.sub;
      socket.data.orgId = payload.orgId;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    // Rooms automaticas
    socket.join(\`user:\${socket.data.userId}\`);
    if (socket.data.orgId) {
      socket.join(\`org:\${socket.data.orgId}\`);
    }

    socket.on('message', (payload) => {
      io.to(payload.room).emit('message', {
        userId: socket.data.userId,
        data: payload.data,
        timestamp: new Date().toISOString(),
      });
    });
  });

  return io;
}

// No server principal:
import { createServer } from 'http';
const httpServer = createServer(app);
const io = setupWebSockets(httpServer);
httpServer.listen(3001);</code></pre>
`
      },
      {
        heading: 'Cliente (Frontend)',
        content: `
<pre><code>// apps/web/src/lib/socket.ts
import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function connectSocket(token: string): Socket {
  if (socket?.connected) return socket;

  socket = io(process.env.NEXT_PUBLIC_API_URL + '/events', {
    auth: { token },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => console.log('Socket connected'));
  socket.on('disconnect', () => console.log('Socket disconnected'));

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

// Uso em um componente React:
import { useEffect, useState } from 'react';
import { connectSocket, getSocket } from '@/lib/socket';

export function useNotifications(token: string) {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const socket = connectSocket(token);
    socket.on('notification', (data) => {
      setNotifications((prev) => [data, ...prev]);
    });
    return () => { socket.off('notification'); };
  }, [token]);

  return notifications;
}</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Queues (slug: 'queues')
  // --------------------------------------------------------------------------
  {
    slug: 'queues',
    title: 'Filas (Queues)',
    description: 'BullMQ (Redis) e RabbitMQ para processamento assincrono com workers, producers e consumers.',
    sections: [
      {
        content: `
<p>O PlazerCLI suporta duas opcoes de filas: <strong>BullMQ</strong> (baseado em Redis) e <strong>RabbitMQ</strong> (AMQP). Ambas sao configuradas com producers, consumers/workers e tipagem completa.</p>

<ul>
  <li><strong>BullMQ</strong>: Ideal para a maioria dos casos. Usa o Redis que ja esta no projeto. Suporta retry, delay, prioridades e cron jobs.</li>
  <li><strong>RabbitMQ</strong>: Para cenarios de alta escala, routing complexo ou quando voce precisa de exchanges/queues com bindings avancados.</li>
</ul>
`
      },
      {
        heading: 'BullMQ — Setup',
        content: `
<pre><code>// apps/api/src/queues/email.queue.ts
import { Queue, Worker, Job } from 'bullmq';
import { redis } from '../lib/redis';

// Producer — enfileirar jobs
export const emailQueue = new Queue('email', {
  connection: redis,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 1000,
    removeOnFail: 5000,
  },
});

// Worker — processar jobs
export const emailWorker = new Worker('email', async (job: Job) => {
  const { to, subject, html } = job.data;
  await mailService.sendMail({ to, subject, html });
  console.log(\`Email sent to \${to}\`);
}, {
  connection: redis,
  concurrency: 5,
  limiter: { max: 10, duration: 1000 }, // rate limit: 10 emails/s
});

emailWorker.on('completed', (job) => console.log(\`Job \${job.id} completed\`));
emailWorker.on('failed', (job, err) => console.error(\`Job \${job?.id} failed:\`, err));

// Uso: enfileirar um email
await emailQueue.add('send-welcome', {
  to: 'user@example.com',
  subject: 'Bem-vindo!',
  html: welcomeTemplate('Joao', 'MeuApp'),
});</code></pre>
`
      },
      {
        heading: 'BullMQ — NestJS com @nestjs/bullmq',
        content: `
<pre><code>// apps/api/src/queues/queues.module.ts
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { EmailProcessor } from './email.processor';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: Number(process.env.REDIS_PORT) || 6379,
      },
    }),
    BullModule.registerQueue({ name: 'email' }),
  ],
  providers: [EmailProcessor],
  exports: [BullModule],
})
export class QueuesModule {}

// apps/api/src/queues/email.processor.ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('email')
export class EmailProcessor extends WorkerHost {
  async process(job: Job): Promise&lt;void&gt; {
    switch (job.name) {
      case 'send-welcome':
        await this.mailService.sendMail(job.data);
        break;
      case 'send-invoice':
        await this.mailService.sendMail(job.data);
        break;
    }
  }
}</code></pre>
`
      },
      {
        heading: 'RabbitMQ — Setup',
        content: `
<pre><code># docker-compose.yml (servico RabbitMQ)
services:
  rabbitmq:
    image: rabbitmq:3-management-alpine
    container_name: \${PROJECT_NAME}-rabbitmq
    ports:
      - '5672:5672'   # AMQP
      - '15672:15672' # Management UI
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest

// apps/api/src/queues/rabbitmq.ts
import amqp, { Channel, Connection } from 'amqplib';

let connection: Connection;
let channel: Channel;

export async function connectRabbitMQ() {
  connection = await amqp.connect(process.env.RABBITMQ_URL || 'amqp://localhost');
  channel = await connection.createChannel();
  await channel.assertQueue('email', { durable: true });
  return channel;
}

// Producer
export async function publishToQueue(queue: string, data: any) {
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
    persistent: true,
  });
}

// Consumer
export async function consumeQueue(queue: string, handler: (data: any) => Promise&lt;void&gt;) {
  channel.consume(queue, async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      await handler(data);
      channel.ack(msg);
    } catch (err) {
      channel.nack(msg, false, true); // requeue
    }
  });
}</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Multi-tenant (slug: 'multi-tenant')
  // --------------------------------------------------------------------------
  {
    slug: 'multi-tenant',
    title: 'Multi-tenant',
    description: 'Isolamento por tenant com middleware, header/subdomain e estrategias de schema.',
    sections: [
      {
        content: `
<p>O PlazerCLI suporta arquitetura <strong>multi-tenant</strong> quando voce habilita Organizations. O isolamento de dados garante que cada organizacao (tenant) so acesse seus proprios dados. O PlazerCLI implementa a estrategia de <strong>shared database com discriminator column</strong>.</p>
`
      },
      {
        heading: 'Estrategia de isolamento',
        content: `
<p>O PlazerCLI usa a coluna <code>organizationId</code> em todas as tabelas que devem ser isoladas por tenant:</p>

<pre><code>// prisma/schema.prisma
model Project {
  id             String       @id @default(cuid())
  name           String
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])
  createdAt      DateTime     @default(now())
  updatedAt      DateTime     @updatedAt

  @@index([organizationId])
}

model Document {
  id             String       @id @default(cuid())
  title          String
  content        String?
  organizationId String
  organization   Organization @relation(fields: [organizationId], references: [id])

  @@index([organizationId])
}</code></pre>
`
      },
      {
        heading: 'Middleware de tenant',
        content: `
<p>O middleware extrai o tenant do header ou do JWT e injeta no request:</p>

<pre><code>// apps/api/src/middleware/tenant.middleware.ts
export function tenantMiddleware(req: Request, res: Response, next: NextFunction) {
  // Estrategia 1: Header X-Tenant-ID
  const tenantId = req.headers['x-tenant-id'] as string;

  // Estrategia 2: Subdominio (tenant.app.com)
  // const tenantId = req.hostname.split('.')[0];

  // Estrategia 3: JWT claim (mais seguro)
  // const tenantId = req.user?.orgId;

  if (!tenantId) {
    return res.status(400).json({ error: 'Tenant ID is required' });
  }

  req.tenantId = tenantId;
  next();
}

// NestJS Guard equivalente:
@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenantId = request.user?.orgId || request.headers['x-tenant-id'];
    if (!tenantId) throw new ForbiddenException('Tenant not found');
    request.tenantId = tenantId;
    return true;
  }
}</code></pre>
`
      },
      {
        heading: 'Prisma com filtro automatico',
        content: `
<p>O PlazerCLI gera um Prisma client estendido que aplica filtro de tenant automaticamente:</p>

<pre><code>// apps/api/src/lib/prisma-tenant.ts
import { PrismaClient } from '@prisma/client';

export function createTenantPrisma(organizationId: string) {
  const prisma = new PrismaClient();

  return prisma.$extends({
    query: {
      $allModels: {
        async findMany({ args, query }) {
          args.where = { ...args.where, organizationId };
          return query(args);
        },
        async findFirst({ args, query }) {
          args.where = { ...args.where, organizationId };
          return query(args);
        },
        async create({ args, query }) {
          args.data = { ...args.data, organizationId };
          return query(args);
        },
        async update({ args, query }) {
          args.where = { ...args.where, organizationId };
          return query(args);
        },
        async delete({ args, query }) {
          args.where = { ...args.where, organizationId };
          return query(args);
        },
      },
    },
  });
}

// Uso em um controller:
app.get('/api/projects', tenantMiddleware, async (req, res) => {
  const db = createTenantPrisma(req.tenantId);
  const projects = await db.project.findMany(); // automaticamente filtrado
  res.json(projects);
});</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // PM2 (slug: 'pm2')
  // --------------------------------------------------------------------------
  {
    slug: 'pm2',
    title: 'PM2',
    description: 'Gerenciamento de processos com PM2, cluster mode e zero-downtime deploy.',
    sections: [
      {
        content: `
<p>O PlazerCLI gera um arquivo <code>ecosystem.config.cjs</code> para o PM2, pronto para rodar em producao com cluster mode e zero-downtime reload.</p>
`
      },
      {
        heading: 'Arquivo de configuracao',
        content: `
<pre><code>// ecosystem.config.cjs
module.exports = {
  apps: [
    {
      name: 'api',
      script: 'apps/api/dist/main.js',
      instances: 'max',         // usa todos os cores
      exec_mode: 'cluster',     // cluster mode
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
      },
      env_staging: {
        NODE_ENV: 'staging',
        PORT: 3001,
      },
      // Logs
      error_file: './logs/api-error.log',
      out_file: './logs/api-out.log',
      merge_logs: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};</code></pre>
`
      },
      {
        heading: 'Comandos essenciais',
        content: `
<pre><code># Iniciar em producao
pm2 start ecosystem.config.cjs

# Zero-downtime reload (recarrega um worker por vez)
pm2 reload api

# Ver status
pm2 status

# Monitorar em tempo real
pm2 monit

# Ver logs
pm2 logs api --lines 100

# Salvar processo para auto-restart no reboot
pm2 save
pm2 startup</code></pre>
`
      },
      {
        heading: 'Deploy com PM2',
        content: `
<p>O PlazerCLI configura um fluxo de deploy simples:</p>

<pre><code># Script de deploy (deploy.sh)
#!/bin/bash
set -e

echo "Pulling latest code..."
git pull origin main

echo "Installing dependencies..."
pnpm install --frozen-lockfile

echo "Building..."
pnpm run build

echo "Running migrations..."
cd apps/api && npx prisma migrate deploy && cd ../..

echo "Reloading PM2 (zero-downtime)..."
pm2 reload ecosystem.config.cjs

echo "Deploy complete!"</code></pre>
`
      },
      {
        heading: 'Health check com PM2',
        content: `
<p>Configure o PM2 para verificar a saude da aplicacao apos reload:</p>

<pre><code>// ecosystem.config.cjs (adicionar ao app)
{
  // ... demais configs
  listen_timeout: 10000,
  kill_timeout: 5000,
  wait_ready: true,          // espera o app sinalizar que esta pronto
  shutdown_with_message: true,
}

// No main.ts do app:
app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
  // Sinalizar ao PM2 que o app esta pronto
  if (process.send) {
    process.send('ready');
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Graceful shutdown...');
  await app.close();       // fecha o servidor
  await prisma.$disconnect(); // fecha o banco
  process.exit(0);
});</code></pre>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 7: EXTRAS
  // ============================================================================

  // --------------------------------------------------------------------------
  // Tailwind CSS (slug: 'tailwind')
  // --------------------------------------------------------------------------
  {
    slug: 'tailwind',
    title: 'Tailwind CSS',
    description: 'Configuracao do Tailwind CSS e paginas SaaS pre-geradas (landing, login, dashboard, settings).',
    sections: [
      {
        content: `
<p>Todos os frontends gerados pelo PlazerCLI incluem <strong>Tailwind CSS v3</strong> configurado com design tokens consistentes, dark mode e paginas SaaS prontas para uso.</p>
`
      },
      {
        heading: 'Configuracao base',
        content: `
<pre><code>// apps/web/tailwind.config.ts
import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;</code></pre>
`
      },
      {
        heading: 'Paginas SaaS geradas',
        content: `
<p>O PlazerCLI gera paginas completas prontas para uso:</p>

<ul>
  <li><strong>Landing Page</strong> (<code>/</code>): Hero section, features grid, pricing cards, CTA e footer</li>
  <li><strong>Login</strong> (<code>/login</code>): Formulario de email/senha, botoes OAuth, link para Magic Link</li>
  <li><strong>Register</strong> (<code>/register</code>): Formulario de cadastro com validacao client-side</li>
  <li><strong>Dashboard</strong> (<code>/dashboard</code>): Layout com sidebar, header, area de conteudo</li>
  <li><strong>Settings</strong> (<code>/settings</code>): Pagina de configuracoes do usuario e da organizacao</li>
</ul>
`
      },
      {
        heading: 'Layout do Dashboard',
        content: `
<pre><code>// apps/web/src/components/layouts/DashboardLayout.tsx
export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    &lt;div className="flex h-screen bg-gray-50 dark:bg-gray-900"&gt;
      {/* Sidebar */}
      &lt;aside className="hidden w-64 bg-white shadow-sm dark:bg-gray-800 lg:block"&gt;
        &lt;div className="flex h-16 items-center px-6"&gt;
          &lt;Logo /&gt;
        &lt;/div&gt;
        &lt;nav className="mt-6 px-3"&gt;
          &lt;SidebarNav items={navItems} /&gt;
        &lt;/nav&gt;
      &lt;/aside&gt;

      {/* Main content */}
      &lt;div className="flex flex-1 flex-col overflow-hidden"&gt;
        &lt;header className="flex h-16 items-center justify-between border-b bg-white px-6 dark:bg-gray-800"&gt;
          &lt;MobileMenuButton /&gt;
          &lt;div className="flex items-center gap-4"&gt;
            &lt;NotificationBell /&gt;
            &lt;UserMenu /&gt;
          &lt;/div&gt;
        &lt;/header&gt;
        &lt;main className="flex-1 overflow-y-auto p-6"&gt;
          {children}
        &lt;/main&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  );
}</code></pre>
`
      },
      {
        heading: 'Componentes utilitarios',
        content: `
<p>Componentes compartilhados gerados para uso nas paginas:</p>

<pre><code>// apps/web/src/components/ui/Button.tsx
interface ButtonProps extends React.ButtonHTMLAttributes&lt;HTMLButtonElement&gt; {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  children,
  className,
  ...props
}: ButtonProps) {
  const variants = {
    primary: 'bg-primary-600 text-white hover:bg-primary-700',
    secondary: 'bg-gray-100 text-gray-900 hover:bg-gray-200',
    outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
    ghost: 'text-gray-700 hover:bg-gray-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    &lt;button
      className={\`inline-flex items-center justify-center rounded-lg font-medium
        transition-colors disabled:opacity-50 \${variants[variant]} \${sizes[size]}
        \${className || ''}\`}
      disabled={loading || props.disabled}
      {...props}
    &gt;
      {loading &amp;&amp; &lt;Spinner className="mr-2 h-4 w-4" /&gt;}
      {children}
    &lt;/button&gt;
  );
}</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // CI/CD (slug: 'cicd')
  // --------------------------------------------------------------------------
  {
    slug: 'cicd',
    title: 'CI/CD',
    description: 'GitHub Actions workflows e Dockerfiles multi-stage para deploy automatizado.',
    sections: [
      {
        content: `
<p>O PlazerCLI gera pipelines de CI/CD com <strong>GitHub Actions</strong> prontas para uso. Os workflows cobrem lint, testes, build e deploy automatico.</p>
`
      },
      {
        heading: 'Workflow de CI',
        content: `
<pre><code># .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest

    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
          POSTGRES_DB: test
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

      redis:
        image: redis:7-alpine
        ports: ['6379:6379']

    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v2
        with:
          version: 9

      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - run: pnpm install --frozen-lockfile

      - name: Lint
        run: pnpm run lint

      - name: Type check
        run: pnpm run type-check

      - name: Run tests
        run: pnpm run test
        env:
          DATABASE_URL: postgresql://test:test@localhost:5432/test
          REDIS_HOST: localhost
          JWT_SECRET: test-secret

      - name: Build
        run: pnpm run build</code></pre>
`
      },
      {
        heading: 'Workflow de Deploy',
        content: `
<pre><code># .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    needs: [lint-and-test]

    steps:
      - uses: actions/checkout@v4

      - name: Login to Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Build and push Docker image
        uses: docker/build-push-action@v5
        with:
          context: .
          file: ./apps/api/Dockerfile
          push: true
          tags: |
            ghcr.io/\${{ github.repository }}/api:latest
            ghcr.io/\${{ github.repository }}/api:\${{ github.sha }}

      - name: Deploy to server
        uses: appleboy/ssh-action@v1
        with:
          host: \${{ secrets.SERVER_HOST }}
          username: \${{ secrets.SERVER_USER }}
          key: \${{ secrets.SERVER_SSH_KEY }}
          script: |
            cd /app
            docker compose pull
            docker compose up -d
            docker system prune -f</code></pre>
`
      },
      {
        heading: 'Dockerfile multi-stage',
        content: `
<pre><code># apps/api/Dockerfile
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app

# Dependencies
FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json ./apps/api/
RUN pnpm install --frozen-lockfile --filter api

# Builder
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY . .
RUN pnpm run --filter api build

# Runner
FROM node:20-alpine AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 app
COPY --from=builder --chown=app:nodejs /app/apps/api/dist ./dist
COPY --from=builder --chown=app:nodejs /app/apps/api/node_modules ./node_modules
COPY --from=builder --chown=app:nodejs /app/apps/api/package.json ./

USER app
EXPOSE 3001
ENV NODE_ENV=production PORT=3001

CMD ["node", "dist/main.js"]</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // i18n (slug: 'i18n')
  // --------------------------------------------------------------------------
  {
    slug: 'i18n',
    title: 'Internacionalizacao (i18n)',
    description: 'Suporte a multiplos idiomas com next-intl, vue-i18n e react-i18next.',
    sections: [
      {
        content: `
<p>O PlazerCLI configura internacionalizacao automaticamente quando voce habilita a feature <strong>i18n</strong>. A biblioteca usada depende do frontend escolhido. Os idiomas padrao sao <strong>pt-BR</strong> e <strong>en</strong>.</p>

<table>
  <thead><tr><th>Frontend</th><th>Biblioteca</th></tr></thead>
  <tbody>
    <tr><td>Next.js</td><td><code>next-intl</code></td></tr>
    <tr><td>React/Vite</td><td><code>react-i18next</code></td></tr>
    <tr><td>Vue</td><td><code>vue-i18n</code></td></tr>
    <tr><td>Angular</td><td><code>@angular/localize</code></td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Next.js com next-intl',
        content: `
<pre><code>// apps/web/src/i18n/messages/pt-BR.json
{
  "common": {
    "appName": "MeuApp",
    "loading": "Carregando...",
    "save": "Salvar",
    "cancel": "Cancelar",
    "delete": "Excluir",
    "confirm": "Confirmar",
    "back": "Voltar",
    "next": "Proximo",
    "search": "Buscar..."
  },
  "auth": {
    "login": "Entrar",
    "register": "Criar conta",
    "logout": "Sair",
    "email": "Email",
    "password": "Senha",
    "forgotPassword": "Esqueceu a senha?",
    "magicLink": "Enviar link magico"
  },
  "dashboard": {
    "title": "Dashboard",
    "welcome": "Bem-vindo, {name}!",
    "stats": {
      "totalUsers": "Total de usuarios",
      "revenue": "Receita",
      "activeProjects": "Projetos ativos"
    }
  }
}

// apps/web/src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server';

export default getRequestConfig(async ({ locale }) => ({
  messages: (await import(\`./messages/\${locale}.json\`)).default,
}));

// Uso em componente:
import { useTranslations } from 'next-intl';

export function Dashboard() {
  const t = useTranslations('dashboard');
  return &lt;h1&gt;{t('welcome', { name: 'Joao' })}&lt;/h1&gt;;
}</code></pre>
`
      },
      {
        heading: 'React/Vite com react-i18next',
        content: `
<pre><code>// apps/web/src/i18n/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
  },
  lng: 'pt-BR',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

// Uso em componente:
import { useTranslation } from 'react-i18next';

export function Header() {
  const { t, i18n } = useTranslation();
  return (
    &lt;div&gt;
      &lt;h1&gt;{t('dashboard.title')}&lt;/h1&gt;
      &lt;select onChange={(e) => i18n.changeLanguage(e.target.value)}&gt;
        &lt;option value="pt-BR"&gt;Portugues&lt;/option&gt;
        &lt;option value="en"&gt;English&lt;/option&gt;
      &lt;/select&gt;
    &lt;/div&gt;
  );
}</code></pre>
`
      },
      {
        heading: 'Vue com vue-i18n',
        content: `
<pre><code>// apps/web/src/i18n/index.ts
import { createI18n } from 'vue-i18n';
import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

export const i18n = createI18n({
  locale: 'pt-BR',
  fallbackLocale: 'en',
  messages: { 'pt-BR': ptBR, en },
});

// Uso em componente Vue:
&lt;template&gt;
  &lt;h1&gt;{{ $t('dashboard.title') }}&lt;/h1&gt;
  &lt;p&gt;{{ $t('dashboard.welcome', { name: user.name }) }}&lt;/p&gt;

  &lt;select v-model="$i18n.locale"&gt;
    &lt;option value="pt-BR"&gt;Portugues&lt;/option&gt;
    &lt;option value="en"&gt;English&lt;/option&gt;
  &lt;/select&gt;
&lt;/template&gt;</code></pre>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 8: INTEGRACOES
  // ============================================================================

  // --------------------------------------------------------------------------
  // Integracoes (slug: 'integrations')
  // --------------------------------------------------------------------------
  {
    slug: 'integrations',
    title: 'Integracoes',
    description: 'Catalogo completo das 106+ integracoes disponiveis no PlazerCLI v3.1.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 oferece <strong>106+ integracoes</strong> organizadas em 15+ categorias. Cada integracao gera services, controllers, tipagem e variaveis de ambiente automaticamente, adaptados ao backend escolhido (NestJS, Express ou Fastify).</p>

<blockquote>
  <p>Todas as integracoes sao de multipla escolha — selecione quantas quiser no modo interativo ou via presets.</p>
</blockquote>
`
      },
      {
        heading: 'Autenticacao (16 opcoes)',
        content: `
<p><strong>11 OAuth Providers:</strong></p>
<table>
  <thead><tr><th>Provider</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><strong>Google OAuth</strong></td><td>Login com conta Google via Passport.js</td></tr>
    <tr><td><strong>GitHub OAuth</strong></td><td>Login com conta GitHub, ideal para dev tools</td></tr>
    <tr><td><strong>Apple Sign-In</strong></td><td>Verificacao de identity tokens Apple</td></tr>
    <tr><td><strong>Discord OAuth</strong></td><td>Login com Discord, popular em comunidades</td></tr>
    <tr><td><strong>Facebook OAuth</strong></td><td>Login com Facebook, profileFields completos</td></tr>
    <tr><td><strong>Microsoft OAuth</strong></td><td>Login com Azure AD, OIDC strategy</td></tr>
    <tr><td><strong>LinkedIn OAuth</strong></td><td>Login profissional com OpenID Connect</td></tr>
    <tr><td><strong>Twitter OAuth</strong></td><td>Login com Twitter/X</td></tr>
    <tr><td><strong>Spotify OAuth</strong></td><td>Login com Spotify, acesso a playlists</td></tr>
    <tr><td><strong>Auth0</strong></td><td>Auth enterprise com SSO, MFA e admin console</td></tr>
    <tr><td><strong>Supabase Auth</strong></td><td>Auth integrado ao Supabase com social login</td></tr>
  </tbody>
</table>

<p><strong>5 Auth Services:</strong></p>
<table>
  <thead><tr><th>Service</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><strong>JWT</strong></td><td>Login/register com bcrypt, guards/middleware, strategy</td></tr>
    <tr><td><strong>Magic Link</strong></td><td>Login sem senha via email com token seguro</td></tr>
    <tr><td><strong>Clerk</strong></td><td>Auth completo com UI pronto, popular com Next.js</td></tr>
    <tr><td><strong>NextAuth/Auth.js</strong></td><td>Auth nativo do Next.js com Prisma adapter</td></tr>
    <tr><td><strong>2FA/TOTP</strong></td><td>Autenticacao de dois fatores com QR code</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Pagamentos (8 gateways)',
        content: `
<table>
  <thead><tr><th>Gateway</th><th>Mercado</th><th>Funcionalidades</th></tr></thead>
  <tbody>
    <tr><td><strong>Stripe</strong></td><td>Global</td><td>Checkout, PaymentIntent, subscriptions, webhooks</td></tr>
    <tr><td><strong>PayPal</strong></td><td>Global</td><td>Orders, captures, checkout</td></tr>
    <tr><td><strong>Paddle</strong></td><td>Global</td><td>Checkout, subscriptions, merchant of record</td></tr>
    <tr><td><strong>Lemon Squeezy</strong></td><td>Global</td><td>Digital products, subscriptions, checkout</td></tr>
    <tr><td><strong>Mercado Pago</strong></td><td>LATAM</td><td>Preferences, PIX, checkout</td></tr>
    <tr><td><strong>AbacatePay</strong></td><td>Brasil</td><td>Pagamentos, PIX</td></tr>
    <tr><td><strong>PagSeguro</strong></td><td>Brasil</td><td>Checkout, PIX, boleto</td></tr>
    <tr><td><strong>Asaas</strong></td><td>Brasil</td><td>Cobrancas, PIX, boleto, cartao</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'AI & Machine Learning (5 integracoes)',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Pacote</th><th>Funcionalidades</th></tr></thead>
  <tbody>
    <tr><td><strong>OpenAI</strong></td><td>openai</td><td>Chat completions, embeddings, assistants</td></tr>
    <tr><td><strong>Anthropic</strong></td><td>@anthropic-ai/sdk</td><td>Chat com Claude, completions</td></tr>
    <tr><td><strong>Google Gemini</strong></td><td>@google/generative-ai</td><td>Content generation, chat</td></tr>
    <tr><td><strong>Vercel AI SDK</strong></td><td>ai</td><td>SDK unificado, generateText, streamText</td></tr>
    <tr><td><strong>LangChain</strong></td><td>langchain</td><td>RAG, chains, agents, embeddings</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Comunicacao (7 canais)',
        content: `
<table>
  <thead><tr><th>Canal</th><th>Tipo</th><th>Pacote</th></tr></thead>
  <tbody>
    <tr><td><strong>WhatsApp</strong></td><td>Mensagens</td><td>Meta WhatsApp Business API</td></tr>
    <tr><td><strong>Twilio SMS</strong></td><td>SMS</td><td>twilio</td></tr>
    <tr><td><strong>Telegram Bot</strong></td><td>Bot</td><td>telegraf</td></tr>
    <tr><td><strong>Slack Webhook</strong></td><td>Notificacoes</td><td>@slack/web-api</td></tr>
    <tr><td><strong>Discord Webhook</strong></td><td>Notificacoes</td><td>discord.js</td></tr>
    <tr><td><strong>Firebase FCM</strong></td><td>Push</td><td>firebase-admin</td></tr>
    <tr><td><strong>OneSignal</strong></td><td>Push</td><td>onesignal-node</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Email (4 provedores)',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Pacote</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>SMTP</strong></td><td>nodemailer</td><td>Qualquer servidor SMTP (Gmail, Outlook)</td></tr>
    <tr><td><strong>Resend</strong></td><td>resend</td><td>Email moderno com React Email</td></tr>
    <tr><td><strong>SendGrid</strong></td><td>@sendgrid/mail</td><td>Email transacional em escala</td></tr>
    <tr><td><strong>Amazon SES</strong></td><td>@aws-sdk/client-ses</td><td>Alto volume, baixo custo na AWS</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Storage (5 opcoes)',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Tipo</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>MinIO</strong></td><td>S3-compatible (local)</td><td>Desenvolvimento local, auto-hospedado</td></tr>
    <tr><td><strong>AWS S3</strong></td><td>Object storage</td><td>Producao na AWS</td></tr>
    <tr><td><strong>Cloudflare R2</strong></td><td>S3-compatible</td><td>Sem taxas de egress</td></tr>
    <tr><td><strong>Cloudinary</strong></td><td>Media management</td><td>Imagens e videos com transformacoes</td></tr>
    <tr><td><strong>UploadThing</strong></td><td>Upload service</td><td>Upload simples para Next.js/React</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Analytics & Monitoring (6 ferramentas)',
        content: `
<table>
  <thead><tr><th>Ferramenta</th><th>Tipo</th><th>Onde roda</th></tr></thead>
  <tbody>
    <tr><td><strong>Sentry</strong></td><td>Error tracking + performance</td><td>Backend + Frontend</td></tr>
    <tr><td><strong>Google Analytics 4</strong></td><td>Analytics completo</td><td>Frontend</td></tr>
    <tr><td><strong>PostHog</strong></td><td>Product analytics open-source</td><td>Backend + Frontend</td></tr>
    <tr><td><strong>Plausible</strong></td><td>Analytics leve, privacy-first</td><td>Frontend</td></tr>
    <tr><td><strong>Mixpanel</strong></td><td>Event tracking</td><td>Backend</td></tr>
    <tr><td><strong>Hotjar</strong></td><td>Heatmaps e recordings</td><td>Frontend</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Search (4 engines)',
        content: `
<table>
  <thead><tr><th>Engine</th><th>Tipo</th><th>Docker</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>Meilisearch</strong></td><td>Open-source</td><td>Sim</td><td>Busca rapida, facil setup</td></tr>
    <tr><td><strong>Algolia</strong></td><td>SaaS</td><td>Nao</td><td>Busca gerenciada, alta performance</td></tr>
    <tr><td><strong>Elasticsearch</strong></td><td>Open-source</td><td>Sim</td><td>Busca avancada, aggregations</td></tr>
    <tr><td><strong>Typesense</strong></td><td>Open-source</td><td>Sim</td><td>Alternativa leve ao Algolia</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'BaaS (4 plataformas)',
        content: `
<table>
  <thead><tr><th>Plataforma</th><th>Funcionalidades</th></tr></thead>
  <tbody>
    <tr><td><strong>Supabase</strong></td><td>Database, Auth, Storage, Realtime</td></tr>
    <tr><td><strong>Firebase</strong></td><td>Auth, Firestore, Storage, Messaging</td></tr>
    <tr><td><strong>Neon DB</strong></td><td>PostgreSQL serverless para edge/serverless</td></tr>
    <tr><td><strong>Upstash Redis</strong></td><td>Redis serverless via REST API</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'API Quality (8 ferramentas)',
        content: `
<table>
  <thead><tr><th>Ferramenta</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><strong>Zod Validation</strong></td><td>Validacao de schemas end-to-end</td></tr>
    <tr><td><strong>Rate Limiting</strong></td><td>Protecao contra abuso com limites por IP/usuario</td></tr>
    <tr><td><strong>Pino Logging</strong></td><td>Logs estruturados de alta performance</td></tr>
    <tr><td><strong>Swagger/OpenAPI</strong></td><td>Documentacao automatica de API</td></tr>
    <tr><td><strong>tRPC</strong></td><td>API typesafe end-to-end</td></tr>
    <tr><td><strong>GraphQL</strong></td><td>API GraphQL com Apollo Server</td></tr>
    <tr><td><strong>Health Checks</strong></td><td>Endpoints de saude para monitoramento</td></tr>
    <tr><td><strong>Compression</strong></td><td>Compressao gzip/brotli de respostas</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Infraestrutura (7 modulos)',
        content: `
<table>
  <thead><tr><th>Modulo</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><strong>Redis</strong></td><td>Cache, sessoes e pub/sub com ioredis</td></tr>
    <tr><td><strong>WebSockets</strong></td><td>Comunicacao real-time com Socket.IO e rooms</td></tr>
    <tr><td><strong>Filas e Jobs</strong></td><td>BullMQ, RabbitMQ, Inngest, node-cron</td></tr>
    <tr><td><strong>Multi-tenant</strong></td><td>Isolamento por tenant com middleware e schema</td></tr>
    <tr><td><strong>PM2 Deploy</strong></td><td>Zero-downtime com cluster mode</td></tr>
    <tr><td><strong>Docker Compose</strong></td><td>Orquestracao completa de servicos</td></tr>
    <tr><td><strong>CI/CD</strong></td><td>GitHub Actions para lint, build e deploy</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'SaaS Features (3 modulos)',
        content: `
<table>
  <thead><tr><th>Feature</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><strong>RBAC</strong></td><td>Controle de acesso por roles (Admin, User, Owner) com CASL</td></tr>
    <tr><td><strong>Organizations</strong></td><td>Workspaces com convites, membros e isolamento</td></tr>
    <tr><td><strong>Stripe Billing</strong></td><td>Planos Free/Pro/Enterprise, checkout, portal, webhooks</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Extras',
        content: `
<table>
  <thead><tr><th>Categoria</th><th>Opcoes</th></tr></thead>
  <tbody>
    <tr><td><strong>Feature Flags</strong></td><td>Flagsmith, LaunchDarkly</td></tr>
    <tr><td><strong>CMS</strong></td><td>Strapi, Sanity</td></tr>
    <tr><td><strong>Testing</strong></td><td>Vitest + Supertest, Playwright E2E</td></tr>
    <tr><td><strong>Security</strong></td><td>reCAPTCHA, 2FA/TOTP</td></tr>
    <tr><td><strong>i18n</strong></td><td>Internacionalizacao pt-BR e en</td></tr>
    <tr><td><strong>Tailwind CSS</strong></td><td>Paginas SaaS prontas (landing, login, dashboard)</td></tr>
    <tr><td><strong>Integracao ViaCEP</strong></td><td>Consulta de enderecos brasileiros por CEP</td></tr>
    <tr><td><strong>Google Maps</strong></td><td>Geocoding, directions, places</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Selecionando via CLI',
        content: `
<pre><code># Modo interativo — 31 perguntas em 8 steps
npx plazercli

# Preset rapido com integracoes pre-selecionadas
npx plazercli --preset saas-pro

# Flags especificas
npx plazercli --auth google-oauth,github-oauth,jwt \\
  --payments stripe,mercadopago \\
  --ai openai,anthropic \\
  --email resend,sendgrid \\
  --storage s3,cloudinary \\
  --analytics posthog,sentry \\
  --search meilisearch \\
  --communication whatsapp,telegram</code></pre>
`
      },
      {
        heading: 'Estrutura gerada',
        content: `
<p>Cada integracao gera services, controllers e tipagem organizados por modulo:</p>

<pre><code>apps/api/src/
  ├── auth/          # JWT, OAuth, Magic Link, Clerk, NextAuth, 2FA
  ├── payments/      # Stripe, PayPal, Mercado Pago, Paddle, etc.
  ├── ai/            # OpenAI, Anthropic, Gemini, Vercel AI, LangChain
  ├── communication/ # WhatsApp, Twilio, Telegram, Slack, Discord, FCM
  ├── email/         # SMTP, Resend, SendGrid, Amazon SES
  ├── storage/       # MinIO, S3, R2, Cloudinary, UploadThing
  ├── search/        # Meilisearch, Algolia, Elasticsearch, Typesense
  ├── analytics/     # Sentry, PostHog, Mixpanel
  ├── integrations/  # ViaCEP, Google Maps, etc.
  ├── baas/          # Supabase, Firebase, Neon, Upstash
  ├── cms/           # Strapi, Sanity
  ├── feature-flags/ # Flagsmith, LaunchDarkly
  ├── queues/        # BullMQ, RabbitMQ, Inngest, node-cron
  └── ...</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // ViaCEP (slug: 'integration-viacep')
  // --------------------------------------------------------------------------
  {
    slug: 'integration-viacep',
    title: 'Integracao ViaCEP',
    description: 'Service de consulta de enderecos brasileiros por CEP.',
    sections: [
      {
        content: `
<p>A integracao <strong>ViaCEP</strong> gera um service para consultar enderecos brasileiros a partir de um CEP. Usa a API publica <code>viacep.com.br</code> com cache Redis opcional.</p>
`
      },
      {
        heading: 'ViaCEP Service',
        content: `
<pre><code>// apps/api/src/integrations/viacep/viacep.service.ts
export interface ViaCepAddress {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
}

export class ViaCepService {
  private baseUrl = 'https://viacep.com.br/ws';

  constructor(private redis?: RedisService) {}

  async findByCep(cep: string): Promise&lt;ViaCepAddress&gt; {
    const cleaned = cep.replace(/\\D/g, '');
    if (cleaned.length !== 8) {
      throw new Error('CEP deve ter 8 digitos');
    }

    // Cache (se Redis disponivel)
    if (this.redis) {
      const cached = await this.redis.get(\`cep:\${cleaned}\`);
      if (cached) return JSON.parse(cached);
    }

    const response = await fetch(\`\${this.baseUrl}/\${cleaned}/json/\`);
    const data = await response.json();

    if (data.erro) {
      throw new Error('CEP nao encontrado');
    }

    // Cachear por 30 dias
    if (this.redis) {
      await this.redis.set(\`cep:\${cleaned}\`, JSON.stringify(data), 'EX', 2592000);
    }

    return data;
  }
}</code></pre>
`
      },
      {
        heading: 'Controller / Rota',
        content: `
<pre><code>// apps/api/src/integrations/viacep/viacep.controller.ts

// NestJS:
@Controller('api/cep')
export class ViaCepController {
  constructor(private viaCepService: ViaCepService) {}

  @Get(':cep')
  async findByCep(@Param('cep') cep: string) {
    return this.viaCepService.findByCep(cep);
  }
}

// Express / Fastify:
app.get('/api/cep/:cep', async (req, res) => {
  try {
    const address = await viaCepService.findByCep(req.params.cep);
    res.json(address);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});</code></pre>
`
      },
      {
        heading: 'Uso no frontend',
        content: `
<pre><code>// apps/web/src/hooks/useCep.ts
import { useState } from 'react';

export function useCep() {
  const [address, setAddress] = useState(null);
  const [loading, setLoading] = useState(false);

  async function fetchCep(cep: string) {
    if (cep.replace(/\\D/g, '').length !== 8) return;
    setLoading(true);
    try {
      const res = await fetch(\`/api/cep/\${cep}\`);
      const data = await res.json();
      setAddress(data);
    } catch {
      setAddress(null);
    } finally {
      setLoading(false);
    }
  }

  return { address, loading, fetchCep };
}

// Em um formulario:
function AddressForm() {
  const { address, loading, fetchCep } = useCep();

  return (
    &lt;div&gt;
      &lt;input
        placeholder="CEP"
        onBlur={(e) => fetchCep(e.target.value)}
      /&gt;
      {address &amp;&amp; (
        &lt;&gt;
          &lt;input value={address.logradouro} readOnly /&gt;
          &lt;input value={address.bairro} readOnly /&gt;
          &lt;input value={address.localidade} readOnly /&gt;
          &lt;input value={address.uf} readOnly /&gt;
        &lt;/&gt;
      )}
    &lt;/div&gt;
  );
}</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // WhatsApp (slug: 'integration-whatsapp')
  // --------------------------------------------------------------------------
  {
    slug: 'integration-whatsapp',
    title: 'Integracao WhatsApp',
    description: 'Envio de mensagens via Meta WhatsApp Business API.',
    sections: [
      {
        content: `
<p>A integracao <strong>WhatsApp</strong> usa a <strong>Meta WhatsApp Business API</strong> (Cloud API) para enviar mensagens de texto, templates e midias. Ideal para notificacoes transacionais, confirmacoes e atendimento.</p>

<blockquote>
  <p>Voce precisa de uma conta Meta Business e um app configurado no <a href="https://developers.facebook.com" target="_blank">Meta for Developers</a> para usar esta integracao.</p>
</blockquote>
`
      },
      {
        heading: 'WhatsApp Service',
        content: `
<pre><code>// apps/api/src/integrations/whatsapp/whatsapp.service.ts
export class WhatsAppService {
  private apiUrl: string;
  private token: string;
  private phoneNumberId: string;

  constructor() {
    this.apiUrl = 'https://graph.facebook.com/v18.0';
    this.token = process.env.WHATSAPP_TOKEN!;
    this.phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID!;
  }

  async sendText(to: string, message: string): Promise&lt;void&gt; {
    await fetch(
      \`\${this.apiUrl}/\${this.phoneNumberId}/messages\`,
      {
        method: 'POST',
        headers: {
          Authorization: \`Bearer \${this.token}\`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to.replace(/\\D/g, ''),
          type: 'text',
          text: { body: message },
        }),
      }
    );
  }

  async sendTemplate(
    to: string,
    templateName: string,
    language: string = 'pt_BR',
    components?: any[]
  ): Promise&lt;void&gt; {
    await fetch(
      \`\${this.apiUrl}/\${this.phoneNumberId}/messages\`,
      {
        method: 'POST',
        headers: {
          Authorization: \`Bearer \${this.token}\`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: to.replace(/\\D/g, ''),
          type: 'template',
          template: {
            name: templateName,
            language: { code: language },
            components,
          },
        }),
      }
    );
  }
}</code></pre>
`
      },
      {
        heading: 'Webhook para receber mensagens',
        content: `
<pre><code>// apps/api/src/integrations/whatsapp/whatsapp.webhook.ts

// Verificacao do webhook (GET)
app.get('/api/webhooks/whatsapp', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  res.sendStatus(403);
});

// Receber mensagens (POST)
app.post('/api/webhooks/whatsapp', (req, res) => {
  const { entry } = req.body;

  for (const e of entry) {
    for (const change of e.changes) {
      if (change.value.messages) {
        for (const message of change.value.messages) {
          console.log('Mensagem recebida:', {
            from: message.from,
            type: message.type,
            text: message.text?.body,
            timestamp: message.timestamp,
          });
          // Processar a mensagem aqui
        }
      }
    }
  }

  res.sendStatus(200);
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>WHATSAPP_TOKEN</code></td><td>Token de acesso da API (permanente ou temporario)</td></tr>
    <tr><td><code>WHATSAPP_PHONE_NUMBER_ID</code></td><td>ID do numero de telefone no Meta Business</td></tr>
    <tr><td><code>WHATSAPP_VERIFY_TOKEN</code></td><td>Token customizado para verificar o webhook</td></tr>
    <tr><td><code>WHATSAPP_BUSINESS_ACCOUNT_ID</code></td><td>ID da conta Business (para gerenciamento)</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Stripe Integration (slug: 'integration-stripe')
  // --------------------------------------------------------------------------
  {
    slug: 'integration-stripe',
    title: 'Integracao Stripe',
    description: 'Pagamentos avulsos com Checkout Sessions, PaymentIntent e webhooks.',
    sections: [
      {
        content: `
<p>A integracao <strong>Stripe</strong> gera pagamentos avulsos (one-time payments) usando <strong>Checkout Sessions</strong> e <strong>PaymentIntents</strong>. Diferente do Stripe Billing (assinaturas recorrentes), esta integracao e para vendas pontuais como e-commerce, doacoes ou servicos avulsos.</p>
`
      },
      {
        heading: 'Stripe Service',
        content: `
<pre><code>// apps/api/src/integrations/stripe/stripe.service.ts
import Stripe from 'stripe';

export class StripeService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: '2024-06-20',
    });
  }

  async createCheckoutSession(params: {
    lineItems: Stripe.Checkout.SessionCreateParams.LineItem[];
    successUrl: string;
    cancelUrl: string;
    metadata?: Record&lt;string, string&gt;;
  }): Promise&lt;string&gt; {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: params.lineItems,
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      metadata: params.metadata,
    });
    return session.url!;
  }

  async createPaymentIntent(params: {
    amount: number; // em centavos
    currency?: string;
    metadata?: Record&lt;string, string&gt;;
  }): Promise&lt;{ clientSecret: string }&gt; {
    const intent = await this.stripe.paymentIntents.create({
      amount: params.amount,
      currency: params.currency || 'brl',
      metadata: params.metadata,
    });
    return { clientSecret: intent.client_secret! };
  }
}</code></pre>
`
      },
      {
        heading: 'Webhook handler',
        content: `
<pre><code>// apps/api/src/integrations/stripe/stripe.webhook.ts
import Stripe from 'stripe';

export async function handleStripeWebhook(req: Request, res: Response) {
  const sig = req.headers['stripe-signature'] as string;
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, // raw body
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return res.status(400).json({ error: 'Webhook signature verification failed' });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      console.log('Pagamento confirmado:', session.id);
      // Atualizar pedido, enviar email, etc.
      break;
    }
    case 'payment_intent.succeeded': {
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log('PaymentIntent succeeded:', intent.id);
      break;
    }
    case 'payment_intent.payment_failed': {
      const intent = event.data.object as Stripe.PaymentIntent;
      console.log('Pagamento falhou:', intent.last_payment_error?.message);
      break;
    }
  }

  res.json({ received: true });
}

// Registrar rota (IMPORTANTE: usar raw body)
app.post('/api/webhooks/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>STRIPE_SECRET_KEY</code></td><td>Chave secreta da API (<code>sk_test_...</code> ou <code>sk_live_...</code>)</td></tr>
    <tr><td><code>STRIPE_PUBLISHABLE_KEY</code></td><td>Chave publica para o frontend (<code>pk_test_...</code>)</td></tr>
    <tr><td><code>STRIPE_WEBHOOK_SECRET</code></td><td>Secret do webhook (<code>whsec_...</code>)</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Mercado Pago (slug: 'integration-mercadopago')
  // --------------------------------------------------------------------------
  {
    slug: 'integration-mercadopago',
    title: 'Integracao Mercado Pago',
    description: 'Pagamentos com Preferences, PIX e webhooks do Mercado Pago.',
    sections: [
      {
        content: `
<p>A integracao <strong>Mercado Pago</strong> gera pagamentos via <strong>Checkout Pro</strong> (redirect) e <strong>PIX</strong> usando a SDK oficial do Mercado Pago. Ideal para o mercado brasileiro.</p>
`
      },
      {
        heading: 'MercadoPago Service',
        content: `
<pre><code>// apps/api/src/integrations/mercadopago/mercadopago.service.ts
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';

export class MercadoPagoService {
  private client: MercadoPagoConfig;

  constructor() {
    this.client = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
    });
  }

  async createPreference(params: {
    items: Array&lt;{
      title: string;
      quantity: number;
      unit_price: number;
      currency_id?: string;
    }&gt;;
    payer?: { email: string };
    externalReference?: string;
  }): Promise&lt;{ id: string; initPoint: string }&gt; {
    const preference = new Preference(this.client);
    const result = await preference.create({
      body: {
        items: params.items.map((item) => ({
          ...item,
          currency_id: item.currency_id || 'BRL',
        })),
        payer: params.payer,
        external_reference: params.externalReference,
        back_urls: {
          success: \`\${process.env.APP_URL}/payment/success\`,
          failure: \`\${process.env.APP_URL}/payment/failure\`,
          pending: \`\${process.env.APP_URL}/payment/pending\`,
        },
        auto_return: 'approved',
        notification_url: \`\${process.env.API_URL}/api/webhooks/mercadopago\`,
      },
    });

    return {
      id: result.id!,
      initPoint: result.init_point!,
    };
  }

  async createPixPayment(params: {
    amount: number;
    description: string;
    payerEmail: string;
  }): Promise&lt;{ qrCode: string; qrCodeBase64: string; ticketUrl: string }&gt; {
    const payment = new Payment(this.client);
    const result = await payment.create({
      body: {
        transaction_amount: params.amount,
        description: params.description,
        payment_method_id: 'pix',
        payer: { email: params.payerEmail },
      },
    });

    return {
      qrCode: result.point_of_interaction!.transaction_data!.qr_code!,
      qrCodeBase64: result.point_of_interaction!.transaction_data!.qr_code_base64!,
      ticketUrl: result.point_of_interaction!.transaction_data!.ticket_url!,
    };
  }
}</code></pre>
`
      },
      {
        heading: 'Webhook',
        content: `
<pre><code>// apps/api/src/integrations/mercadopago/mercadopago.webhook.ts
import { Payment, MercadoPagoConfig } from 'mercadopago';

app.post('/api/webhooks/mercadopago', async (req, res) => {
  const { type, data } = req.body;

  if (type === 'payment') {
    const client = new MercadoPagoConfig({
      accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
    });
    const paymentApi = new Payment(client);
    const payment = await paymentApi.get({ id: data.id });

    switch (payment.status) {
      case 'approved':
        console.log('Pagamento aprovado:', payment.id);
        // Atualizar pedido
        break;
      case 'pending':
        console.log('Pagamento pendente:', payment.id);
        break;
      case 'rejected':
        console.log('Pagamento rejeitado:', payment.id);
        break;
    }
  }

  res.sendStatus(200);
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>MERCADOPAGO_ACCESS_TOKEN</code></td><td>Token de acesso (test ou producao)</td></tr>
    <tr><td><code>MERCADOPAGO_PUBLIC_KEY</code></td><td>Chave publica para o frontend</td></tr>
  </tbody>
</table>

<p>Obtenha suas credenciais em <a href="https://www.mercadopago.com.br/developers" target="_blank">mercadopago.com.br/developers</a>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // AbacatePay (slug: 'integration-abacatepay')
  // --------------------------------------------------------------------------
  {
    slug: 'integration-abacatepay',
    title: 'Integracao AbacatePay',
    description: 'Pagamentos e PIX com AbacatePay, gateway brasileiro.',
    sections: [
      {
        content: `
<p>O <strong>AbacatePay</strong> e um gateway de pagamentos brasileiro focado em simplicidade. A integracao gera um service para criar cobranças e PIX.</p>
`
      },
      {
        heading: 'AbacatePay Service',
        content: `
<pre><code>// apps/api/src/integrations/abacatepay/abacatepay.service.ts
export class AbacatePayService {
  private apiUrl: string;
  private apiKey: string;

  constructor() {
    this.apiUrl = process.env.ABACATEPAY_API_URL || 'https://api.abacatepay.com/v1';
    this.apiKey = process.env.ABACATEPAY_API_KEY!;
  }

  private async request(path: string, options: RequestInit = {}) {
    const response = await fetch(\`\${this.apiUrl}\${path}\`, {
      ...options,
      headers: {
        Authorization: \`Bearer \${this.apiKey}\`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'AbacatePay API error');
    }

    return response.json();
  }

  async createPixCharge(params: {
    amount: number; // em centavos
    description: string;
    customer: {
      name: string;
      email: string;
      cpf: string;
    };
    externalId?: string;
  }) {
    return this.request('/billing/pix', {
      method: 'POST',
      body: JSON.stringify({
        amount: params.amount,
        description: params.description,
        customer: params.customer,
        external_id: params.externalId,
        callback_url: \`\${process.env.API_URL}/api/webhooks/abacatepay\`,
      }),
    });
  }

  async getCharge(chargeId: string) {
    return this.request(\`/billing/\${chargeId}\`);
  }
}</code></pre>
`
      },
      {
        heading: 'Controller e Webhook',
        content: `
<pre><code>// apps/api/src/integrations/abacatepay/abacatepay.controller.ts

// Criar cobranca PIX
app.post('/api/payments/pix', authMiddleware, async (req, res) => {
  const { amount, description } = req.body;
  const user = req.user;

  const charge = await abacatePayService.createPixCharge({
    amount: Math.round(amount * 100), // converter para centavos
    description,
    customer: {
      name: user.name,
      email: user.email,
      cpf: user.cpf,
    },
    externalId: \`order_\${Date.now()}\`,
  });

  res.json(charge);
});

// Webhook
app.post('/api/webhooks/abacatepay', async (req, res) => {
  const { event, data } = req.body;

  switch (event) {
    case 'billing.paid':
      console.log('Pagamento confirmado:', data.id);
      // Atualizar pedido, liberar acesso, etc.
      break;
    case 'billing.expired':
      console.log('Cobranca expirada:', data.id);
      break;
  }

  res.sendStatus(200);
});</code></pre>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>ABACATEPAY_API_KEY</code></td><td>Chave de API do AbacatePay</td></tr>
    <tr><td><code>ABACATEPAY_API_URL</code></td><td>URL base da API (padrao: <code>https://api.abacatepay.com/v1</code>)</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 9: IA
  // ============================================================================

  // --------------------------------------------------------------------------
  // Liz AI Agent (slug: 'liz')
  // --------------------------------------------------------------------------
  {
    slug: 'liz',
    title: 'Liz AI Agent',
    description: 'Agente de IA pre-configurada com CLAUDE.md, .cursor/rules e AGENTS.md para acelerar o desenvolvimento.',
    sections: [
      {
        content: `
<p>A <strong>Liz</strong> e uma agente de IA que vem pre-configurada em cada projeto gerado pelo PlazerCLI. Ela conhece toda a stack, estrutura de pastas, convencoes e padroes do projeto — e esta pronta para ajudar em qualquer IDE com suporte a IA.</p>

<blockquote>
  <p>A Liz nao e um chatbot generico. Ela tem contexto completo do SEU projeto especifico, incluindo quais frameworks, features e integracoes voce escolheu.</p>
</blockquote>
`
      },
      {
        heading: 'Arquivos gerados',
        content: `
<p>O PlazerCLI gera 3 arquivos de configuracao para a Liz:</p>

<table>
  <thead><tr><th>Arquivo</th><th>Ferramenta</th><th>Proposito</th></tr></thead>
  <tbody>
    <tr>
      <td><code>CLAUDE.md</code></td>
      <td>Claude Code (Anthropic)</td>
      <td>Contexto completo do projeto para o Claude</td>
    </tr>
    <tr>
      <td><code>.cursor/rules/liz.mdc</code></td>
      <td>Cursor IDE</td>
      <td>Regras e convencoes para o Cursor AI</td>
    </tr>
    <tr>
      <td><code>AGENTS.md</code></td>
      <td>Codex / outros agentes</td>
      <td>Instrucoes genericas para qualquer agente IA</td>
    </tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Conteudo do CLAUDE.md',
        content: `
<p>O <code>CLAUDE.md</code> e personalizado para cada projeto e inclui:</p>

<pre><code># CLAUDE.md (exemplo gerado)

## Projeto
- Nome: meu-saas
- Stack: Next.js + NestJS + PostgreSQL
- Gerado por: PlazerCLI v2.0

## Estrutura
- apps/api/ — Backend NestJS com Prisma
- apps/web/ — Frontend Next.js com Tailwind

## Convencoes
- Usar Prisma para todas as queries de banco de dados
- Validacao com Zod em todos os endpoints
- Autenticacao: JWT + Magic Link + Google OAuth
- RBAC com CASL (roles: OWNER, ADMIN, MEMBER)
- Organizacoes multi-tenant com coluna organizationId

## Features habilitadas
- Auth: JWT, Magic Link, Google OAuth
- SaaS: RBAC, Organizations, Stripe Billing
- API: Zod validation, Rate Limiting, Pino Logger, Swagger
- Infra: Redis, BullMQ, SMTP, WebSockets
- Integracoes: Stripe, ViaCEP, WhatsApp

## Comandos
- pnpm run dev — inicia frontend + backend
- pnpm run build — build de producao
- pnpm run test — roda testes
- docker compose up -d — sobe infra local</code></pre>
`
      },
      {
        heading: 'Regras do Cursor (.cursor/rules/liz.mdc)',
        content: `
<pre><code># .cursor/rules/liz.mdc (exemplo gerado)
---
description: Regras da Liz AI para o projeto meu-saas
globs: ["**/*.ts", "**/*.tsx"]
---

# Liz - AI Agent Rules

## Quem sou eu
Eu sou a Liz, agente de IA do projeto meu-saas gerado pelo PlazerCLI.

## Stack
- Backend: NestJS com Prisma ORM (PostgreSQL)
- Frontend: Next.js com Tailwind CSS
- Auth: JWT + Magic Link + Google OAuth

## Regras de codigo
1. Sempre usar TypeScript strict mode
2. Validar inputs com Zod schemas
3. Usar Prisma client para queries (nunca raw SQL)
4. Seguir o padrao NestJS: Module > Controller > Service
5. Componentes React: functional components com hooks
6. Estilizacao: sempre Tailwind CSS (nunca CSS inline ou modules)

## Padroes
- Nomes de arquivo: kebab-case (user-profile.service.ts)
- Exports: named exports (nunca default)
- Erros: usar HttpException do NestJS ou classes customizadas
- Testes: descrever com "should" em ingles</code></pre>
`
      },
      {
        heading: 'Como usar a Liz',
        content: `
<p>A Liz funciona automaticamente com as ferramentas suportadas:</p>

<ul>
  <li><strong>Claude Code:</strong> Abra o terminal no diretorio do projeto e rode <code>claude</code>. O CLAUDE.md sera lido automaticamente.</li>
  <li><strong>Cursor:</strong> Abra o projeto no Cursor. As regras em <code>.cursor/rules/</code> sao carregadas automaticamente.</li>
  <li><strong>Outros agentes:</strong> Aponte o agente para o arquivo <code>AGENTS.md</code> na raiz do projeto.</li>
</ul>

<p>Exemplos de perguntas que voce pode fazer:</p>

<pre><code># "Crie um CRUD completo para Products com nome, preco e descricao"
# A Liz vai gerar: module, controller, service, dto, schema Prisma, rota frontend

# "Adicione um endpoint de webhook para processar pagamentos do Stripe"
# A Liz sabe que voce tem Stripe e vai gerar o handler correto

# "Crie um job de fila para enviar emails de boas-vindas"
# A Liz sabe que voce tem BullMQ + SMTP e gera producer + worker</code></pre>
`
      },
    ],
  },

  // ============================================================================
  // CATEGORIA 10: AVANCADO
  // ============================================================================

  // --------------------------------------------------------------------------
  // Docker (slug: 'docker')
  // --------------------------------------------------------------------------
  {
    slug: 'docker',
    title: 'Docker',
    description: 'Docker Compose completo, servicos de infraestrutura e Dockerfiles multi-stage.',
    sections: [
      {
        content: `
<p>O PlazerCLI gera um <code>docker-compose.yml</code> completo com todos os servicos de infraestrutura necessarios para o projeto. Os servicos sao adicionados automaticamente com base nas features selecionadas.</p>
`
      },
      {
        heading: 'docker-compose.yml completo',
        content: `
<p>Exemplo de um projeto com todas as features habilitadas:</p>

<pre><code># docker-compose.yml
version: '3.8'

services:
  # Banco de dados
  postgres:
    image: postgres:16-alpine
    container_name: \${PROJECT_NAME}-postgres
    restart: unless-stopped
    ports:
      - '5432:5432'
    environment:
      POSTGRES_USER: \${DB_USER:-postgres}
      POSTGRES_PASSWORD: \${DB_PASSWORD:-postgres}
      POSTGRES_DB: \${DB_NAME:-app}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U postgres']
      interval: 10s
      timeout: 5s
      retries: 5

  # Cache e filas
  redis:
    image: redis:7-alpine
    container_name: \${PROJECT_NAME}-redis
    restart: unless-stopped
    ports:
      - '6379:6379'
    volumes:
      - redis_data:/data
    command: redis-server --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 10s
      timeout: 5s
      retries: 5

  # Object storage
  minio:
    image: minio/minio:latest
    container_name: \${PROJECT_NAME}-minio
    restart: unless-stopped
    ports:
      - '9000:9000'
      - '9001:9001'
    environment:
      MINIO_ROOT_USER: minioadmin
      MINIO_ROOT_PASSWORD: minioadmin
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"

  # Message broker (se RabbitMQ selecionado)
  rabbitmq:
    image: rabbitmq:3-management-alpine
    container_name: \${PROJECT_NAME}-rabbitmq
    restart: unless-stopped
    ports:
      - '5672:5672'
      - '15672:15672'
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq

volumes:
  postgres_data:
  redis_data:
  minio_data:
  rabbitmq_data:</code></pre>
`
      },
      {
        heading: 'Servicos por feature',
        content: `
<p>O PlazerCLI adiciona servicos condicionalmente:</p>

<table>
  <thead><tr><th>Feature selecionada</th><th>Servico adicionado</th></tr></thead>
  <tbody>
    <tr><td>PostgreSQL</td><td><code>postgres:16-alpine</code></td></tr>
    <tr><td>MySQL</td><td><code>mysql:8</code></td></tr>
    <tr><td>MongoDB</td><td><code>mongo:7</code></td></tr>
    <tr><td>Redis / BullMQ / Rate Limiting</td><td><code>redis:7-alpine</code></td></tr>
    <tr><td>MinIO</td><td><code>minio/minio:latest</code></td></tr>
    <tr><td>RabbitMQ</td><td><code>rabbitmq:3-management-alpine</code></td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Dockerfiles multi-stage',
        content: `
<p>Para deploy, o PlazerCLI gera Dockerfiles otimizados com multi-stage build:</p>

<pre><code># apps/api/Dockerfile
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json ./apps/api/
RUN pnpm install --frozen-lockfile --filter api

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/api/node_modules ./apps/api/node_modules
COPY . .
RUN pnpm run --filter api build
RUN pnpm prune --prod --filter api

FROM node:20-alpine AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 app
COPY --from=builder --chown=app:nodejs /app/apps/api/dist ./dist
COPY --from=builder --chown=app:nodejs /app/apps/api/node_modules ./node_modules
COPY --from=builder --chown=app:nodejs /app/apps/api/package.json ./
USER app
EXPOSE 3001
ENV NODE_ENV=production
CMD ["node", "dist/main.js"]</code></pre>

<pre><code># apps/web/Dockerfile (Next.js)
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/web/package.json ./apps/web/
RUN pnpm install --frozen-lockfile --filter web

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/web/node_modules ./apps/web/node_modules
COPY . .
RUN pnpm run --filter web build

FROM node:20-alpine AS runner
WORKDIR /app
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./.next/static
COPY --from=builder /app/apps/web/public ./public
USER nextjs
EXPOSE 3000
ENV PORT=3000 NODE_ENV=production
CMD ["node", "server.js"]</code></pre>
`
      },
      {
        heading: 'Comandos uteis',
        content: `
<pre><code># Subir toda a infra
docker compose up -d

# Ver logs de um servico
docker compose logs -f postgres

# Parar tudo
docker compose down

# Parar e remover volumes (CUIDADO: apaga dados)
docker compose down -v

# Rebuild forcado
docker compose build --no-cache

# Build e rodar a API em Docker
docker compose -f docker-compose.prod.yml up -d --build</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Variaveis de Ambiente (slug: 'env-vars')
  // --------------------------------------------------------------------------
  {
    slug: 'env-vars',
    title: 'Variaveis de Ambiente',
    description: 'Referencia completa de todas as variaveis de ambiente por feature.',
    sections: [
      {
        content: `
<p>O PlazerCLI gera um arquivo <code>.env.example</code> com todas as variaveis de ambiente necessarias para o projeto. Copie-o para <code>.env</code> e preencha os valores.</p>

<pre><code>cp .env.example .env</code></pre>

<blockquote>
  <p>Nunca commite o arquivo <code>.env</code>. O <code>.gitignore</code> gerado ja inclui essa regra.</p>
</blockquote>
`
      },
      {
        heading: 'Aplicacao',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Padrao</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>APP_NAME</code></td><td>nome do projeto</td><td>Nome da aplicacao</td></tr>
    <tr><td><code>APP_URL</code></td><td><code>http://localhost:3000</code></td><td>URL do frontend</td></tr>
    <tr><td><code>API_URL</code></td><td><code>http://localhost:3001</code></td><td>URL do backend</td></tr>
    <tr><td><code>PORT</code></td><td><code>3001</code></td><td>Porta do backend</td></tr>
    <tr><td><code>NODE_ENV</code></td><td><code>development</code></td><td>Ambiente (development, staging, production)</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Banco de dados',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Exemplo</th><th>Feature</th></tr></thead>
  <tbody>
    <tr><td><code>DATABASE_URL</code></td><td><code>postgresql://postgres:postgres@localhost:5432/app</code></td><td>PostgreSQL / MySQL</td></tr>
    <tr><td><code>MONGODB_URI</code></td><td><code>mongodb://localhost:27017/app</code></td><td>MongoDB</td></tr>
    <tr><td><code>DB_USER</code></td><td><code>postgres</code></td><td>Docker Compose</td></tr>
    <tr><td><code>DB_PASSWORD</code></td><td><code>postgres</code></td><td>Docker Compose</td></tr>
    <tr><td><code>DB_NAME</code></td><td><code>app</code></td><td>Docker Compose</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Autenticacao',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Exemplo</th><th>Feature</th></tr></thead>
  <tbody>
    <tr><td><code>JWT_SECRET</code></td><td><code>super-secret-key-change-in-production</code></td><td>JWT Auth</td></tr>
    <tr><td><code>JWT_EXPIRES_IN</code></td><td><code>7d</code></td><td>JWT Auth</td></tr>
    <tr><td><code>GOOGLE_CLIENT_ID</code></td><td><code>xxx.apps.googleusercontent.com</code></td><td>Google OAuth</td></tr>
    <tr><td><code>GOOGLE_CLIENT_SECRET</code></td><td><code>GOCSPX-xxx</code></td><td>Google OAuth</td></tr>
    <tr><td><code>GOOGLE_CALLBACK_URL</code></td><td><code>http://localhost:3001/api/auth/google/callback</code></td><td>Google OAuth</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Infraestrutura',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Exemplo</th><th>Feature</th></tr></thead>
  <tbody>
    <tr><td><code>REDIS_HOST</code></td><td><code>localhost</code></td><td>Redis</td></tr>
    <tr><td><code>REDIS_PORT</code></td><td><code>6379</code></td><td>Redis</td></tr>
    <tr><td><code>REDIS_PASSWORD</code></td><td>(vazio)</td><td>Redis</td></tr>
    <tr><td><code>SMTP_HOST</code></td><td><code>smtp.gmail.com</code></td><td>SMTP</td></tr>
    <tr><td><code>SMTP_PORT</code></td><td><code>587</code></td><td>SMTP</td></tr>
    <tr><td><code>SMTP_USER</code></td><td><code>user@gmail.com</code></td><td>SMTP</td></tr>
    <tr><td><code>SMTP_PASS</code></td><td><code>app-password</code></td><td>SMTP</td></tr>
    <tr><td><code>SMTP_FROM</code></td><td><code>noreply@app.com</code></td><td>SMTP</td></tr>
    <tr><td><code>S3_ENDPOINT</code></td><td><code>http://localhost:9000</code></td><td>MinIO</td></tr>
    <tr><td><code>S3_BUCKET</code></td><td><code>uploads</code></td><td>MinIO</td></tr>
    <tr><td><code>S3_ACCESS_KEY</code></td><td><code>minioadmin</code></td><td>MinIO</td></tr>
    <tr><td><code>S3_SECRET_KEY</code></td><td><code>minioadmin</code></td><td>MinIO</td></tr>
    <tr><td><code>RABBITMQ_URL</code></td><td><code>amqp://localhost</code></td><td>RabbitMQ</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Integracoes',
        content: `
<table>
  <thead><tr><th>Variavel</th><th>Feature</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>STRIPE_SECRET_KEY</code></td><td>Stripe</td><td>Chave secreta da API</td></tr>
    <tr><td><code>STRIPE_PUBLISHABLE_KEY</code></td><td>Stripe</td><td>Chave publica para frontend</td></tr>
    <tr><td><code>STRIPE_WEBHOOK_SECRET</code></td><td>Stripe</td><td>Secret do webhook</td></tr>
    <tr><td><code>STRIPE_PRICE_ID_STARTER</code></td><td>Stripe Billing</td><td>Price ID do plano Starter</td></tr>
    <tr><td><code>STRIPE_PRICE_ID_PRO</code></td><td>Stripe Billing</td><td>Price ID do plano Pro</td></tr>
    <tr><td><code>MERCADOPAGO_ACCESS_TOKEN</code></td><td>Mercado Pago</td><td>Token de acesso</td></tr>
    <tr><td><code>MERCADOPAGO_PUBLIC_KEY</code></td><td>Mercado Pago</td><td>Chave publica</td></tr>
    <tr><td><code>ABACATEPAY_API_KEY</code></td><td>AbacatePay</td><td>Chave de API</td></tr>
    <tr><td><code>WHATSAPP_TOKEN</code></td><td>WhatsApp</td><td>Token de acesso da API</td></tr>
    <tr><td><code>WHATSAPP_PHONE_NUMBER_ID</code></td><td>WhatsApp</td><td>ID do numero de telefone</td></tr>
    <tr><td><code>WHATSAPP_VERIFY_TOKEN</code></td><td>WhatsApp</td><td>Token de verificacao do webhook</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // ============================================================================
  // v3.1 — NOVAS PAGINAS
  // ============================================================================

  // --------------------------------------------------------------------------
  // GitHub OAuth
  // --------------------------------------------------------------------------
  {
    slug: 'auth-github-oauth',
    title: 'GitHub OAuth',
    description: 'Login com conta GitHub via OAuth 2.0.',
    sections: [
      {
        content: `
<p>O GitHub OAuth permite que usuarios facam login com suas contas GitHub. Muito popular para ferramentas de desenvolvimento e devtools.</p>
`
      },
      {
        heading: 'Configuracao',
        content: `
<p>Crie um OAuth App em <a href="https://github.com/settings/developers" target="_blank">github.com/settings/developers</a> e configure as variaveis:</p>
<pre><code>GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
GITHUB_CALLBACK_URL=http://localhost:3001/api/auth/github/callback</code></pre>
`
      },
      {
        heading: 'Rotas geradas',
        content: `
<table>
  <thead><tr><th>Rota</th><th>Descricao</th></tr></thead>
  <tbody>
    <tr><td><code>GET /api/auth/github</code></td><td>Redireciona para GitHub</td></tr>
    <tr><td><code>GET /api/auth/github/callback</code></td><td>Callback apos autenticacao</td></tr>
  </tbody>
</table>
<p>O PlazerCLI gera a strategy do Passport.js, controller/router e middleware de callback automaticamente, adaptado ao backend escolhido.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Outros OAuth
  // --------------------------------------------------------------------------
  {
    slug: 'auth-other-oauth',
    title: 'Outros OAuth Providers',
    description: 'Facebook, Microsoft, LinkedIn, Twitter, Spotify, Apple e Discord OAuth.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>11 OAuth providers</strong>. Alem de Google e GitHub, voce pode adicionar:</p>
`
      },
      {
        heading: 'Providers disponiveis',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Pacote</th><th>Console</th></tr></thead>
  <tbody>
    <tr><td><strong>Facebook</strong></td><td>passport-facebook</td><td>developers.facebook.com</td></tr>
    <tr><td><strong>Microsoft</strong></td><td>passport-azure-ad</td><td>portal.azure.com</td></tr>
    <tr><td><strong>LinkedIn</strong></td><td>passport-linkedin-oauth2</td><td>linkedin.com/developers</td></tr>
    <tr><td><strong>Twitter</strong></td><td>passport-twitter</td><td>developer.twitter.com</td></tr>
    <tr><td><strong>Spotify</strong></td><td>passport-spotify</td><td>developer.spotify.com</td></tr>
    <tr><td><strong>Apple</strong></td><td>apple-signin-auth</td><td>developer.apple.com</td></tr>
    <tr><td><strong>Discord</strong></td><td>passport-discord</td><td>discord.com/developers</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<p>Cada provider gera suas variaveis automaticamente. Exemplo para Facebook:</p>
<pre><code>FACEBOOK_APP_ID=your-app-id
FACEBOOK_APP_SECRET=your-app-secret
FACEBOOK_CALLBACK_URL=http://localhost:3001/api/auth/facebook/callback</code></pre>
<p>O padrao e o mesmo para todos: <code>PROVIDER_CLIENT_ID</code>, <code>PROVIDER_CLIENT_SECRET</code>, <code>PROVIDER_CALLBACK_URL</code>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Auth Services
  // --------------------------------------------------------------------------
  {
    slug: 'auth-services',
    title: 'Auth Services',
    description: 'Clerk, NextAuth, Auth0 e Supabase Auth — auth services completos.',
    sections: [
      {
        content: `
<p>Alem dos OAuth providers, o PlazerCLI suporta <strong>auth services</strong> que fornecem uma solucao completa de autenticacao com UI, gestao de usuarios e SSO.</p>
`
      },
      {
        heading: 'Clerk',
        content: `
<p>Auth completo com UI pronto, muito popular com Next.js. Inclui login, registro, perfil e gestao de sessoes.</p>
<pre><code>CLERK_PUBLISHABLE_KEY=pk_test_xxx
CLERK_SECRET_KEY=sk_test_xxx</code></pre>
`
      },
      {
        heading: 'Auth0',
        content: `
<p>Auth enterprise com SSO, MFA e admin console. Ideal para aplicacoes B2B.</p>
<pre><code>AUTH0_DOMAIN=your-tenant.auth0.com
AUTH0_CLIENT_ID=your-client-id
AUTH0_CLIENT_SECRET=your-client-secret
AUTH0_CALLBACK_URL=http://localhost:3001/api/auth/auth0/callback</code></pre>
`
      },
      {
        heading: 'Supabase Auth',
        content: `
<p>Auth integrado ao Supabase com social login, magic link e gestao de usuarios.</p>
<pre><code>SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key</code></pre>
`
      },
      {
        heading: 'NextAuth/Auth.js',
        content: `
<p>Auth nativo do Next.js com Prisma adapter. Suporta multiplos providers.</p>
<pre><code>NEXTAUTH_SECRET=your-secret
NEXTAUTH_URL=http://localhost:3000</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // tRPC
  // --------------------------------------------------------------------------
  {
    slug: 'trpc',
    title: 'tRPC',
    description: 'API typesafe end-to-end com tRPC.',
    sections: [
      {
        content: `
<p>O tRPC permite criar APIs totalmente tipadas de ponta a ponta, eliminando a necessidade de schema sharing manual. O PlazerCLI gera o router tRPC integrado com Next.js.</p>
`
      },
      {
        heading: 'O que e gerado',
        content: `
<ul>
  <li>tRPC router com procedures de exemplo</li>
  <li>Integracao com Next.js App Router</li>
  <li>Client tipado no frontend</li>
  <li>Middleware de autenticacao (se auth habilitado)</li>
</ul>
<pre><code>// apps/api/src/trpc/router.ts
import { router, publicProcedure, protectedProcedure } from './trpc';

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => \`Hello \${input.name}\`),

  getUser: protectedProcedure
    .query(({ ctx }) => ctx.user),
});

export type AppRouter = typeof appRouter;</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // GraphQL
  // --------------------------------------------------------------------------
  {
    slug: 'graphql',
    title: 'GraphQL',
    description: 'API GraphQL com Apollo Server.',
    sections: [
      {
        content: `
<p>O PlazerCLI gera uma API GraphQL completa usando Apollo Server, adaptada ao backend escolhido.</p>
`
      },
      {
        heading: 'Implementacao por backend',
        content: `
<table>
  <thead><tr><th>Backend</th><th>Abordagem</th><th>Pacotes</th></tr></thead>
  <tbody>
    <tr><td><strong>NestJS</strong></td><td>Code-first com @nestjs/graphql</td><td>@nestjs/graphql, @nestjs/apollo, @apollo/server</td></tr>
    <tr><td><strong>Express</strong></td><td>Schema-first com expressMiddleware</td><td>@apollo/server, graphql</td></tr>
    <tr><td><strong>Fastify</strong></td><td>Schema-first com plugin</td><td>@apollo/server, graphql</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Email
  // --------------------------------------------------------------------------
  {
    slug: 'email',
    title: 'Email',
    description: 'SMTP, Resend, SendGrid e Amazon SES — 4 opcoes de email.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>4 provedores de email</strong>. Voce pode selecionar multiplos e usar conforme a necessidade.</p>
`
      },
      {
        heading: 'Provedores',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Pacote</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>SMTP</strong></td><td>nodemailer</td><td>Qualquer servidor SMTP (Gmail, Outlook, etc.)</td></tr>
    <tr><td><strong>Resend</strong></td><td>resend</td><td>Email moderno com React Email</td></tr>
    <tr><td><strong>SendGrid</strong></td><td>@sendgrid/mail</td><td>Email transacional em escala</td></tr>
    <tr><td><strong>Amazon SES</strong></td><td>@aws-sdk/client-ses</td><td>Alto volume, baixo custo na AWS</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=user@gmail.com
SMTP_PASS=app-password

# Resend
RESEND_API_KEY=re_xxx

# SendGrid
SENDGRID_API_KEY=SG.xxx

# Amazon SES
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx
AWS_REGION=us-east-1</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Storage
  // --------------------------------------------------------------------------
  {
    slug: 'storage',
    title: 'Storage',
    description: 'MinIO, AWS S3, Cloudflare R2, Cloudinary e UploadThing.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 oferece <strong>5 opcoes de storage</strong> para upload e gestao de arquivos.</p>
`
      },
      {
        heading: 'Opcoes',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Tipo</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>MinIO</strong></td><td>S3-compatible (local)</td><td>Desenvolvimento local, auto-hospedado</td></tr>
    <tr><td><strong>AWS S3</strong></td><td>Object storage</td><td>Producao na AWS</td></tr>
    <tr><td><strong>Cloudflare R2</strong></td><td>S3-compatible</td><td>Sem taxas de egress</td></tr>
    <tr><td><strong>Cloudinary</strong></td><td>Media management</td><td>Imagens e videos com transformacoes</td></tr>
    <tr><td><strong>UploadThing</strong></td><td>Upload service</td><td>Upload simples para Next.js/React</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // AI Overview
  // --------------------------------------------------------------------------
  {
    slug: 'ai',
    title: 'AI & ML',
    description: 'Visao geral das 5 integracoes de IA: OpenAI, Anthropic, Gemini, Vercel AI SDK, LangChain.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>5 integracoes de AI/ML</strong> para adicionar inteligencia artificial ao seu SaaS.</p>
`
      },
      {
        heading: 'Integracoes disponiveis',
        content: `
<table>
  <thead><tr><th>Provider</th><th>Pacote</th><th>Funcionalidades</th></tr></thead>
  <tbody>
    <tr><td><strong>OpenAI</strong></td><td>openai</td><td>Chat completions, embeddings, assistants</td></tr>
    <tr><td><strong>Anthropic</strong></td><td>@anthropic-ai/sdk</td><td>Chat com Claude, completions</td></tr>
    <tr><td><strong>Google Gemini</strong></td><td>@google/generative-ai</td><td>Content generation, chat</td></tr>
    <tr><td><strong>Vercel AI SDK</strong></td><td>ai</td><td>SDK unificado, generateText, streamText</td></tr>
    <tr><td><strong>LangChain</strong></td><td>langchain</td><td>RAG, chains, agents, embeddings</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># OpenAI
OPENAI_API_KEY=sk-xxx

# Anthropic
ANTHROPIC_API_KEY=sk-ant-xxx

# Google Gemini
GOOGLE_AI_API_KEY=xxx</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // AI — OpenAI
  // --------------------------------------------------------------------------
  {
    slug: 'ai-openai',
    title: 'OpenAI',
    description: 'Integracao com a API da OpenAI para chat completions e embeddings.',
    sections: [
      {
        content: `
<p>A integracao OpenAI gera um service completo para interagir com a API da OpenAI, incluindo chat completions, embeddings e assistants.</p>
`
      },
      {
        heading: 'Service gerado',
        content: `
<pre><code>// NestJS — Injectable service
@Injectable()
export class OpenAIService {
  async chat(messages: ChatMessage[]): Promise&lt;string&gt; { ... }
  async completion(prompt: string): Promise&lt;string&gt; { ... }
  async embedding(text: string): Promise&lt;number[]&gt; { ... }
}

// Express/Fastify — Functional exports
export async function chat(messages) { ... }
export async function completion(prompt) { ... }
export async function embedding(text) { ... }</code></pre>
`
      },
      {
        heading: 'Configuracao',
        content: `
<pre><code>OPENAI_API_KEY=sk-xxx</code></pre>
<p>Obtenha sua chave em <a href="https://platform.openai.com/api-keys" target="_blank">platform.openai.com</a>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // AI — Anthropic
  // --------------------------------------------------------------------------
  {
    slug: 'ai-anthropic',
    title: 'Anthropic',
    description: 'Integracao com a API da Anthropic para chat com Claude.',
    sections: [
      {
        content: `
<p>A integracao Anthropic gera um service para interagir com o Claude, incluindo chat e completions.</p>
`
      },
      {
        heading: 'Service gerado',
        content: `
<pre><code>// NestJS
@Injectable()
export class AnthropicService {
  async chat(messages): Promise&lt;string&gt; { ... }
  async completion(prompt): Promise&lt;string&gt; { ... }
}

// Express/Fastify
export async function chat(messages) { ... }
export async function completion(prompt) { ... }</code></pre>
`
      },
      {
        heading: 'Configuracao',
        content: `
<pre><code>ANTHROPIC_API_KEY=sk-ant-xxx</code></pre>
<p>Obtenha sua chave em <a href="https://console.anthropic.com" target="_blank">console.anthropic.com</a>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Payments Overview
  // --------------------------------------------------------------------------
  {
    slug: 'payments',
    title: 'Pagamentos',
    description: 'Visao geral dos 8 gateways de pagamento suportados.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>8 gateways de pagamento</strong> — internacionais e brasileiros.</p>
`
      },
      {
        heading: 'Gateways disponiveis',
        content: `
<table>
  <thead><tr><th>Gateway</th><th>Mercado</th><th>Funcionalidades</th></tr></thead>
  <tbody>
    <tr><td><strong>Stripe</strong></td><td>Global</td><td>Checkout, PaymentIntent, subscriptions, webhooks</td></tr>
    <tr><td><strong>PayPal</strong></td><td>Global</td><td>Orders, captures, checkout</td></tr>
    <tr><td><strong>Paddle</strong></td><td>Global</td><td>Checkout, subscriptions, merchant of record</td></tr>
    <tr><td><strong>Lemon Squeezy</strong></td><td>Global</td><td>Digital products, subscriptions, checkout</td></tr>
    <tr><td><strong>Mercado Pago</strong></td><td>LATAM</td><td>Preferences, PIX, checkout</td></tr>
    <tr><td><strong>AbacatePay</strong></td><td>Brasil</td><td>Pagamentos, PIX</td></tr>
    <tr><td><strong>PagSeguro</strong></td><td>Brasil</td><td>Checkout, PIX, boleto</td></tr>
    <tr><td><strong>Asaas</strong></td><td>Brasil</td><td>Cobranças, PIX, boleto, cartao</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Outros Gateways
  // --------------------------------------------------------------------------
  {
    slug: 'payments-other',
    title: 'Outros Gateways',
    description: 'PayPal, Paddle, Lemon Squeezy, PagSeguro e Asaas.',
    sections: [
      {
        content: `
<p>Alem de Stripe, Mercado Pago e AbacatePay (que tem paginas dedicadas), o PlazerCLI v3.1 suporta mais 5 gateways.</p>
`
      },
      {
        heading: 'PayPal',
        content: `
<pre><code>PAYPAL_CLIENT_ID=your-client-id
PAYPAL_CLIENT_SECRET=your-client-secret
PAYPAL_MODE=sandbox</code></pre>
<p>Gera service com <code>createOrder</code>, <code>captureOrder</code> e <code>getOrder</code>.</p>
`
      },
      {
        heading: 'Paddle',
        content: `
<pre><code>PADDLE_API_KEY=your-api-key
PADDLE_WEBHOOK_SECRET=your-webhook-secret</code></pre>
<p>Gera service com <code>createCheckout</code>, <code>getSubscription</code> e <code>cancelSubscription</code>.</p>
`
      },
      {
        heading: 'Lemon Squeezy',
        content: `
<pre><code>LEMONSQUEEZY_API_KEY=your-api-key
LEMONSQUEEZY_STORE_ID=your-store-id</code></pre>
<p>Gera service com <code>createCheckout</code>, <code>getSubscription</code> e <code>listProducts</code>.</p>
`
      },
      {
        heading: 'PagSeguro',
        content: `
<pre><code>PAGSEGURO_TOKEN=your-token
PAGSEGURO_EMAIL=your-email</code></pre>
<p>Gera service com <code>createPayment</code>, <code>getPayment</code> e <code>createPixPayment</code>.</p>
`
      },
      {
        heading: 'Asaas',
        content: `
<pre><code>ASAAS_API_KEY=your-api-key
ASAAS_ENVIRONMENT=sandbox</code></pre>
<p>Gera service com <code>createCharge</code>, <code>getCharge</code>, <code>createCustomer</code> e <code>getPixQrCode</code>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Sentry
  // --------------------------------------------------------------------------
  {
    slug: 'sentry',
    title: 'Sentry',
    description: 'Error tracking e performance monitoring com Sentry.',
    sections: [
      {
        content: `
<p>O Sentry e integrado automaticamente no backend e frontend para capturar erros e monitorar performance.</p>
`
      },
      {
        heading: 'Configuracao',
        content: `
<pre><code>SENTRY_DSN=https://xxx@sentry.io/xxx</code></pre>
<p>Obtenha o DSN em <a href="https://sentry.io" target="_blank">sentry.io</a>.</p>
<p>O PlazerCLI configura automaticamente:</p>
<ul>
  <li>Error tracking no backend (NestJS/Express/Fastify)</li>
  <li>Performance monitoring com tracing</li>
  <li>Source maps para debug</li>
  <li>Integracao no frontend (se Next.js)</li>
</ul>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Analytics
  // --------------------------------------------------------------------------
  {
    slug: 'analytics',
    title: 'Analytics',
    description: 'Google Analytics, PostHog, Plausible, Mixpanel e Hotjar.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>5 ferramentas de analytics</strong> para entender o comportamento dos usuarios.</p>
`
      },
      {
        heading: 'Opcoes',
        content: `
<table>
  <thead><tr><th>Tool</th><th>Tipo</th><th>Onde roda</th></tr></thead>
  <tbody>
    <tr><td><strong>Google Analytics 4</strong></td><td>Analytics completo</td><td>Frontend</td></tr>
    <tr><td><strong>PostHog</strong></td><td>Product analytics open-source</td><td>Backend + Frontend</td></tr>
    <tr><td><strong>Plausible</strong></td><td>Analytics leve, privacy-first</td><td>Frontend</td></tr>
    <tr><td><strong>Mixpanel</strong></td><td>Event tracking</td><td>Backend</td></tr>
    <tr><td><strong>Hotjar</strong></td><td>Heatmaps e recordings</td><td>Frontend</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># Google Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# PostHog
POSTHOG_API_KEY=phc_xxx
POSTHOG_HOST=https://app.posthog.com

# Plausible
NEXT_PUBLIC_PLAUSIBLE_DOMAIN=seusite.com

# Mixpanel
MIXPANEL_TOKEN=xxx

# Hotjar
NEXT_PUBLIC_HOTJAR_ID=xxx</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Search
  // --------------------------------------------------------------------------
  {
    slug: 'search',
    title: 'Search',
    description: 'Meilisearch, Algolia, Elasticsearch e Typesense.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>4 engines de busca</strong> para adicionar full-text search ao seu projeto.</p>
`
      },
      {
        heading: 'Engines disponiveis',
        content: `
<table>
  <thead><tr><th>Engine</th><th>Tipo</th><th>Docker</th><th>Ideal para</th></tr></thead>
  <tbody>
    <tr><td><strong>Meilisearch</strong></td><td>Open-source</td><td>Sim</td><td>Busca rapida, facil setup</td></tr>
    <tr><td><strong>Algolia</strong></td><td>SaaS</td><td>Nao</td><td>Busca gerenciada, alta performance</td></tr>
    <tr><td><strong>Elasticsearch</strong></td><td>Open-source</td><td>Sim</td><td>Busca avancada, aggregations</td></tr>
    <tr><td><strong>Typesense</strong></td><td>Open-source</td><td>Sim</td><td>Alternativa leve ao Algolia</td></tr>
  </tbody>
</table>
`
      },
      {
        heading: 'Variaveis de ambiente',
        content: `
<pre><code># Meilisearch
MEILI_HOST=http://localhost:7700
MEILI_MASTER_KEY=your-master-key

# Algolia
ALGOLIA_APP_ID=xxx
ALGOLIA_API_KEY=xxx
ALGOLIA_SEARCH_KEY=xxx

# Elasticsearch
ELASTICSEARCH_NODE=http://localhost:9200

# Typesense
TYPESENSE_HOST=localhost
TYPESENSE_PORT=8108
TYPESENSE_API_KEY=xxx</code></pre>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Communication
  // --------------------------------------------------------------------------
  {
    slug: 'communication',
    title: 'Comunicacao',
    description: 'WhatsApp, Twilio SMS, Telegram, Slack, Discord, Firebase FCM, OneSignal.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>7 canais de comunicacao</strong> para enviar mensagens, notificacoes e alertas.</p>
`
      },
      {
        heading: 'Canais disponiveis',
        content: `
<table>
  <thead><tr><th>Canal</th><th>Tipo</th><th>Pacote</th></tr></thead>
  <tbody>
    <tr><td><strong>WhatsApp</strong></td><td>Mensagens</td><td>API Meta WhatsApp Business</td></tr>
    <tr><td><strong>Twilio SMS</strong></td><td>SMS</td><td>twilio</td></tr>
    <tr><td><strong>Telegram Bot</strong></td><td>Bot</td><td>telegraf</td></tr>
    <tr><td><strong>Slack Webhook</strong></td><td>Notificacoes</td><td>@slack/web-api</td></tr>
    <tr><td><strong>Discord Webhook</strong></td><td>Notificacoes</td><td>discord.js</td></tr>
    <tr><td><strong>Firebase FCM</strong></td><td>Push</td><td>firebase-admin</td></tr>
    <tr><td><strong>OneSignal</strong></td><td>Push</td><td>onesignal-node</td></tr>
  </tbody>
</table>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Testing
  // --------------------------------------------------------------------------
  {
    slug: 'testing',
    title: 'Testing',
    description: 'Vitest + Supertest para unit/integration e Playwright para E2E.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>2 frameworks de teste</strong> para garantir a qualidade do seu codigo.</p>
`
      },
      {
        heading: 'Vitest + Supertest',
        content: `
<p>Testes unitarios e de integracao HTTP com configuracao pronta.</p>
<pre><code>// apps/api/tests/health.spec.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';

describe('Health Check', () => {
  it('GET /api/health should return 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
  });
});</code></pre>
<p>Script: <code>pnpm test</code></p>
`
      },
      {
        heading: 'Playwright',
        content: `
<p>Testes end-to-end com Playwright. Gera config e teste de exemplo.</p>
<pre><code>// e2e/home.spec.ts
import { test, expect } from '@playwright/test';

test('homepage loads', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle(/./);
});</code></pre>
<p>Script: <code>pnpm test:e2e</code></p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Feature Flags
  // --------------------------------------------------------------------------
  {
    slug: 'feature-flags',
    title: 'Feature Flags',
    description: 'Flagsmith e LaunchDarkly para deploy seguro com feature toggles.',
    sections: [
      {
        content: `
<p>Feature flags permitem ativar/desativar funcionalidades em producao sem deploy. O PlazerCLI suporta 2 provedores.</p>
`
      },
      {
        heading: 'Flagsmith',
        content: `
<pre><code>FLAGSMITH_ENVIRONMENT_KEY=your-key</code></pre>
<p>Gera service com <code>isEnabled(feature)</code>, <code>getValue(feature)</code> e <code>getIdentityFlags(identity)</code>. Open-source e self-hostable.</p>
`
      },
      {
        heading: 'LaunchDarkly',
        content: `
<pre><code>LAUNCHDARKLY_SDK_KEY=your-sdk-key</code></pre>
<p>Gera service com <code>getFlag(key, user)</code> e <code>getAllFlags(user)</code>. Enterprise-grade.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // CMS
  // --------------------------------------------------------------------------
  {
    slug: 'cms',
    title: 'CMS',
    description: 'Strapi e Sanity para gestao de conteudo.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>2 headless CMS</strong> para gestao de conteudo.</p>
`
      },
      {
        heading: 'Strapi',
        content: `
<pre><code>STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=your-api-token</code></pre>
<p>Gera service com <code>find</code>, <code>findOne</code>, <code>create</code>, <code>update</code> e <code>delete</code> para interagir com a REST API do Strapi.</p>
`
      },
      {
        heading: 'Sanity',
        content: `
<pre><code>SANITY_PROJECT_ID=your-project-id
SANITY_DATASET=production
SANITY_API_TOKEN=your-token</code></pre>
<p>Gera service com queries GROQ, <code>create</code>, <code>update</code> e <code>delete</code> usando o <code>@sanity/client</code>.</p>
`
      },
    ],
  },

  // --------------------------------------------------------------------------
  // BaaS
  // --------------------------------------------------------------------------
  {
    slug: 'baas',
    title: 'BaaS',
    description: 'Supabase, Firebase, Neon DB e Upstash Redis.',
    sections: [
      {
        content: `
<p>O PlazerCLI v3.1 suporta <strong>4 Backend-as-a-Service</strong> para complementar ou substituir a infraestrutura local.</p>
`
      },
      {
        heading: 'Supabase',
        content: `
<p>Client completo com storage, database e auth. Gera client no backend e frontend.</p>
<pre><code>SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key</code></pre>
`
      },
      {
        heading: 'Firebase',
        content: `
<p>Firebase Admin SDK com Auth, Firestore, Storage e Messaging. Gera client no backend e frontend.</p>
<pre><code>FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-email
FIREBASE_PRIVATE_KEY="your-key"</code></pre>
`
      },
      {
        heading: 'Neon DB',
        content: `
<p>PostgreSQL serverless da Neon. Ideal para edge functions e serverless.</p>
<pre><code>NEON_DATABASE_URL=postgres://user:pass@ep-xxx.neon.tech/dbname</code></pre>
`
      },
      {
        heading: 'Upstash Redis',
        content: `
<p>Redis serverless via REST API. Ideal para edge e serverless.</p>
<pre><code>UPSTASH_REDIS_REST_URL=https://your-endpoint.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token</code></pre>
`
      },
    ],
  },
];
