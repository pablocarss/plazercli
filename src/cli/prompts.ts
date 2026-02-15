import { input, select, confirm, checkbox } from '@inquirer/prompts';
import validateNpmPackageName from 'validate-npm-package-name';
import type { ProjectConfig } from '../types/config.js';
import type { CliFlags } from './args.js';
import { presets, getPreset } from './presets.js';
import { pathExists } from '../helpers/filesystem.js';
import { logger } from '../helpers/logger.js';
import path from 'path';
import fs from 'fs-extra';

function getDefaults(): Omit<ProjectConfig, 'projectDir' | 'usePrisma' | 'useMongoose' | 'hasAnyAuth' | 'hasAnyIntegration' | 'hasAnyQueue'> {
  return {
    projectName: 'my-saas',
    projectDescription: 'Meu projeto SaaS',
    runtime: 'pnpm',
    database: 'postgresql',
    multiTenant: false,
    smtp: true,
    redis: true,
    minio: false,
    pm2: true,
    auth: { jwt: true, magicLink: false, googleOAuth: false },
    queue: 'bullmq',
    frontend: 'nextjs',
    backend: 'nestjs',
    integrations: { viacep: false, whatsapp: false, stripe: false, mercadoPago: false, abacatePay: false },
    rbac: true,
    organizations: false,
    stripeBilling: false,
    zod: true,
    rateLimiting: true,
    logging: true,
    swagger: true,
    tailwind: true,
    cicd: true,
    websockets: false,
    i18n: false,
  };
}

