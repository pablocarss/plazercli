import type { ProjectConfig } from '../types/config.js';
import type { InstallerMap } from '../types/installers.js';

import { prismaInstaller } from './database/prisma.js';
import { mongooseInstaller } from './database/mongoose.js';
import { jwtInstaller } from './auth/jwt.js';
import { magicLinkInstaller } from './auth/magicLink.js';
import { googleOauthInstaller } from './auth/googleOauth.js';
import { bullmqInstaller } from './queue/bullmq.js';
import { rabbitmqInstaller } from './queue/rabbitmq.js';
import { redisInstaller } from './infra/redis.js';
import { smtpInstaller } from './infra/smtp.js';
import { minioInstaller } from './infra/minio.js';
import { pm2Installer } from './infra/pm2.js';
import { multiTenantInstaller } from './multiTenant.js';
import { viacepInstaller } from './integrations/viacep.js';
import { whatsappInstaller } from './integrations/whatsapp.js';
import { stripeInstaller } from './integrations/stripe.js';
import { mercadoPagoInstaller } from './integrations/mercadoPago.js';
import { abacatePayInstaller } from './integrations/abacatePay.js';

// v1.1+ installers
import { zodInstaller } from './api/zod.js';
import { rateLimitingInstaller } from './api/rateLimiting.js';
import { loggingInstaller } from './api/logging.js';
import { swaggerInstaller } from './api/swagger.js';
import { rbacInstaller } from './saas/rbac.js';
import { organizationsInstaller } from './saas/organizations.js';
import { stripeBillingInstaller } from './saas/stripeBilling.js';
import { websocketsInstaller } from './infra/websockets.js';
import { i18nInstaller } from './infra/i18n.js';

// v3.0 installers
import { githubOauthInstaller } from './auth/githubOauth.js';
import { appleSignInInstaller } from './auth/appleSignIn.js';
import { discordOauthInstaller } from './auth/discordOauth.js';
import { clerkInstaller } from './auth/clerk.js';
import { nextAuthInstaller } from './auth/nextAuth.js';
import { totpInstaller } from './security/totp.js';
import { sentryInstaller } from './monitoring/sentry.js';
import { resendInstaller } from './infra/resend.js';
import { awsS3Installer } from './infra/awsS3.js';
import { cloudflareR2Installer } from './infra/cloudflareR2.js';
import { trpcInstaller } from './api/trpc.js';
import { twilioSmsInstaller } from './integrations/twilioSms.js';
import { telegramBotInstaller } from './integrations/telegramBot.js';
import { openaiInstaller } from './integrations/openai.js';
import { vercelAiInstaller } from './integrations/vercelAi.js';
import { paypalInstaller } from './integrations/paypal.js';
import { vitestInstaller } from './testing/vitest.js';
import { googleAnalyticsInstaller } from './analytics/googleAnalytics.js';
import { meilisearchInstaller } from './search/meilisearch.js';
import { nodeCronInstaller } from './scheduling/nodeCron.js';
import { pdfkitInstaller } from './pdf/pdfkit.js';
import { healthChecksInstaller } from './misc/healthChecks.js';

// v3.1 installers — Auth
import { facebookOauthInstaller } from './auth/facebookOauth.js';
import { microsoftOauthInstaller } from './auth/microsoftOauth.js';
import { linkedinOauthInstaller } from './auth/linkedinOauth.js';
import { twitterOauthInstaller } from './auth/twitterOauth.js';
import { spotifyOauthInstaller } from './auth/spotifyOauth.js';
import { auth0Installer } from './auth/auth0.js';
import { supabaseAuthInstaller } from './auth/supabaseAuth.js';

// v3.1 installers — Email
import { sendgridInstaller } from './infra/sendgrid.js';
import { amazonSesInstaller } from './infra/amazonSes.js';

// v3.1 installers — Analytics
import { posthogInstaller } from './analytics/posthog.js';
import { plausibleInstaller } from './analytics/plausible.js';
import { mixpanelInstaller } from './analytics/mixpanel.js';

// v3.1 installers — Search
import { algoliaInstaller } from './search/algolia.js';
import { elasticsearchInstaller } from './search/elasticsearch.js';
import { typesenseInstaller } from './search/typesense.js';

// v3.1 installers — API
import { graphqlInstaller } from './api/graphql.js';

