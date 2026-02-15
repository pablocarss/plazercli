export interface Feature {
  icon: string;
  title: string;
  description: string;
  tag?: string;
}

export const features: Feature[] = [
  {
    icon: 'Server',
    title: '3 Backends',
    description: 'NestJS, Express ou Fastify. Escolha o framework ideal para sua API.',
  },
  {
    icon: 'Layout',
    title: '4 Frontends',
    description: 'Next.js, React (Vite), Vue 3 ou Angular. Seu frontend, sua escolha.',
  },
  {
    icon: 'Database',
    title: '3 Bancos de Dados',
    description: 'PostgreSQL, MySQL com Prisma ou MongoDB com Mongoose.',
  },
  {
    icon: 'Shield',
    title: 'Autenticação Completa',
    description: 'JWT, Magic Link e Google OAuth prontos para uso.',
  },
  {
    icon: 'CreditCard',
    title: 'Stripe Billing',
    description: 'Planos Free, Pro e Enterprise com checkout, webhooks e portal.',
    tag: 'v2.0',
  },
  {
    icon: 'ShieldCheck',
    title: 'RBAC',
    description: 'Controle de acesso por roles (Admin, User, Owner) com CASL.',
    tag: 'v2.0',
  },
  {
    icon: 'Building2',
    title: 'Organizations',
    description: 'Workspaces com convites, membros e isolamento de dados.',
    tag: 'v2.0',
  },
  {
    icon: 'CheckCircle2',
    title: 'Zod Validation',
    description: 'Validação de input/output type-safe com schemas Zod.',
    tag: 'v2.0',
  },
  {
    icon: 'FileText',
    title: 'Swagger/OpenAPI',
    description: 'Documentação automática da API em /api/docs.',
    tag: 'v2.0',
  },
  {
    icon: 'BarChart3',
    title: 'Pino Logging',
    description: 'Logging estruturado com request ID e pretty-print em dev.',
    tag: 'v2.0',
  },
  {
    icon: 'ShieldAlert',
    title: 'Rate Limiting',
    description: 'Proteção contra abuso com limites globais e por rota.',
    tag: 'v2.0',
  },
  {
    icon: 'Zap',
    title: 'WebSockets',
    description: 'Comunicação em tempo real com Socket.IO e rooms.',
  },
  {
    icon: 'Palette',
    title: 'Tailwind CSS',
    description: 'Páginas SaaS prontas: landing, login, dashboard e settings.',
  },
  {
    icon: 'Rocket',
    title: 'CI/CD',
    description: 'GitHub Actions para lint, build e deploy com Docker multi-stage.',
  },
  {
    icon: 'Globe',
    title: 'i18n',
    description: 'Internacionalização pt-BR e en com setup por framework.',
  },
  {
    icon: 'ListTodo',
    title: 'Filas e Jobs',
    description: 'BullMQ ou RabbitMQ para processamento assíncrono.',
  },
  {
    icon: 'Mail',
    title: 'SMTP Email',
    description: 'Nodemailer com templates HTML prontos para envio.',
  },
  {
    icon: 'HardDrive',
    title: 'MinIO Storage',
    description: 'Upload de arquivos com storage S3-compatible.',
  },
  {
    icon: 'CircleDot',
    title: 'Redis',
    description: 'Cache, sessões e pub/sub com ioredis.',
  },
  {
    icon: 'Network',
    title: 'Multi-tenant',
    description: 'Isolamento por tenant com middleware e schema dedicado.',
    tag: 'v2.0',
  },
  {
    icon: 'RefreshCw',
    title: 'PM2 Deploy',
    description: 'Zero-downtime com cluster mode e auto-reload.',
  },
  {
    icon: 'Plug',
    title: '5 Integrações',
    description: 'ViaCEP, WhatsApp, Stripe, Mercado Pago e AbacatePay.',
  },
  {
    icon: 'Bot',
    title: 'Liz AI Agent',
    description: 'IA integrada que conhece toda a arquitetura do seu projeto.',
    tag: 'v2.0',
  },
  {
    icon: 'Container',
    title: 'Docker Compose',
    description: 'Orquestração completa de todos os serviços com um comando.',
  },
];
