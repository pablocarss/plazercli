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
    auth: {
      jwt: true, magicLink: false, googleOAuth: false, githubOAuth: false, appleSignIn: false, discordOAuth: false,
      facebookOAuth: false, microsoftOAuth: false, linkedinOAuth: false, twitterOAuth: false, spotifyOAuth: false,
    },
    queue: 'bullmq',
    frontend: 'nextjs',
    backend: 'nestjs',
    integrations: {
      viacep: false, whatsapp: false, stripe: false, mercadoPago: false, abacatePay: false,
      paypal: false, openai: false, vercelAi: false, twilioSms: false, telegramBot: false, googleMaps: false,
      paddle: false, lemonSqueezy: false, pagSeguro: false, asaas: false,
      anthropic: false, googleGemini: false, langchain: false,
      slackWebhook: false, discordWebhook: false, firebaseFcm: false, oneSignal: false,
      mapbox: false, hotjar: false, cloudinary: false, uploadThing: false,
    },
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
    clerk: false,
    nextAuth: false,
    auth0: false,
    supabaseAuth: false,
    resend: false,
    sendgrid: false,
    amazonSes: false,
    awsS3: false,
    cloudflareR2: false,
    sentry: false,
    googleAnalytics: false,
    posthog: false,
    plausible: false,
    mixpanel: false,
    trpc: false,
    graphql: false,
    totp: false,
    recaptcha: false,
    vitest: false,
    playwright: false,
    meilisearch: false,
    algolia: false,
    elasticsearch: false,
    typesense: false,
    nodeCron: false,
    inngest: false,
    pdfkit: false,
    puppeteer: false,
    strapi: false,
    sanity: false,
    supabase: false,
    firebase: false,
    neonDb: false,
    upstashRedis: false,
    flagsmith: false,
    launchDarkly: false,
    healthChecks: true,
    compression: false,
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

  // ═══════════════════════════════════════════
  //  STEP 1/8 — Stack Principal
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 1/8: Stack Principal ──\n');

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

  // ═══════════════════════════════════════════
  //  STEP 2/8 — Autenticacao (11 OAuth + 5 services)
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 2/8: Autenticacao ──\n');

  // 8. Metodos de autenticacao (11 providers)
  const authChoices = useYes
    ? ['jwt']
    : await checkbox({
        message: '🔐 Quais metodos de autenticacao usar? (11 opcoes)',
        choices: [
          { name: 'JWT (JSON Web Token)', value: 'jwt', checked: true },
          { name: 'Magic Link (login por email)', value: 'magicLink' },
          { name: 'Google OAuth', value: 'googleOAuth' },
          { name: 'GitHub OAuth', value: 'githubOAuth' },
          { name: 'Apple Sign-In', value: 'appleSignIn' },
          { name: 'Discord OAuth', value: 'discordOAuth' },
          { name: 'Facebook OAuth', value: 'facebookOAuth' },
          { name: 'Microsoft/Azure OAuth', value: 'microsoftOAuth' },
          { name: 'LinkedIn OAuth', value: 'linkedinOAuth' },
          { name: 'Twitter/X OAuth', value: 'twitterOAuth' },
          { name: 'Spotify OAuth', value: 'spotifyOAuth' },
        ],
      });

  const auth = {
    jwt: authChoices.includes('jwt'),
    magicLink: authChoices.includes('magicLink'),
    googleOAuth: authChoices.includes('googleOAuth'),
    githubOAuth: authChoices.includes('githubOAuth'),
    appleSignIn: authChoices.includes('appleSignIn'),
    discordOAuth: authChoices.includes('discordOAuth'),
    facebookOAuth: authChoices.includes('facebookOAuth'),
    microsoftOAuth: authChoices.includes('microsoftOAuth'),
    linkedinOAuth: authChoices.includes('linkedinOAuth'),
    twitterOAuth: authChoices.includes('twitterOAuth'),
    spotifyOAuth: authChoices.includes('spotifyOAuth'),
  };

  // 9. Auth services (5 opcoes)
  let clerk = false;
  let nextAuth = false;
  let auth0 = false;
  let supabaseAuth = false;
  let totp = false;

  if (!useYes) {
    const authServices = await checkbox({
      message: '🛡️  Servicos de autenticacao adicionais? (5 opcoes)',
      choices: [
        { name: 'Clerk (auth completo com UI pronto)', value: 'clerk' },
        { name: 'NextAuth/Auth.js (auth nativo Next.js)', value: 'nextAuth' },
        { name: 'Auth0 (auth enterprise)', value: 'auth0' },
        { name: 'Supabase Auth (auth open-source)', value: 'supabaseAuth' },
        { name: '2FA/TOTP (autenticacao de dois fatores)', value: 'totp' },
      ],
    });
    clerk = authServices.includes('clerk');
    nextAuth = authServices.includes('nextAuth');
    auth0 = authServices.includes('auth0');
    supabaseAuth = authServices.includes('supabaseAuth');
    totp = authServices.includes('totp');
  }

  // ═══════════════════════════════════════════
  //  STEP 3/8 — SaaS Features
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 3/8: SaaS Features ──\n');

  // 10. SaaS Features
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

  // ═══════════════════════════════════════════
  //  STEP 4/8 — API Quality & Patterns
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 4/8: API Quality & Patterns ──\n');

  // 11. API Quality (8 opcoes)
  let zod = false;
  let rateLimiting = false;
  let logging = false;
  let swagger = false;
  let trpc = false;
  let graphql = false;
  let healthChecks = true;
  let compression = false;

  if (!useYes) {
    const apiFeatures = await checkbox({
      message: '🛡️  Quais features de API incluir? (8 opcoes)',
      choices: [
        { name: 'Zod (validacao de input)', value: 'zod', checked: true },
        { name: 'Rate Limiting (protecao contra abuso)', value: 'rateLimiting', checked: true },
        { name: 'Pino (logging estruturado)', value: 'logging', checked: true },
        { name: 'Swagger/OpenAPI (documentacao automatica)', value: 'swagger', checked: true },
        { name: 'tRPC (API typesafe end-to-end)', value: 'trpc' },
        { name: 'GraphQL (Apollo Server)', value: 'graphql' },
        { name: 'Health Checks (/api/health)', value: 'healthChecks', checked: true },
        { name: 'Compression (gzip/brotli)', value: 'compression' },
      ],
    });
    zod = apiFeatures.includes('zod');
    rateLimiting = apiFeatures.includes('rateLimiting');
    logging = apiFeatures.includes('logging');
    swagger = apiFeatures.includes('swagger');
    trpc = apiFeatures.includes('trpc');
    graphql = apiFeatures.includes('graphql');
    healthChecks = apiFeatures.includes('healthChecks');
    compression = apiFeatures.includes('compression');
  } else {
    zod = defaults.zod;
    rateLimiting = defaults.rateLimiting;
    logging = defaults.logging;
    swagger = defaults.swagger;
    trpc = defaults.trpc;
    graphql = defaults.graphql;
    healthChecks = defaults.healthChecks;
    compression = defaults.compression;
  }

  // ═══════════════════════════════════════════
  //  STEP 5/8 — Infraestrutura
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 5/8: Infraestrutura ──\n');

  // 12. Multi-tenant
  const multiTenant = useYes
    ? defaults.multiTenant
    : await confirm({
        message: '🏢 Usar multi-tenant?',
        default: false,
      });

  // 13. Email (4 opcoes - checkbox para multiplos)
  let smtp = false;
  let resend = false;
  let sendgrid = false;
  let amazonSes = false;

  if (!useYes) {
    const emailChoices = await checkbox({
      message: '📧 Quais servicos de email usar? (4 opcoes)',
      choices: [
        { name: 'SMTP (Nodemailer)', value: 'smtp' },
        { name: 'Resend (API moderna)', value: 'resend' },
        { name: 'SendGrid', value: 'sendgrid' },
        { name: 'Amazon SES', value: 'amazonSes' },
      ],
    });
    smtp = emailChoices.includes('smtp');
    resend = emailChoices.includes('resend');
    sendgrid = emailChoices.includes('sendgrid');
    amazonSes = emailChoices.includes('amazonSes');
  } else {
    smtp = defaults.smtp;
    resend = defaults.resend;
    sendgrid = defaults.sendgrid;
    amazonSes = defaults.amazonSes;
  }

  // Auto-habilitar email se Magic Link selecionado
  if (auth.magicLink && !smtp && !resend && !sendgrid && !amazonSes) {
    smtp = true;
    console.log('  ℹ SMTP habilitado automaticamente (necessario para Magic Link)');
  }

  // 14. Redis
  let redis = useYes
    ? defaults.redis
    : await confirm({
        message: '🔴 Usar Redis (cache/sessoes)?',
        default: true,
      });

  // 15. Filas e Jobs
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

  // 16. Storage (5 opcoes - checkbox para multiplos)
  let minio = false;
  let awsS3 = false;
  let cloudflareR2 = false;
  let storageCloudinary = false;
  let storageUploadThing = false;

  if (!useYes) {
    const storageChoices = await checkbox({
      message: '📦 Quais storage usar para arquivos? (5 opcoes)',
      choices: [
        { name: 'MinIO (S3-compatible local)', value: 'minio' },
        { name: 'AWS S3', value: 's3' },
        { name: 'Cloudflare R2 (sem egress fees)', value: 'r2' },
        { name: 'Cloudinary (imagens/videos na nuvem)', value: 'cloudinary' },
        { name: 'UploadThing (upload simplificado)', value: 'uploadThing' },
      ],
    });
    minio = storageChoices.includes('minio');
    awsS3 = storageChoices.includes('s3');
    cloudflareR2 = storageChoices.includes('r2');
    storageCloudinary = storageChoices.includes('cloudinary');
    storageUploadThing = storageChoices.includes('uploadThing');
  } else {
    minio = defaults.minio;
    awsS3 = defaults.awsS3;
    cloudflareR2 = defaults.cloudflareR2;
  }

  // 17. Search (4 opcoes)
  let meilisearch = false;
  let algolia = false;
  let elasticsearch = false;
  let typesense = false;

  if (!useYes) {
    const searchChoices = await checkbox({
      message: '🔍 Quais motores de busca usar? (4 opcoes)',
      choices: [
        { name: 'Meilisearch (open-source, rapido)', value: 'meilisearch' },
        { name: 'Algolia (search-as-a-service)', value: 'algolia' },
        { name: 'Elasticsearch (enterprise)', value: 'elasticsearch' },
        { name: 'Typesense (open-source, typo-tolerant)', value: 'typesense' },
      ],
    });
    meilisearch = searchChoices.includes('meilisearch');
    algolia = searchChoices.includes('algolia');
    elasticsearch = searchChoices.includes('elasticsearch');
    typesense = searchChoices.includes('typesense');
  }

  // 18. Scheduling (2 opcoes)
  let nodeCron = false;
  let inngest = false;

  if (!useYes) {
    const schedChoices = await checkbox({
      message: '⏰ Tarefas agendadas? (2 opcoes)',
      choices: [
        { name: 'node-cron (cron jobs simples)', value: 'nodeCron' },
        { name: 'Inngest (event-driven background jobs)', value: 'inngest' },
      ],
    });
    nodeCron = schedChoices.includes('nodeCron');
    inngest = schedChoices.includes('inngest');
  }

  // ═══════════════════════════════════════════
  //  STEP 6/8 — Integracoes (40+ opcoes)
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 6/8: Integracoes ──\n');

  // 19. Pagamentos (8 gateways)
  const paymentChoices = useYes
    ? []
    : await checkbox({
        message: '💳 Quais gateways de pagamento usar? (8 opcoes)',
        choices: [
          { name: 'Stripe', value: 'stripe' },
          { name: 'PayPal', value: 'paypal' },
          { name: 'Mercado Pago', value: 'mercadoPago' },
          { name: 'AbacatePay', value: 'abacatePay' },
          { name: 'Paddle', value: 'paddle' },
          { name: 'Lemon Squeezy', value: 'lemonSqueezy' },
          { name: 'PagSeguro', value: 'pagSeguro' },
          { name: 'Asaas', value: 'asaas' },
        ],
      });

  // 20. Comunicacao (7 canais)
  const commChoices = useYes
    ? []
    : await checkbox({
        message: '💬 Quais integracoes de comunicacao? (7 opcoes)',
        choices: [
          { name: 'WhatsApp (Meta Business)', value: 'whatsapp' },
          { name: 'Twilio SMS', value: 'twilioSms' },
          { name: 'Telegram Bot', value: 'telegramBot' },
          { name: 'Slack Webhook', value: 'slackWebhook' },
          { name: 'Discord Webhook', value: 'discordWebhook' },
          { name: 'Firebase Cloud Messaging (push)', value: 'firebaseFcm' },
          { name: 'OneSignal (push notifications)', value: 'oneSignal' },
        ],
      });

  // 21. AI (5 opcoes)
  const aiChoices = useYes
    ? []
    : await checkbox({
        message: '🤖 Integracoes de IA? (5 opcoes)',
        choices: [
          { name: 'OpenAI (GPT, embeddings, assistants)', value: 'openai' },
          { name: 'Vercel AI SDK (SDK unificado)', value: 'vercelAi' },
          { name: 'Anthropic (Claude)', value: 'anthropic' },
          { name: 'Google Gemini', value: 'googleGemini' },
          { name: 'LangChain (framework de IA)', value: 'langchain' },
        ],
      });

  // 22. Outras integracoes (4 opcoes)
  const otherIntChoices = useYes
    ? []
    : await checkbox({
        message: '🔌 Outras integracoes? (4 opcoes)',
        choices: [
          { name: 'ViaCEP (consulta CEP)', value: 'viacep' },
          { name: 'Google Maps', value: 'googleMaps' },
          { name: 'Mapbox (mapas e geocoding)', value: 'mapbox' },
          { name: 'Hotjar (heatmaps e gravacoes)', value: 'hotjar' },
        ],
      });

  const integrations = {
    viacep: otherIntChoices.includes('viacep'),
    whatsapp: commChoices.includes('whatsapp'),
    stripe: paymentChoices.includes('stripe') || stripeBilling,
    mercadoPago: paymentChoices.includes('mercadoPago'),
    abacatePay: paymentChoices.includes('abacatePay'),
    paypal: paymentChoices.includes('paypal'),
    openai: aiChoices.includes('openai'),
    vercelAi: aiChoices.includes('vercelAi'),
    twilioSms: commChoices.includes('twilioSms'),
    telegramBot: commChoices.includes('telegramBot'),
    googleMaps: otherIntChoices.includes('googleMaps'),
    // v3.1 integrations
    paddle: paymentChoices.includes('paddle'),
    lemonSqueezy: paymentChoices.includes('lemonSqueezy'),
    pagSeguro: paymentChoices.includes('pagSeguro'),
    asaas: paymentChoices.includes('asaas'),
    anthropic: aiChoices.includes('anthropic'),
    googleGemini: aiChoices.includes('googleGemini'),
    langchain: aiChoices.includes('langchain'),
    slackWebhook: commChoices.includes('slackWebhook'),
    discordWebhook: commChoices.includes('discordWebhook'),
    firebaseFcm: commChoices.includes('firebaseFcm'),
    oneSignal: commChoices.includes('oneSignal'),
    mapbox: otherIntChoices.includes('mapbox'),
    hotjar: otherIntChoices.includes('hotjar'),
    cloudinary: storageCloudinary || false,
    uploadThing: storageUploadThing || false,
  };

  // ═══════════════════════════════════════════
  //  STEP 7/8 — Monitoring, Analytics & Security
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 7/8: Monitoring, Analytics & Security ──\n');

  // 23. Monitoring & Analytics (5 opcoes)
  let sentry = false;
  let googleAnalytics = false;
  let posthog = false;
  let plausible = false;
  let mixpanel = false;

  if (!useYes) {
    const monitoringChoices = await checkbox({
      message: '📊 Monitoring & Analytics? (5 opcoes)',
      choices: [
        { name: 'Sentry (error tracking + performance)', value: 'sentry' },
        { name: 'Google Analytics 4', value: 'googleAnalytics' },
        { name: 'PostHog (product analytics open-source)', value: 'posthog' },
        { name: 'Plausible (privacy-first analytics)', value: 'plausible' },
        { name: 'Mixpanel (event analytics)', value: 'mixpanel' },
      ],
    });
    sentry = monitoringChoices.includes('sentry');
    googleAnalytics = monitoringChoices.includes('googleAnalytics');
    posthog = monitoringChoices.includes('posthog');
    plausible = monitoringChoices.includes('plausible');
    mixpanel = monitoringChoices.includes('mixpanel');
  }

  // 24. Security (1 opcao alem do TOTP que ja esta em auth)
  let recaptcha = false;
  if (!useYes) {
    recaptcha = await confirm({
      message: '🔒 Usar reCAPTCHA (protecao contra bots)?',
      default: false,
    });
  }

  // ═══════════════════════════════════════════
  //  STEP 8/8 — Extras (20+ opcoes)
  // ═══════════════════════════════════════════

  if (!useYes) console.log('\n  ── Step 8/8: Extras ──\n');

  // 25. Testing (2 opcoes)
  let vitest = false;
  let playwright = false;

  if (!useYes) {
    const testChoices = await checkbox({
      message: '🧪 Quais ferramentas de teste? (2 opcoes)',
      choices: [
        { name: 'Vitest + Supertest (unit + HTTP)', value: 'vitest' },
        { name: 'Playwright (E2E browser tests)', value: 'playwright' },
      ],
    });
    vitest = testChoices.includes('vitest');
    playwright = testChoices.includes('playwright');
  }

  // 26. PDF (2 opcoes)
  let pdfkit = false;
  let puppeteer = false;

  if (!useYes) {
    const pdfChoices = await checkbox({
      message: '📄 Geracao de PDF? (2 opcoes)',
      choices: [
        { name: 'PDFKit (gerar PDFs programaticamente)', value: 'pdfkit' },
        { name: 'Puppeteer (PDF via HTML/screenshot)', value: 'puppeteer' },
      ],
    });
    pdfkit = pdfChoices.includes('pdfkit');
    puppeteer = pdfChoices.includes('puppeteer');
  }

  // 27. CMS (2 opcoes)
  let strapi = false;
  let sanity = false;

  if (!useYes) {
    const cmsChoices = await checkbox({
      message: '📝 CMS (Content Management)? (2 opcoes)',
      choices: [
        { name: 'Strapi (headless CMS open-source)', value: 'strapi' },
        { name: 'Sanity (structured content platform)', value: 'sanity' },
      ],
    });
    strapi = cmsChoices.includes('strapi');
    sanity = cmsChoices.includes('sanity');
  }

  // 28. BaaS (4 opcoes)
  let supabase = false;
  let firebase = false;
  let neonDb = false;
  let upstashRedis = false;

  if (!useYes) {
    const baasChoices = await checkbox({
      message: '☁️  Backend-as-a-Service? (4 opcoes)',
      choices: [
        { name: 'Supabase (Postgres + Auth + Storage)', value: 'supabase' },
        { name: 'Firebase (Firestore + Auth + FCM)', value: 'firebase' },
        { name: 'Neon DB (serverless Postgres)', value: 'neonDb' },
        { name: 'Upstash Redis (serverless Redis)', value: 'upstashRedis' },
      ],
    });
    supabase = baasChoices.includes('supabase');
    firebase = baasChoices.includes('firebase');
    neonDb = baasChoices.includes('neonDb');
    upstashRedis = baasChoices.includes('upstashRedis');
  }

  // 29. Feature Flags (2 opcoes)
  let flagsmith = false;
  let launchDarkly = false;

  if (!useYes) {
    const ffChoices = await checkbox({
      message: '🚩 Feature Flags? (2 opcoes)',
      choices: [
        { name: 'Flagsmith (open-source)', value: 'flagsmith' },
        { name: 'LaunchDarkly (enterprise)', value: 'launchDarkly' },
      ],
    });
    flagsmith = ffChoices.includes('flagsmith');
    launchDarkly = ffChoices.includes('launchDarkly');
  }

  // 30. Extras gerais
  let tailwind = true;
  let cicd = false;
  let websockets = false;
  let i18n = false;

  if (!useYes) {
    const extras = await checkbox({
      message: '✨ Extras gerais?',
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

  // 31. PM2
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
    clerk,
    nextAuth,
    auth0,
    supabaseAuth,
    resend,
    sendgrid,
    amazonSes,
    awsS3,
    cloudflareR2,
    sentry,
    googleAnalytics,
    posthog,
    plausible,
    mixpanel,
    trpc,
    graphql,
    totp,
    recaptcha,
    vitest,
    playwright,
    meilisearch,
    algolia,
    elasticsearch,
    typesense,
    nodeCron,
    inngest,
    pdfkit,
    puppeteer,
    strapi,
    sanity,
    supabase,
    firebase,
    neonDb,
    upstashRedis,
    flagsmith,
    launchDarkly,
    healthChecks,
    compression,
    projectDir,
  });
}

function computeConfig(partial: Omit<ProjectConfig, 'usePrisma' | 'useMongoose' | 'hasAnyAuth' | 'hasAnyIntegration' | 'hasAnyQueue'> & { projectDir: string }): ProjectConfig {
  return {
    ...partial,
    usePrisma: partial.database === 'postgresql' || partial.database === 'mysql',
    useMongoose: partial.database === 'mongodb',
    hasAnyAuth: partial.auth.jwt || partial.auth.magicLink || partial.auth.googleOAuth || partial.auth.githubOAuth || partial.auth.appleSignIn || partial.auth.discordOAuth || partial.auth.facebookOAuth || partial.auth.microsoftOAuth || partial.auth.linkedinOAuth || partial.auth.twitterOAuth || partial.auth.spotifyOAuth || partial.clerk || partial.nextAuth || partial.auth0 || partial.supabaseAuth,
    hasAnyIntegration: Object.values(partial.integrations).some(Boolean),
    hasAnyQueue: partial.queue !== 'none',
  };
}
