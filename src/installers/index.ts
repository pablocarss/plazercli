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
    'MinIO': {
      inUse: config.minio,
      installer: minioInstaller,
    },
    'PM2': {
      inUse: config.pm2,
      installer: pm2Installer,
    },

    // Auth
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

    // Queues
    'BullMQ': {
      inUse: config.queue === 'bullmq',
      installer: bullmqInstaller,
    },
    'RabbitMQ': {
      inUse: config.queue === 'rabbitmq',
      installer: rabbitmqInstaller,
    },

    // Integrations
    'ViaCEP': {
      inUse: config.integrations.viacep,
      installer: viacepInstaller,
    },
    'WhatsApp': {
      inUse: config.integrations.whatsapp,
      installer: whatsappInstaller,
    },
    'Stripe': {
      inUse: config.integrations.stripe,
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
  };
}
