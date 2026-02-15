export interface Preset {
  name: string;
  title: string;
  description: string;
  stack: string;
  features: string[];
  useCase: string;
}

export const presets: Preset[] = [
  {
    name: 'saas-starter',
    title: 'SaaS Starter',
    description: 'Stack completa para SaaS com auth, billing, RBAC e dashboard.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['JWT', 'Magic Link', 'Google OAuth', 'RBAC', 'Organizations', 'Stripe Billing', 'Zod', 'Rate Limiting', 'Pino', 'Swagger', 'Tailwind CSS', 'Sentry', 'Health Checks'],
    useCase: 'Ideal para lançar um SaaS rapidamente com todas as features essenciais.',
  },
  {
    name: 'saas-multi-tenant',
    title: 'SaaS Multi-Tenant',
    description: 'B2B SaaS com isolamento por tenant e storage.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Multi-tenant', 'RBAC', 'Organizations', 'Stripe Billing', 'MinIO', 'Tailwind CSS', 'Redis'],
    useCase: 'Para plataformas B2B onde cada cliente tem seu espaço isolado.',
  },
  {
    name: 'ecommerce',
    title: 'E-Commerce',
    description: 'Plataforma de vendas com múltiplos gateways de pagamento.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Stripe', 'Mercado Pago', 'MinIO', 'RBAC', 'ViaCEP', 'WhatsApp', 'Tailwind CSS', 'Redis'],
    useCase: 'Para lojas online com pagamento via cartão e PIX.',
  },
  {
    name: 'api-platform',
    title: 'API Platform',
    description: 'API robusta com documentação e monitoramento.',
    stack: 'Fastify + Next.js + PostgreSQL',
    features: ['Zod', 'Rate Limiting', 'Swagger', 'Pino', 'Redis', 'BullMQ', 'Sentry', 'Health Checks'],
    useCase: 'Para APIs públicas ou internas que precisam de documentação e performance.',
  },
  {
    name: 'realtime-app',
    title: 'Realtime App',
    description: 'Aplicação com comunicação em tempo real.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['WebSockets', 'Redis', 'BullMQ', 'Zod', 'Rate Limiting', 'Pino', 'Swagger'],
    useCase: 'Para chats, dashboards ao vivo e notificações em tempo real.',
  },
  {
    name: 'minimal',
    title: 'Minimal',
    description: 'O mínimo para começar rápido.',
    stack: 'Express + Next.js + PostgreSQL',
    features: ['Tailwind CSS'],
    useCase: 'Para protótipos rápidos ou projetos que vão crescer organicamente.',
  },
  {
    name: 'ai-saas',
    title: 'AI SaaS',
    description: 'SaaS com inteligência artificial integrada.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['OpenAI', 'Anthropic', 'Vercel AI SDK', 'LangChain', 'Clerk', 'PostHog', 'Stripe Billing'],
    useCase: 'Para plataformas de IA com billing, auth e analytics.',
  },
  {
    name: 'devtool',
    title: 'Dev Tool',
    description: 'Ferramenta para desenvolvedores com GitHub Auth e tRPC.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['GitHub OAuth', 'tRPC', 'Sentry', 'Vitest', 'Playwright', 'Flagsmith', 'Slack Webhook'],
    useCase: 'Para ferramentas de desenvolvedor com auth via GitHub e API typesafe.',
  },
  {
    name: 'brazil-saas',
    title: 'Brazil SaaS',
    description: 'SaaS brasileiro com gateways locais e integrações BR.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Mercado Pago', 'PagSeguro', 'Asaas', 'ViaCEP', 'WhatsApp', 'PIX', 'Tailwind CSS'],
    useCase: 'Para SaaS focado no mercado brasileiro com PIX e integrações locais.',
  },
  {
    name: 'marketplace',
    title: 'Marketplace',
    description: 'Marketplace com busca, storage e múltiplos pagamentos.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Algolia', 'Cloudinary', 'Stripe', 'Mercado Pago', 'RBAC', 'Organizations', 'Redis'],
    useCase: 'Para marketplaces com busca avançada e upload de mídia.',
  },
  {
    name: 'mobile-backend',
    title: 'Mobile Backend',
    description: 'Backend para apps mobile com push e SMS.',
    stack: 'Fastify + Next.js + PostgreSQL',
    features: ['Firebase FCM', 'OneSignal', 'Twilio SMS', 'Apple Sign-In', '2FA', 'Compression', 'Redis'],
    useCase: 'Backend otimizado para apps iOS/Android com notificações push.',
  },
  {
    name: 'content-platform',
    title: 'Content Platform',
    description: 'Plataforma de conteúdo com CMS e analytics.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Sanity', 'Meilisearch', 'PostHog', 'Cloudinary', 'Google Analytics', 'i18n', 'Tailwind CSS'],
    useCase: 'Para blogs, portais de notícias e plataformas de conteúdo.',
  },
];