// v3.1 installers — Security
import { recaptchaInstaller } from './security/recaptcha.js';

// v3.1 installers — Testing
import { playwrightInstaller } from './testing/playwright.js';

// v3.1 installers — Scheduling
import { inngestInstaller } from './scheduling/inngest.js';

// v3.1 installers — PDF
import { puppeteerInstaller } from './pdf/puppeteer.js';

// v3.1 installers — CMS
import { strapiInstaller } from './cms/strapi.js';
import { sanityInstaller } from './cms/sanity.js';

// v3.1 installers — Integrations
import { paddleInstaller } from './integrations/paddle.js';
import { lemonSqueezyInstaller } from './integrations/lemonSqueezy.js';
import { pagSeguroInstaller } from './integrations/pagSeguro.js';
import { asaasInstaller } from './integrations/asaas.js';
import { anthropicInstaller } from './integrations/anthropic.js';
import { googleGeminiInstaller } from './integrations/googleGemini.js';
import { langchainInstaller } from './integrations/langchain.js';
import { slackWebhookInstaller } from './integrations/slackWebhook.js';
import { discordWebhookInstaller } from './integrations/discordWebhook.js';
import { firebaseFcmInstaller } from './integrations/firebaseFcm.js';
import { oneSignalInstaller } from './integrations/oneSignal.js';
import { mapboxInstaller } from './integrations/mapbox.js';
import { hotjarInstaller } from './integrations/hotjar.js';
import { cloudinaryInstaller } from './integrations/cloudinary.js';
import { uploadThingInstaller } from './integrations/uploadThing.js';
import { googleMapsInstaller } from './integrations/googleMaps.js';

// v3.1 installers — BaaS
import { supabaseInstaller } from './baas/supabase.js';
import { firebaseInstaller } from './baas/firebase.js';
import { neonDbInstaller } from './baas/neonDb.js';
import { upstashRedisInstaller } from './baas/upstashRedis.js';

// v3.1 installers — Feature Flags
import { flagsmithInstaller } from './featureFlags/flagsmith.js';
import { launchDarklyInstaller } from './featureFlags/launchDarkly.js';

// v3.1 installers — Misc
import { compressionInstaller } from './misc/compression.js';