export async function runPrompts(flags: CliFlags): Promise<ProjectConfig> {
  // Load config from file if --config flag
  if (flags.config) {
    try {
      const configFile = await fs.readFile(flags.config, 'utf-8');
      const savedConfig = JSON.parse(configFile) as ProjectConfig;
      savedConfig.projectDir = path.resolve(process.cwd(), savedConfig.projectName);
      logger.success(`Configuracao carregada de ${flags.config}`);
      return savedConfig;
    } catch {
      logger.error(`Erro ao ler arquivo de configuracao: ${flags.config}`);
      process.exit(1);
    }
  }

  // 1. Preset ou modo custom
  let presetConfig: ReturnType<typeof getPreset> | undefined;

  if (flags.preset) {
    presetConfig = getPreset(flags.preset);
    if (!presetConfig) {
      logger.error(`Preset "${flags.preset}" nao encontrado. Disponiveis: ${Object.keys(presets).join(', ')}`);
      process.exit(1);
    }
    logger.success(`Usando preset: ${presetConfig.name}`);
  } else if (!flags.yes) {
    const mode = await select({
      message: '🚀 Como voce quer criar o projeto?',
      choices: [
        { name: 'Custom (escolher tudo)', value: 'custom' },
        ...Object.entries(presets).map(([key, p]) => ({
          name: `${p.name} — ${p.description}`,
          value: key,
        })),
      ],
    });

    if (mode !== 'custom') {
      presetConfig = getPreset(mode);
    }
  }

  const useYes = flags.yes === true;
  const defaults = getDefaults();

  // 2. Nome do projeto
  let projectName: string;
  if (flags.name) {
    projectName = flags.name;
  } else if (useYes) {
    projectName = defaults.projectName;
  } else {
    projectName = await input({
      message: '📦 Qual o nome do projeto?',
      validate: (value) => {
        if (!value.trim()) return 'O nome do projeto e obrigatorio';
        const validation = validateNpmPackageName(value);
        if (!validation.validForNewPackages) {
          return validation.errors?.[0] || validation.warnings?.[0] || 'Nome invalido para pacote npm';
        }
        return true;
      },
    });
  }

  // Check if directory already exists
  const projectDir = path.resolve(process.cwd(), projectName);
  if (await pathExists(projectDir)) {
    if (useYes) {
      logger.error(`Diretorio "${projectName}" ja existe. Escolha outro nome.`);
      process.exit(1);
    }
    const overwrite = await confirm({
      message: `⚠️  Diretorio "${projectName}" ja existe. Deseja sobrescrever?`,
      default: false,
    });
    if (!overwrite) {
      logger.warn('Criacao cancelada.');
      process.exit(0);
    }
    await fs.remove(projectDir);
  }

  // If using preset, use preset values
  if (presetConfig) {
    const pc = presetConfig.config;

    const projectDescription = useYes
      ? defaults.projectDescription
      : await input({
          message: '📝 Descreva brevemente o projeto:',
          default: `Projeto ${projectName}`,
        });

    return computeConfig({
      ...pc,
      projectName,
      projectDescription,
      projectDir,
    });
  }

  // 3. Descricao
  const projectDescription = useYes
    ? defaults.projectDescription
    : await input({
        message: '📝 Descreva brevemente o projeto:',
        default: `Projeto ${projectName}`,
      });

  // 4. Runtime / Package Manager
  const runtime = useYes
    ? defaults.runtime
    : await select({
        message: '⚡ Qual runtime/gerenciador de pacotes usar?',
        choices: [
          { name: 'pnpm (Recomendado)', value: 'pnpm' as const },
          { name: 'bun', value: 'bun' as const },
          { name: 'npm', value: 'npm' as const },
        ],
      });

  // 5. Banco de dados
  const database = useYes
    ? defaults.database
    : await select({
        message: '🗄️  Qual banco de dados usar?',
        choices: [
          { name: 'PostgreSQL (Recomendado para SaaS)', value: 'postgresql' as const },
          { name: 'MySQL', value: 'mysql' as const },
          { name: 'MongoDB', value: 'mongodb' as const },
          { name: 'Nenhum', value: 'none' as const },
        ],
      });

  // 6. Frontend
  const frontend = useYes
    ? defaults.frontend
    : await select({
        message: '🎨 Qual framework de frontend?',
        choices: [
          { name: 'Next.js (Recomendado)', value: 'nextjs' as const },
          { name: 'React (Vite)', value: 'react-vite' as const },
          { name: 'Vue', value: 'vue' as const },
          { name: 'Angular', value: 'angular' as const },
        ],
      });

  // 7. Backend
  const backend = useYes
    ? defaults.backend
    : await select({
        message: '🔧 Qual framework de backend?',
        choices: [
          { name: 'NestJS (Recomendado para SaaS)', value: 'nestjs' as const },
          { name: 'Express', value: 'express' as const },
          { name: 'Fastify', value: 'fastify' as const },
        ],
      });

  // 8. Autenticacao
  const authChoices = useYes
    ? ['jwt']
    : await checkbox({
        message: '🔐 Quais metodos de autenticacao usar?',
        choices: [
          { name: 'JWT (JSON Web Token)', value: 'jwt', checked: true },
          { name: 'Magic Link (login por email)', value: 'magicLink' },
          { name: 'Google OAuth', value: 'googleOAuth' },
        ],
      });

  const auth = {
    jwt: authChoices.includes('jwt'),
    magicLink: authChoices.includes('magicLink'),
    googleOAuth: authChoices.includes('googleOAuth'),
  };

  // 9. SaaS Features
  let rbac = false;
  let organizations = false;
  let stripeBilling = false;

  if (!useYes) {
    const saasFeatures = await checkbox({
      message: '💼 Quais features SaaS incluir?',
      choices: [
        { name: 'RBAC (Roles e Permissoes)', value: 'rbac', checked: true },
        { name: 'Organizations/Workspaces (times e convites)', value: 'organizations' },
        { name: 'Stripe Billing (planos, assinaturas, trials)', value: 'stripeBilling' },
      ],
    });
    rbac = saasFeatures.includes('rbac');
    organizations = saasFeatures.includes('organizations');
    stripeBilling = saasFeatures.includes('stripeBilling');
  } else {
    rbac = defaults.rbac;
    organizations = defaults.organizations;
    stripeBilling = defaults.stripeBilling;
  }

  // 10. API Quality
  let zod = false;
  let rateLimiting = false;
  let logging = false;
  let swagger = false;

  if (!useYes) {
    const apiFeatures = await checkbox({
      message: '🛡️  Quais features de API incluir?',
      choices: [
        { name: 'Zod (validacao de input)', value: 'zod', checked: true },
        { name: 'Rate Limiting (protecao contra abuso)', value: 'rateLimiting', checked: true },
        { name: 'Pino (logging estruturado)', value: 'logging', checked: true },
        { name: 'Swagger/OpenAPI (documentacao automatica)', value: 'swagger', checked: true },
      ],
    });
    zod = apiFeatures.includes('zod');
    rateLimiting = apiFeatures.includes('rateLimiting');
    logging = apiFeatures.includes('logging');
    swagger = apiFeatures.includes('swagger');
  } else {
    zod = defaults.zod;
    rateLimiting = defaults.rateLimiting;
    logging = defaults.logging;
    swagger = defaults.swagger;
  }

  // 11. Multi-tenant
  const multiTenant = useYes
    ? defaults.multiTenant
    : await confirm({
        message: '🏢 Usar multi-tenant?',
        default: false,
      });

  // 12. SMTP
  let smtp = useYes
    ? defaults.smtp
    : await confirm({
        message: '📧 Configurar servidor SMTP (envio de emails)?',
        default: true,
      });

  // Auto-habilitar SMTP se Magic Link selecionado
  if (auth.magicLink && !smtp) {
    smtp = true;
    console.log('  ℹ SMTP habilitado automaticamente (necessario para Magic Link)');
  }

  // 13. Redis
  let redis = useYes
    ? defaults.redis
    : await confirm({
        message: '🔴 Usar Redis (cache/sessoes)?',
        default: true,
      });

  // 14. Filas e Jobs
  const queue = useYes
    ? defaults.queue
    : await select({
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
    console.log('  ℹ Redis habilitado automaticamente (necessario para BullMQ)');
  }

  // 15. Integracoes
  const integrationChoices = useYes
    ? []
    : await checkbox({
        message: '🔌 Quais integracoes usar?',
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
    stripe: integrationChoices.includes('stripe') || stripeBilling,
    mercadoPago: integrationChoices.includes('mercadoPago'),
    abacatePay: integrationChoices.includes('abacatePay'),
  };

  // 16. MinIO
  const minio = useYes
    ? defaults.minio
    : await confirm({
        message: '📦 Usar MinIO para storage (S3-compatible)?',
        default: false,
      });

  // 17. Extras
  let tailwind = true;
  let cicd = false;
  let websockets = false;
  let i18n = false;

  if (!useYes) {
    const extras = await checkbox({
      message: '✨ Extras?',
      choices: [
        { name: 'Tailwind CSS', value: 'tailwind', checked: true },
        { name: 'CI/CD (GitHub Actions + Dockerfile)', value: 'cicd' },
        { name: 'WebSockets (tempo real)', value: 'websockets' },
        { name: 'i18n (internacionalizacao)', value: 'i18n' },
      ],
    });
    tailwind = extras.includes('tailwind');
    cicd = extras.includes('cicd');
    websockets = extras.includes('websockets');
    i18n = extras.includes('i18n');
  } else {
    tailwind = defaults.tailwind;
    cicd = defaults.cicd;
    websockets = defaults.websockets;
    i18n = defaults.i18n;
  }

  // 18. PM2
  const pm2 = useYes
    ? defaults.pm2
    : await confirm({
        message: '🔄 Usar PM2 para atualizacoes sem downtime?',
        default: true,
      });

  return computeConfig({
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
    rbac,
    organizations,
    stripeBilling,
    zod,
    rateLimiting,
    logging,
    swagger,
    tailwind,
    cicd,
    websockets,
    i18n,
    projectDir,
  });
}

function computeConfig(partial: Omit<ProjectConfig, 'usePrisma' | 'useMongoose' | 'hasAnyAuth' | 'hasAnyIntegration' | 'hasAnyQueue'> & { projectDir: string }): ProjectConfig {
  return {
    ...partial,
    usePrisma: partial.database === 'postgresql' || partial.database === 'mysql',
    useMongoose: partial.database === 'mongodb',
    hasAnyAuth: partial.auth.jwt || partial.auth.magicLink || partial.auth.googleOAuth,
    hasAnyIntegration: Object.values(partial.integrations).some(Boolean),
    hasAnyQueue: partial.queue !== 'none',
  };
}
