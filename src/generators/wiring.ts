import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile } from '../helpers/filesystem.js';

export async function generateWiring(config: ProjectConfig, apiDir: string): Promise<void> {
  switch (config.backend) {
    case 'nestjs':
      await wireNestjs(config, apiDir);
      break;
    case 'express':
      await wireExpress(config, apiDir);
      break;
    case 'fastify':
      await wireFastify(config, apiDir);
      break;
  }
}

async function wireNestjs(config: ProjectConfig, apiDir: string): Promise<void> {
  const imports: string[] = [];
  const modules: string[] = [];

  imports.push(`import { Module } from '@nestjs/common';`);
  imports.push(`import { ConfigModule } from '@nestjs/config';`);
  imports.push(`import { AppController } from './app.controller';`);
  imports.push(`import { AppService } from './app.service';`);

  modules.push(`ConfigModule.forRoot({ isGlobal: true })`);

  if (config.usePrisma) {
    imports.push(`import { PrismaModule } from './database/prisma.module';`);
    modules.push('PrismaModule');
  }

  if (config.redis) {
    imports.push(`import { RedisModule } from './infra/redis/redis.module';`);
    modules.push('RedisModule');
  }

  if (config.smtp) {
    imports.push(`import { EmailModule } from './infra/email/email.module';`);
    modules.push('EmailModule');
  }

  if (config.minio) {
    imports.push(`import { StorageModule } from './infra/storage/storage.module';`);
    modules.push('StorageModule');
  }

  if (config.auth.jwt) {
    imports.push(`import { AuthModule } from './auth/auth.module';`);
    modules.push('AuthModule');
  }

  if (config.multiTenant) {
    imports.push(`import { TenantModule } from './tenant/tenant.module';`);
    modules.push('TenantModule');
  }

  if (config.queue === 'bullmq') {
    imports.push(`import { QueueModule } from './queue/queue.module';`);
    modules.push('QueueModule');
  }

  if (config.queue === 'rabbitmq') {
    imports.push(`import { RabbitMQModule } from './queue/rabbitmq.config';`);
    modules.push('RabbitMQModule');
  }

  // New v1.1+ modules
  if (config.rbac) {
    imports.push(`import { RbacModule } from './rbac/rbac.module';`);
    modules.push('RbacModule');
  }

  if (config.organizations) {
    imports.push(`import { OrganizationsModule } from './organizations/organizations.module';`);
    modules.push('OrganizationsModule');
  }

  if (config.stripeBilling) {
    imports.push(`import { BillingModule } from './billing/billing.module';`);
    modules.push('BillingModule');
  }

  if (config.rateLimiting) {
    imports.push(`import { ThrottleModule } from './common/throttle/throttle.module';`);
    modules.push('ThrottleModule');
  }

  if (config.logging) {
    imports.push(`import { LoggerModule } from './common/logger/logger.module';`);
    modules.push('LoggerModule');
  }

  if (config.websockets) {
    imports.push(`import { EventsModule } from './websockets/events.module';`);
    modules.push('EventsModule');
  }

  // v3.0 modules
  if (config.healthChecks) {
    imports.push(`import { HealthModule } from './health/health.module';`);
    modules.push('HealthModule');
  }

  if (config.nodeCron) {
    imports.push(`import { CronModule } from './jobs/cron.module';`);
    modules.push('CronModule');
  }

  const content = `${imports.join('\n')}

@Module({
  imports: [
    ${modules.join(',\n    ')},
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
`;

  await writeFile(path.join(apiDir, 'src', 'app.module.ts'), content);

  // Wire swagger in main.ts if enabled
  if (config.swagger) {
    await writeFile(path.join(apiDir, 'src', 'main.ts'), `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
${config.swagger ? `import { setupSwagger } from './common/swagger/swagger.config';` : ''}
${config.logging ? `import { Logger } from 'nestjs-pino';` : ''}

async function bootstrap() {
  const app = await NestFactory.create(AppModule${config.logging ? ', { bufferLogs: true }' : ''});
${config.logging ? '  app.useLogger(app.get(Logger));' : ''}
  app.enableCors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' });
  app.setGlobalPrefix('api');
${config.swagger ? '  setupSwagger(app);' : ''}

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(\`API rodando em http://localhost:\${port}\`);
${config.swagger ? `  console.log(\`Docs em http://localhost:\${port}/api/docs\`);` : ''}
}

bootstrap();
`);
  }
}

async function wireExpress(config: ProjectConfig, apiDir: string): Promise<void> {
  const imports: string[] = [];
  const setupLines: string[] = [];
  const routeLines: string[] = [];
  const middlewareLines: string[] = [];

  imports.push(`import express from 'express';`);
  imports.push(`import cors from 'cors';`);
  imports.push(`import helmet from 'helmet';`);
  imports.push(`import { config } from './config/index.js';`);
  imports.push(`import { router } from './routes/index.js';`);
  imports.push(`import { errorHandler } from './middlewares/errorHandler.js';`);

  if (config.logging) {
    imports.push(`import { httpLogger } from './middlewares/logger.js';`);
    middlewareLines.push(`app.use(httpLogger);`);
  }

  if (config.rateLimiting) {
    imports.push(`import { globalLimiter } from './middlewares/rateLimiter.js';`);
    middlewareLines.push(`app.use(globalLimiter);`);
  }

  if (config.useMongoose) {
    imports.push(`import { connectDB } from './database/connection.js';`);
    setupLines.push(`  await connectDB();`);
  }

  if (config.multiTenant) {
    imports.push(`import { tenantMiddleware } from './tenant/tenant.middleware.js';`);
  }

  if (config.auth.jwt) {
    imports.push(`import { authRouter } from './auth/auth.routes.js';`);
  }

  if (config.auth.magicLink) {
    imports.push(`import { magicLinkRouter } from './auth/magic-link.routes.js';`);
  }

  if (config.auth.googleOAuth) {
    imports.push(`import { googleRouter } from './auth/google.routes.js';`);
  }

  if (config.organizations) {
    imports.push(`import { organizationsRouter } from './organizations/organizations.routes.js';`);
  }

  if (config.stripeBilling) {
    imports.push(`import { billingRouter } from './billing/billing.routes.js';`);
  }

  if (config.swagger) {
    imports.push(`import { setupSwagger } from './config/swagger.js';`);
  }

  if (config.queue === 'rabbitmq') {
    imports.push(`import { connectRabbitMQ } from './queue/rabbitmq.js';`);
    setupLines.push(`  await connectRabbitMQ();`);
  }

  if (config.minio) {
    imports.push(`import { initStorage } from './infra/storage/storage.js';`);
    setupLines.push(`  await initStorage();`);
  }

  // Build middleware registration
  if (config.multiTenant) {
    routeLines.push(`app.use(tenantMiddleware);`);
  }
  if (config.auth.jwt) {
    routeLines.push(`app.use('/api/auth', authRouter);`);
  }
  if (config.auth.magicLink) {
    routeLines.push(`app.use('/api/auth/magic-link', magicLinkRouter);`);
  }
  if (config.auth.googleOAuth) {
    routeLines.push(`app.use('/api/auth/google', googleRouter);`);
  }
  if (config.organizations) {
    routeLines.push(`app.use('/api/organizations', organizationsRouter);`);
  }
  if (config.stripeBilling) {
    routeLines.push(`app.use('/api/billing', billingRouter);`);
  }

  const appContent = `${imports.join('\n')}

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());
${middlewareLines.length > 0 ? '\n' + middlewareLines.join('\n') : ''}

${routeLines.length > 0 ? '// Rotas auto-configuradas\n' + routeLines.join('\n') + '\n' : ''}
app.use('/api', router);

${config.swagger ? '// Swagger docs\nsetupSwagger(app);\n' : ''}
app.use(errorHandler);

export { app };
`;

  const indexContent = `import { app } from './app.js';
import { config } from './config/index.js';
${config.websockets ? `import { createServer } from 'http';\nimport { initSocket } from './websockets/socket.js';` : ''}

async function start() {
${setupLines.length > 0 ? setupLines.join('\n') + '\n' : ''}
${config.websockets ? `  const server = createServer(app);
  initSocket(server);
  server.listen(config.port, () => {
    console.log(\`API rodando em http://localhost:\${config.port}\`);
  });` : `  app.listen(config.port, () => {
    console.log(\`API rodando em http://localhost:\${config.port}\`);
  });`}
}

start().catch((err) => {
  console.error('Erro ao iniciar:', err);
  process.exit(1);
});
`;

  await writeFile(path.join(apiDir, 'src', 'app.ts'), appContent);
  await writeFile(path.join(apiDir, 'src', 'index.ts'), indexContent);
}

async function wireFastify(config: ProjectConfig, apiDir: string): Promise<void> {
  const imports: string[] = [];
  const pluginLines: string[] = [];
  const setupLines: string[] = [];

  imports.push(`import Fastify from 'fastify';`);
  imports.push(`import cors from '@fastify/cors';`);
  imports.push(`import helmet from '@fastify/helmet';`);
  imports.push(`import { config } from './config/index.js';`);
  imports.push(`import { registerRoutes } from './routes/index.js';`);

  if (config.rateLimiting) {
    imports.push(`import rateLimitPlugin from './plugins/rateLimiter.js';`);
    pluginLines.push(`  await app.register(rateLimitPlugin);`);
  }

  if (config.swagger) {
    imports.push(`import swaggerPlugin from './plugins/swagger.js';`);
    pluginLines.push(`  await app.register(swaggerPlugin);`);
  }

  if (config.useMongoose) {
    imports.push(`import { connectDB } from './database/connection.js';`);
    setupLines.push(`  await connectDB();`);
  }

  if (config.multiTenant) {
    imports.push(`import tenantPlugin from './tenant/tenant.plugin.js';`);
    pluginLines.push(`  await app.register(tenantPlugin);`);
  }

  if (config.auth.jwt) {
    imports.push(`import { authRoutes } from './auth/auth.routes.js';`);
    pluginLines.push(`  await app.register(authRoutes);`);
  }

  if (config.auth.magicLink) {
    imports.push(`import { magicLinkRoutes } from './auth/magic-link.routes.js';`);
    pluginLines.push(`  await app.register(magicLinkRoutes);`);
  }

  if (config.auth.googleOAuth) {
    imports.push(`import { googleAuthRoutes } from './auth/google.routes.js';`);
    pluginLines.push(`  await app.register(googleAuthRoutes);`);
  }

  if (config.organizations) {
    imports.push(`import { organizationsRoutes } from './organizations/organizations.routes.js';`);
    pluginLines.push(`  await app.register(organizationsRoutes);`);
  }

  if (config.stripeBilling) {
    imports.push(`import { billingRoutes } from './billing/billing.routes.js';`);
    pluginLines.push(`  await app.register(billingRoutes);`);
  }

  if (config.queue === 'rabbitmq') {
    imports.push(`import { connectRabbitMQ } from './queue/rabbitmq.js';`);
    setupLines.push(`  await connectRabbitMQ();`);
  }

  if (config.minio) {
    imports.push(`import { initStorage } from './infra/storage/storage.js';`);
    setupLines.push(`  await initStorage();`);
  }

  const loggerConfig = config.logging
    ? `{
    transport: config.nodeEnv === 'development' ? { target: 'pino-pretty', options: { colorize: true } } : undefined,
    level: process.env.LOG_LEVEL || 'info',
  }`
    : `config.nodeEnv === 'development'`;

  const appContent = `${imports.join('\n')}

export async function buildApp() {
  const app = Fastify({
    logger: ${loggerConfig},
  });

  await app.register(helmet);
  await app.register(cors, { origin: config.corsOrigin });

${pluginLines.length > 0 ? '  // Plugins auto-configurados\n' + pluginLines.join('\n') + '\n' : ''}
  registerRoutes(app);

  return app;
}
`;

  const indexContent = `import { buildApp } from './app.js';
import { config } from './config/index.js';
${config.websockets ? `import { initSocket } from './websockets/socket.js';` : ''}

async function start() {
${setupLines.length > 0 ? setupLines.join('\n') + '\n' : ''}
  const app = await buildApp();

  await app.listen({ port: config.port, host: config.host });
  console.log(\`API rodando em http://localhost:\${config.port}\`);
${config.websockets ? '  initSocket(app.server);' : ''}
}

start().catch((err) => {
  console.error('Erro ao iniciar:', err);
  process.exit(1);
});
`;

  await writeFile(path.join(apiDir, 'src', 'app.ts'), appContent);
  await writeFile(path.join(apiDir, 'src', 'index.ts'), indexContent);
}
