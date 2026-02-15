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
}

async function wireExpress(config: ProjectConfig, apiDir: string): Promise<void> {
  const imports: string[] = [];
  const setupLines: string[] = [];
  const routeLines: string[] = [];

  imports.push(`import express from 'express';`);
  imports.push(`import cors from 'cors';`);
  imports.push(`import helmet from 'helmet';`);
  imports.push(`import { config } from './config/index.js';`);
  imports.push(`import { router } from './routes/index.js';`);
  imports.push(`import { errorHandler } from './middlewares/errorHandler.js';`);

  if (config.useMongoose) {
    imports.push(`import { connectDB } from './database/connection.js';`);
    setupLines.push(`  // Conectar ao MongoDB`);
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

  if (config.queue === 'rabbitmq') {
    imports.push(`import { connectRabbitMQ } from './queue/rabbitmq.js';`);
    setupLines.push(`  // Conectar ao RabbitMQ`);
    setupLines.push(`  await connectRabbitMQ();`);
  }

  if (config.minio) {
    imports.push(`import { initStorage } from './infra/storage/storage.js';`);
    setupLines.push(`  // Inicializar MinIO storage`);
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

  const appContent = `${imports.join('\n')}

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

${routeLines.length > 0 ? '// Rotas auto-configuradas\n' + routeLines.join('\n') + '\n' : ''}
app.use('/api', router);

app.use(errorHandler);

export { app };
`;

  // Also rewrite index.ts with setup
  const indexContent = `import { app } from './app.js';
import { config } from './config/index.js';

async function start() {
${setupLines.length > 0 ? setupLines.join('\n') + '\n' : ''}
  app.listen(config.port, () => {
    console.log(\`🚀 API rodando em http://localhost:\${config.port}\`);
  });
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

  if (config.queue === 'rabbitmq') {
    imports.push(`import { connectRabbitMQ } from './queue/rabbitmq.js';`);
    setupLines.push(`  await connectRabbitMQ();`);
  }

  if (config.minio) {
    imports.push(`import { initStorage } from './infra/storage/storage.js';`);
    setupLines.push(`  await initStorage();`);
  }

  const appContent = `${imports.join('\n')}

export async function buildApp() {
  const app = Fastify({
    logger: config.nodeEnv === 'development',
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

async function start() {
${setupLines.length > 0 ? setupLines.join('\n') + '\n' : ''}
  const app = await buildApp();

  await app.listen({ port: config.port, host: config.host });
  console.log(\`🚀 API rodando em http://localhost:\${config.port}\`);
}

start().catch((err) => {
  console.error('Erro ao iniciar:', err);
  process.exit(1);
});
`;

  await writeFile(path.join(apiDir, 'src', 'app.ts'), appContent);
  await writeFile(path.join(apiDir, 'src', 'index.ts'), indexContent);
}
