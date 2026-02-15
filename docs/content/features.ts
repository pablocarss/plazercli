export interface Feature {
  icon: string;
  title: string;
  description: string;
  tag?: string;
}

export const features: Feature[] = [
  { icon: 'Server', title: '3 Backends', description: 'NestJS, Express ou Fastify. Escolha o framework ideal para sua API.' },
  { icon: 'Layout', title: '4 Frontends', description: 'Next.js, React (Vite), Vue 3 ou Angular. Seu frontend, sua escolha.' },
  { icon: 'Database', title: '3 Bancos de Dados', description: 'PostgreSQL, MySQL com Prisma ou MongoDB com Mongoose.' },
  { icon: 'Shield', title: '11 OAuth Providers', description: 'Google, GitHub, Apple, Discord, Facebook, Microsoft, LinkedIn, Twitter, Spotify + Auth0, Supabase Auth.', tag: 'v3.1' },
  { icon: 'KeyRound', title: '5 Auth Services', description: 'JWT, Magic Link, Clerk, NextAuth, 2FA/TOTP. Todos adaptados ao backend.', tag: 'v3.1' },
  { icon: 'CreditCard', title: '8 Gateways de Pagamento', description: 'Stripe, PayPal, Mercado Pago, AbacatePay, Paddle, Lemon Squeezy, PagSeguro, Asaas.', tag: 'v3.1' },
  { icon: 'ShieldCheck', title: 'RBAC', description: 'Controle de acesso por roles (Admin, User, Owner) com CASL.' },
  { icon: 'Building2', title: 'Organizations', description: 'Workspaces com convites, membros e isolamento de dados.' },
  { icon: 'Brain', title: '5 AI/ML', description: 'OpenAI, Anthropic, Google Gemini, Vercel AI SDK, LangChain.', tag: 'v3.1' },
  { icon: 'BarChart3', title: '5 Analytics', description: 'Sentry, Google Analytics, PostHog, Plausible, Mixpanel + Hotjar.', tag: 'v3.1' },
  { icon: 'Search', title: '4 Search Engines', description: 'Meilisearch, Algolia, Elasticsearch, Typesense.', tag: 'v3.1' },
  { icon: 'MessageSquare', title: '7 Comunicação', description: 'WhatsApp, Twilio SMS, Telegram, Slack, Discord, Firebase FCM, OneSignal.', tag: 'v3.1' },
  { icon: 'Mail', title: '4 Email Providers', description: 'SMTP, Resend, SendGrid, Amazon SES.', tag: 'v3.1' },
  { icon: 'HardDrive', title: '5 Storage', description: 'MinIO, AWS S3, Cloudflare R2, Cloudinary, UploadThing.', tag: 'v3.1' },
  { icon: 'Cloud', title: '4 BaaS', description: 'Supabase, Firebase, Neon DB, Upstash Redis.', tag: 'v3.1' },
  { icon: 'CheckCircle2', title: 'API Quality', description: 'Zod, Rate Limiting, Pino, Swagger, tRPC, GraphQL, Health Checks.' },
  { icon: 'Flag', title: 'Feature Flags', description: 'Flagsmith e LaunchDarkly para deploy seguro.', tag: 'v3.1' },
  { icon: 'FileText', title: 'CMS', description: 'Strapi e Sanity para gestão de conteúdo.', tag: 'v3.1' },
  { icon: 'TestTube', title: 'Testing', description: 'Vitest + Supertest para unit/integration, Playwright para E2E.', tag: 'v3.1' },
  { icon: 'Zap', title: 'WebSockets', description: 'Comunicação em tempo real com Socket.IO e rooms.' },
  { icon: 'Palette', title: 'Tailwind CSS', description: 'Páginas SaaS prontas: landing, login, dashboard e settings.' },
  { icon: 'Rocket', title: 'CI/CD', description: 'GitHub Actions para lint, build e deploy com Docker multi-stage.' },
  { icon: 'Globe', title: 'i18n', description: 'Internacionalização pt-BR e en com setup por framework.' },
  { icon: 'ListTodo', title: 'Filas e Jobs', description: 'BullMQ, RabbitMQ, Inngest, node-cron para processamento.' },
  { icon: 'CircleDot', title: 'Redis', description: 'Cache, sessões e pub/sub com ioredis.' },
  { icon: 'Network', title: 'Multi-tenant', description: 'Isolamento por tenant com middleware e schema dedicado.' },
  { icon: 'RefreshCw', title: 'PM2 Deploy', description: 'Zero-downtime com cluster mode e auto-reload.' },
  { icon: 'ShieldAlert', title: 'Security', description: 'reCAPTCHA, 2FA/TOTP, Compression, rate limiting.', tag: 'v3.1' },
  { icon: 'Bot', title: 'Liz AI Agent', description: 'IA integrada que conhece toda a arquitetura do seu projeto.' },
  { icon: 'Container', title: 'Docker Compose', description: 'Orquestração completa de todos os serviços com um comando.' },
];
