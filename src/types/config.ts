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
