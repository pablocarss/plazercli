export interface ProjectConfig {
  projectName: string;
  projectDescription: string;
  runtime: 'bun' | 'pnpm' | 'npm';
  database: 'postgresql' | 'mysql' | 'mongodb' | 'none';
  multiTenant: boolean;
  smtp: boolean;
  redis: boolean;
  minio: boolean;
  pm2: boolean;
  auth: {
    jwt: boolean;
    magicLink: boolean;
    googleOAuth: boolean;
  };
  queue: 'bullmq' | 'rabbitmq' | 'none';
  frontend: 'nextjs' | 'react-vite' | 'vue' | 'angular';
  backend: 'express' | 'fastify' | 'nestjs';
  integrations: {
    viacep: boolean;
    whatsapp: boolean;
    stripe: boolean;
    mercadoPago: boolean;
    abacatePay: boolean;
  };
  // v1.1 - New SaaS features
  rbac: boolean;
  organizations: boolean;
  stripeBilling: boolean;
  // v1.2 - Code quality & API
  zod: boolean;
  rateLimiting: boolean;
  logging: boolean;
  swagger: boolean;
  // v1.3 - Frontend & DevOps
  tailwind: boolean;
  cicd: boolean;
  // v1.4 - Advanced
  websockets: boolean;
  i18n: boolean;
  // Computed
  projectDir: string;
  usePrisma: boolean;
  useMongoose: boolean;
  hasAnyAuth: boolean;
  hasAnyIntegration: boolean;
  hasAnyQueue: boolean;
}

export interface EnvEntry {
  key: string;
  value: string;
  comment?: string;
  category: string;
}
