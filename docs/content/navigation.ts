export interface NavItem {
  title: string;
  slug: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const navigation: NavSection[] = [
  {
    title: 'Começando',
    items: [
      { title: 'Introdução', slug: '' },
      { title: 'Instalação', slug: 'installation' },
      { title: 'Quick Start', slug: 'quick-start' },
      { title: 'CLI Flags', slug: 'cli' },
      { title: 'Presets', slug: 'presets' },
      { title: 'Arquitetura', slug: 'architecture' },
    ],
  },
  {
    title: 'Stack',
    items: [
      { title: 'Frontend', slug: 'frontend' },
      { title: 'Backend', slug: 'backend' },
      { title: 'Banco de Dados', slug: 'database' },
    ],
  },
  {
    title: 'Autenticação',
    items: [
      { title: 'Visão Geral', slug: 'auth' },
      { title: 'JWT', slug: 'auth-jwt' },
      { title: 'Magic Link', slug: 'auth-magic-link' },
      { title: 'Google OAuth', slug: 'auth-google-oauth' },
      { title: 'GitHub OAuth', slug: 'auth-github-oauth' },
      { title: 'Outros OAuth', slug: 'auth-other-oauth' },
      { title: 'Auth Services', slug: 'auth-services' },
    ],
  },
  {
    title: 'SaaS Features',
    items: [
      { title: 'RBAC', slug: 'rbac' },
      { title: 'Organizations', slug: 'organizations' },
      { title: 'Stripe Billing', slug: 'stripe-billing' },
    ],
  },
  {
    title: 'API Quality',
    items: [
      { title: 'Zod Validation', slug: 'zod' },
      { title: 'Rate Limiting', slug: 'rate-limiting' },
      { title: 'Pino Logging', slug: 'logging' },
      { title: 'Swagger/OpenAPI', slug: 'swagger' },
      { title: 'tRPC', slug: 'trpc' },
      { title: 'GraphQL', slug: 'graphql' },
    ],
  },
  {
    title: 'Infraestrutura',
    items: [
      { title: 'Redis', slug: 'redis' },
      { title: 'Email', slug: 'email' },
      { title: 'Storage', slug: 'storage' },
      { title: 'WebSockets', slug: 'websockets' },
      { title: 'Filas e Jobs', slug: 'queues' },
      { title: 'Multi-tenant', slug: 'multi-tenant' },
      { title: 'PM2', slug: 'pm2' },
    ],
  },
  {
    title: 'AI & ML',
    items: [
      { title: 'Visão Geral', slug: 'ai' },
      { title: 'OpenAI', slug: 'ai-openai' },
      { title: 'Anthropic', slug: 'ai-anthropic' },
    ],
  },
  {
    title: 'Pagamentos',
    items: [
      { title: 'Visão Geral', slug: 'payments' },
      { title: 'Stripe', slug: 'integration-stripe' },
      { title: 'Mercado Pago', slug: 'integration-mercadopago' },
      { title: 'Outros Gateways', slug: 'payments-other' },
    ],
  },
  {
    title: 'Analytics & Monitoring',
    items: [
      { title: 'Sentry', slug: 'sentry' },
      { title: 'Analytics', slug: 'analytics' },
    ],
  },
  {
    title: 'Search',
    items: [
      { title: 'Visão Geral', slug: 'search' },
    ],
  },
  {
    title: 'Comunicação',
    items: [
      { title: 'Visão Geral', slug: 'communication' },
      { title: 'WhatsApp', slug: 'integration-whatsapp' },
    ],
  },
  {
    title: 'Extras',
    items: [
      { title: 'Tailwind CSS', slug: 'tailwind' },
      { title: 'CI/CD', slug: 'cicd' },
      { title: 'i18n', slug: 'i18n' },
      { title: 'Testing', slug: 'testing' },
      { title: 'Feature Flags', slug: 'feature-flags' },
      { title: 'CMS', slug: 'cms' },
      { title: 'BaaS', slug: 'baas' },
    ],
  },
  {
    title: 'Todas as Integrações',
    items: [
      { title: 'Catálogo (106+)', slug: 'integrations' },
      { title: 'ViaCEP', slug: 'integration-viacep' },
      { title: 'AbacatePay', slug: 'integration-abacatepay' },
    ],
  },
  {
    title: 'IA & Avançado',
    items: [
      { title: 'Liz AI Agent', slug: 'liz' },
      { title: 'Docker', slug: 'docker' },
      { title: 'Variáveis de Ambiente', slug: 'env-vars' },
    ],
  },
];

export function getAllSlugs(): string[] {
  return navigation.flatMap(section => section.items.map(item => item.slug));
}

export function getNavItemBySlug(slug: string): { section: NavSection; item: NavItem; index: number } | null {
  const allItems = navigation.flatMap(section => section.items.map(item => ({ section, item })));
  const idx = allItems.findIndex(entry => entry.item.slug === slug);
  if (idx === -1) return null;
  return { ...allItems[idx], index: idx };
}

export function getPrevNext(slug: string): { prev: NavItem | null; next: NavItem | null } {
  const allItems = navigation.flatMap(section => section.items);
  const idx = allItems.findIndex(item => item.slug === slug);
  return {
    prev: idx > 0 ? allItems[idx - 1] : null,
    next: idx < allItems.length - 1 ? allItems[idx + 1] : null,
  };
}