export function buildInstallerMap(config: ProjectConfig): InstallerMap {
  return {
    // Database (must run before auth since auth may depend on user model)
    'Prisma': {
      inUse: config.usePrisma,
      installer: prismaInstaller,
    },
    'Mongoose': {
      inUse: config.useMongoose,
      installer: mongooseInstaller,
    },

    // Multi-tenant (after database)
    'Multi-tenant': {
      inUse: config.multiTenant,
      installer: multiTenantInstaller,
    },

    // Infrastructure
    'Redis': {
      inUse: config.redis,
      installer: redisInstaller,
    },
    'SMTP': {
      inUse: config.smtp,
      installer: smtpInstaller,
    },
    'Resend': {
      inUse: config.resend,
      installer: resendInstaller,
    },
    'SendGrid': {
      inUse: config.sendgrid,
      installer: sendgridInstaller,
    },
    'Amazon SES': {
      inUse: config.amazonSes,
      installer: amazonSesInstaller,
    },
    'MinIO': {
      inUse: config.minio,
      installer: minioInstaller,
    },
    'AWS S3': {
      inUse: config.awsS3,
      installer: awsS3Installer,
    },
    'Cloudflare R2': {
      inUse: config.cloudflareR2,
      installer: cloudflareR2Installer,
    },
    'PM2': {
      inUse: config.pm2,
      installer: pm2Installer,
    },
    'WebSockets': {
      inUse: config.websockets,
      installer: websocketsInstaller,
    },

    // Auth — OAuth Providers (11)
    'JWT Auth': {
      inUse: config.auth.jwt,
      installer: jwtInstaller,
    },
    'Magic Link': {
      inUse: config.auth.magicLink,
      installer: magicLinkInstaller,
    },
    'Google OAuth': {
      inUse: config.auth.googleOAuth,
      installer: googleOauthInstaller,
    },
    'GitHub OAuth': {
      inUse: config.auth.githubOAuth,
      installer: githubOauthInstaller,
    },
    'Apple Sign-In': {
      inUse: config.auth.appleSignIn,
      installer: appleSignInInstaller,
    },
    'Discord OAuth': {
      inUse: config.auth.discordOAuth,
      installer: discordOauthInstaller,
    },
    'Facebook OAuth': {
      inUse: config.auth.facebookOAuth,
      installer: facebookOauthInstaller,
    },
    'Microsoft OAuth': {
      inUse: config.auth.microsoftOAuth,
      installer: microsoftOauthInstaller,
    },
    'LinkedIn OAuth': {
      inUse: config.auth.linkedinOAuth,
      installer: linkedinOauthInstaller,
    },
    'Twitter OAuth': {
      inUse: config.auth.twitterOAuth,
      installer: twitterOauthInstaller,
    },
    'Spotify OAuth': {
      inUse: config.auth.spotifyOAuth,
      installer: spotifyOauthInstaller,
    },

    // Auth Services (5)
    'Clerk': {
      inUse: config.clerk,
      installer: clerkInstaller,
    },
    'NextAuth': {
      inUse: config.nextAuth,
      installer: nextAuthInstaller,
    },
    'Auth0': {
      inUse: config.auth0,
      installer: auth0Installer,
    },
    'Supabase Auth': {
      inUse: config.supabaseAuth,
      installer: supabaseAuthInstaller,
    },

    // Security (2)
    '2FA/TOTP': {
      inUse: config.totp,
      installer: totpInstaller,
    },
    'reCAPTCHA': {
      inUse: config.recaptcha,
      installer: recaptchaInstaller,
    },

    // SaaS Features (3)
    'RBAC': {
      inUse: config.rbac,
      installer: rbacInstaller,
    },
    'Organizations': {
      inUse: config.organizations,
      installer: organizationsInstaller,
    },
    'Stripe Billing': {
      inUse: config.stripeBilling,
      installer: stripeBillingInstaller,
    },

    // API Quality (8)
    'Zod Validation': {
      inUse: config.zod,
      installer: zodInstaller,
    },
    'Rate Limiting': {
      inUse: config.rateLimiting,
      installer: rateLimitingInstaller,
    },
    'Logging (Pino)': {
      inUse: config.logging,
      installer: loggingInstaller,
    },
    'Swagger/OpenAPI': {
      inUse: config.swagger,
      installer: swaggerInstaller,
    },
    'tRPC': {
      inUse: config.trpc,
      installer: trpcInstaller,
    },
    'GraphQL': {
      inUse: config.graphql,
      installer: graphqlInstaller,
    },
    'Health Checks': {
      inUse: config.healthChecks,
      installer: healthChecksInstaller,
    },
    'Compression': {
      inUse: config.compression,
      installer: compressionInstaller,
    },

    // Monitoring & Analytics (5)
    'Sentry': {
      inUse: config.sentry,
      installer: sentryInstaller,
    },
    'Google Analytics': {
      inUse: config.googleAnalytics,
      installer: googleAnalyticsInstaller,
    },
    'PostHog': {
      inUse: config.posthog,
      installer: posthogInstaller,
    },
    'Plausible': {
      inUse: config.plausible,
      installer: plausibleInstaller,
    },
    'Mixpanel': {
      inUse: config.mixpanel,
      installer: mixpanelInstaller,
    },

    // Testing (2)
    'Vitest': {
      inUse: config.vitest,
      installer: vitestInstaller,
    },
    'Playwright': {
      inUse: config.playwright,
      installer: playwrightInstaller,
    },

    // Search (4)
    'Meilisearch': {
      inUse: config.meilisearch,
      installer: meilisearchInstaller,
    },
    'Algolia': {
      inUse: config.algolia,
      installer: algoliaInstaller,
    },
    'Elasticsearch': {
      inUse: config.elasticsearch,
      installer: elasticsearchInstaller,
    },
    'Typesense': {
      inUse: config.typesense,
      installer: typesenseInstaller,
    },

    // Scheduling (2)
    'Cron Jobs': {
      inUse: config.nodeCron,
      installer: nodeCronInstaller,
    },
    'Inngest': {
      inUse: config.inngest,
      installer: inngestInstaller,
    },

    // PDF (2)
    'PDFKit': {
      inUse: config.pdfkit,
      installer: pdfkitInstaller,
    },
    'Puppeteer PDF': {
      inUse: config.puppeteer,
      installer: puppeteerInstaller,
    },

    // CMS (2)
    'Strapi': {
      inUse: config.strapi,
      installer: strapiInstaller,
    },
    'Sanity': {
      inUse: config.sanity,
      installer: sanityInstaller,
    },

    // BaaS (4)
    'Supabase': {
      inUse: config.supabase,
      installer: supabaseInstaller,
    },
    'Firebase': {
      inUse: config.firebase,
      installer: firebaseInstaller,
    },
    'Neon DB': {
      inUse: config.neonDb,
      installer: neonDbInstaller,
    },
    'Upstash Redis': {
      inUse: config.upstashRedis,
      installer: upstashRedisInstaller,
    },

    // Feature Flags (2)
    'Flagsmith': {
      inUse: config.flagsmith,
      installer: flagsmithInstaller,
    },
    'LaunchDarkly': {
      inUse: config.launchDarkly,
      installer: launchDarklyInstaller,
    },

    // i18n
    'i18n': {
      inUse: config.i18n,
      installer: i18nInstaller,
    },

    // Queues (2)
    'BullMQ': {
      inUse: config.queue === 'bullmq',
      installer: bullmqInstaller,
    },
    'RabbitMQ': {
      inUse: config.queue === 'rabbitmq',
      installer: rabbitmqInstaller,
    },

    // Integrations — Payments (8)
    'ViaCEP': {
      inUse: config.integrations.viacep,
      installer: viacepInstaller,
    },
    'WhatsApp': {
      inUse: config.integrations.whatsapp,
      installer: whatsappInstaller,
    },
    'Stripe': {
      inUse: config.integrations.stripe && !config.stripeBilling,
      installer: stripeInstaller,
    },
    'Mercado Pago': {
      inUse: config.integrations.mercadoPago,
      installer: mercadoPagoInstaller,
    },
    'AbacatePay': {
      inUse: config.integrations.abacatePay,
      installer: abacatePayInstaller,
    },
    'PayPal': {
      inUse: config.integrations.paypal,
      installer: paypalInstaller,
    },
    'Paddle': {
      inUse: config.integrations.paddle,
      installer: paddleInstaller,
    },
    'Lemon Squeezy': {
      inUse: config.integrations.lemonSqueezy,
      installer: lemonSqueezyInstaller,
    },
    'PagSeguro': {
      inUse: config.integrations.pagSeguro,
      installer: pagSeguroInstaller,
    },
    'Asaas': {
      inUse: config.integrations.asaas,
      installer: asaasInstaller,
    },

    // Integrations — AI (5)
    'OpenAI': {
      inUse: config.integrations.openai,
      installer: openaiInstaller,
    },
    'Vercel AI SDK': {
      inUse: config.integrations.vercelAi,
      installer: vercelAiInstaller,
    },
    'Anthropic': {
      inUse: config.integrations.anthropic,
      installer: anthropicInstaller,
    },
    'Google Gemini': {
      inUse: config.integrations.googleGemini,
      installer: googleGeminiInstaller,
    },
    'LangChain': {
      inUse: config.integrations.langchain,
      installer: langchainInstaller,
    },

    // Integrations — Communication (7)
    'Twilio SMS': {
      inUse: config.integrations.twilioSms,
      installer: twilioSmsInstaller,
    },
    'Telegram Bot': {
      inUse: config.integrations.telegramBot,
      installer: telegramBotInstaller,
    },
    'Slack Webhook': {
      inUse: config.integrations.slackWebhook,
      installer: slackWebhookInstaller,
    },
    'Discord Webhook': {
      inUse: config.integrations.discordWebhook,
      installer: discordWebhookInstaller,
    },
    'Firebase FCM': {
      inUse: config.integrations.firebaseFcm,
      installer: firebaseFcmInstaller,
    },
    'OneSignal': {
      inUse: config.integrations.oneSignal,
      installer: oneSignalInstaller,
    },

    // Integrations — Other
    'Mapbox': {
      inUse: config.integrations.mapbox,
      installer: mapboxInstaller,
    },
    'Hotjar': {
      inUse: config.integrations.hotjar,
      installer: hotjarInstaller,
    },
    'Cloudinary': {
      inUse: config.integrations.cloudinary,
      installer: cloudinaryInstaller,
    },
    'UploadThing': {
      inUse: config.integrations.uploadThing,
      installer: uploadThingInstaller,
    },
    'Google Maps': {
      inUse: config.integrations.googleMaps,
      installer: googleMapsInstaller,
    },
  };
}
