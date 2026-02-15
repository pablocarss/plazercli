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
    githubOAuth: boolean;
    appleSignIn: boolean;
    discordOAuth: boolean;
    facebookOAuth: boolean;
    microsoftOAuth: boolean;
    linkedinOAuth: boolean;
    twitterOAuth: boolean;
    spotifyOAuth: boolean;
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
    paypal: boolean;
    openai: boolean;
    vercelAi: boolean;
    twilioSms: boolean;
    telegramBot: boolean;
    googleMaps: boolean;
    // v3.1 - More integrations
    paddle: boolean;
    lemonSqueezy: boolean;
    pagSeguro: boolean;
    asaas: boolean;
    anthropic: boolean;
    googleGemini: boolean;
    langchain: boolean;
    slackWebhook: boolean;
    discordWebhook: boolean;
    firebaseFcm: boolean;
    oneSignal: boolean;
    mapbox: boolean;
    hotjar: boolean;
    cloudinary: boolean;
    uploadThing: boolean;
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
  // Auth Services
  clerk: boolean;
  nextAuth: boolean;
  auth0: boolean;
  supabaseAuth: boolean;
  // Email
  resend: boolean;
  sendgrid: boolean;
  amazonSes: boolean;
  // Storage
  awsS3: boolean;
  cloudflareR2: boolean;
  // Monitoring & Analytics
  sentry: boolean;
  googleAnalytics: boolean;
  posthog: boolean;
  plausible: boolean;
  mixpanel: boolean;
  // API Patterns
  trpc: boolean;
  graphql: boolean;
  // Security
  totp: boolean;
  recaptcha: boolean;
  // Testing
  vitest: boolean;
  playwright: boolean;
  // Search
  meilisearch: boolean;
  algolia: boolean;
  elasticsearch: boolean;
  typesense: boolean;
  // Scheduling
  nodeCron: boolean;
  inngest: boolean;
  // PDF
  pdfkit: boolean;
  puppeteer: boolean;
  // CMS
  strapi: boolean;
  sanity: boolean;
  // BaaS
  supabase: boolean;
  firebase: boolean;
  neonDb: boolean;
  upstashRedis: boolean;
  // Feature Flags
  flagsmith: boolean;
  launchDarkly: boolean;
  // Misc
  healthChecks: boolean;
  compression: boolean;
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
