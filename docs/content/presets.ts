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
    features: ['JWT', 'Magic Link', 'Google OAuth', 'RBAC', 'Organizations', 'Stripe Billing', 'Zod', 'Rate Limiting', 'Pino', 'Swagger', 'Tailwind CSS'],
    useCase: 'Ideal para lançar um SaaS rapidamente com todas as features essenciais.',
  },
  {
    name: 'saas-multi-tenant',
    title: 'SaaS Multi-Tenant',
    description: 'B2B SaaS com isolamento por tenant e storage.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Multi-tenant', 'RBAC', 'Organizations', 'Stripe Billing', 'MinIO', 'Tailwind CSS'],
    useCase: 'Para plataformas B2B onde cada cliente tem seu espaço isolado.',
  },
  {
    name: 'ecommerce',
    title: 'E-Commerce',
    description: 'Plataforma de vendas com múltiplos gateways de pagamento.',
    stack: 'NestJS + Next.js + PostgreSQL',
    features: ['Stripe', 'Mercado Pago', 'MinIO', 'RBAC', 'ViaCEP', 'WhatsApp', 'Tailwind CSS'],
    useCase: 'Para lojas online com pagamento via cartão e PIX.',
  },
  {
    name: 'api-platform',
    title: 'API Platform',
    description: 'API robusta com documentação e monitoramento.',
    stack: 'Fastify + Next.js + PostgreSQL',
    features: ['Zod', 'Rate Limiting', 'Swagger', 'Pino', 'Redis', 'BullMQ'],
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
];
