import { input, select, confirm, checkbox } from '@inquirer/prompts';
import type { ProjectConfig } from '../types/config.js';
import type { CliFlags } from './args.js';
import path from 'path';

export async function runPrompts(flags: CliFlags): Promise<ProjectConfig> {
  // 1. Nome do projeto
  const projectName = flags.name ?? await input({
    message: '📦 Qual o nome do projeto?',
    validate: (value) => {
      if (!value.trim()) return 'O nome do projeto é obrigatório';
      if (!/^[a-z0-9-]+$/.test(value)) return 'Use apenas letras minúsculas, números e hífens';
      return true;
    },
  });

  // 2. Descrição
  const projectDescription = await input({
    message: '📝 Descreva brevemente o projeto:',
    default: `Projeto ${projectName}`,
  });

  // 3. Runtime / Package Manager
  const runtime = await select({
    message: '⚡ Qual runtime/gerenciador de pacotes usar?',
    choices: [
      { name: 'pnpm (Recomendado)', value: 'pnpm' as const },
      { name: 'bun', value: 'bun' as const },
      { name: 'npm', value: 'npm' as const },
    ],
  });

  // 4. Banco de dados
  const database = await select({
    message: '🗄️  Qual banco de dados usar?',
    choices: [
      { name: 'PostgreSQL', value: 'postgresql' as const },
      { name: 'MySQL', value: 'mysql' as const },
      { name: 'MongoDB', value: 'mongodb' as const },
      { name: 'Nenhum', value: 'none' as const },
    ],
  });

  // 5. Multi-tenant
  const multiTenant = await confirm({
    message: '🏢 Usar multi-tenant?',
    default: false,
  });

  // 6. SMTP
  let smtp = await confirm({
    message: '📧 Configurar servidor SMTP (envio de emails)?',
    default: false,
  });

  // 7. Autenticação
  const authChoices = await checkbox({
    message: '🔐 Quais métodos de autenticação usar?',
    choices: [
      { name: 'JWT (JSON Web Token)', value: 'jwt' },
      { name: 'Magic Link (login por email)', value: 'magicLink' },
      { name: 'Google OAuth', value: 'googleOAuth' },
    ],
  });

  const auth = {
    jwt: authChoices.includes('jwt'),
    magicLink: authChoices.includes('magicLink'),
    googleOAuth: authChoices.includes('googleOAuth'),
  };

  // Auto-habilitar SMTP se Magic Link selecionado
  if (auth.magicLink && !smtp) {
    smtp = true;
    console.log('  ℹ SMTP habilitado automaticamente (necessário para Magic Link)');
  }

  // 8. Redis
  let redis = await confirm({
    message: '🔴 Usar Redis (cache/sessões)?',
    default: false,
  });

  // 9. Filas e Jobs
  const queue = await select({
    message: '📬 Usar filas e jobs?',
    choices: [
      { name: 'BullMQ (requer Redis)', value: 'bullmq' as const },
      { name: 'RabbitMQ', value: 'rabbitmq' as const },
      { name: 'Nenhum', value: 'none' as const },
    ],
  });

  // Auto-habilitar Redis se BullMQ
  if (queue === 'bullmq' && !redis) {
    redis = true;
    console.log('  ℹ Redis habilitado automaticamente (necessário para BullMQ)');
  }

  // 10. Frontend
  const frontend = await select({
    message: '🎨 Qual framework de frontend?',
    choices: [
      { name: 'Next.js', value: 'nextjs' as const },
      { name: 'React (Vite)', value: 'react-vite' as const },
      { name: 'Vue', value: 'vue' as const },
      { name: 'Angular', value: 'angular' as const },
    ],
  });

  // 11. Backend
  const backend = await select({
    message: '🔧 Qual framework de backend?',
    choices: [
      { name: 'Express', value: 'express' as const },
      { name: 'Fastify', value: 'fastify' as const },
      { name: 'NestJS', value: 'nestjs' as const },
    ],
  });

  // 12. Integrações
  const integrationChoices = await checkbox({
    message: '🔌 Quais integrações usar?',
    choices: [
      { name: 'ViaCEP (consulta CEP)', value: 'viacep' },
      { name: 'WhatsApp', value: 'whatsapp' },
      { name: 'Stripe (pagamentos)', value: 'stripe' },
      { name: 'Mercado Pago (pagamentos)', value: 'mercadoPago' },
      { name: 'AbacatePay (pagamentos)', value: 'abacatePay' },
    ],
  });

  const integrations = {
    viacep: integrationChoices.includes('viacep'),
    whatsapp: integrationChoices.includes('whatsapp'),
    stripe: integrationChoices.includes('stripe'),
    mercadoPago: integrationChoices.includes('mercadoPago'),
    abacatePay: integrationChoices.includes('abacatePay'),
  };

  // 13. MinIO
  const minio = await confirm({
    message: '📦 Usar MinIO para storage (S3-compatible)?',
    default: false,
  });

  // 14. PM2
  const pm2 = await confirm({
    message: '🔄 Usar PM2 para atualizações sem downtime?',
    default: false,
  });

  // Computed fields
  const projectDir = path.resolve(process.cwd(), projectName);
  const usePrisma = database === 'postgresql' || database === 'mysql';
  const useMongoose = database === 'mongodb';
  const hasAnyAuth = auth.jwt || auth.magicLink || auth.googleOAuth;
  const hasAnyIntegration = Object.values(integrations).some(Boolean);
  const hasAnyQueue = queue !== 'none';

  return {
    projectName,
    projectDescription,
    runtime,
    database,
    multiTenant,
    smtp,
    redis,
    minio,
    pm2,
    auth,
    queue,
    frontend,
    backend,
    integrations,
    projectDir,
    usePrisma,
    useMongoose,
    hasAnyAuth,
    hasAnyIntegration,
    hasAnyQueue,
  };
}
