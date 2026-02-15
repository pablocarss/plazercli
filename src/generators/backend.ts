import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile, ensureDir } from '../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../installers/dependencyVersionMap.js';

export async function generateBackend(config: ProjectConfig, apiDir: string): Promise<void> {
  switch (config.backend) {
    case 'express':
      await generateExpress(config, apiDir);
      break;
    case 'fastify':
      await generateFastify(config, apiDir);
      break;
    case 'nestjs':
      await generateNestjs(config, apiDir);
      break;
  }
}

async function generateExpress(config: ProjectConfig, apiDir: string): Promise<void> {
  await ensureDir(path.join(apiDir, 'src', 'routes'));
  await ensureDir(path.join(apiDir, 'src', 'middlewares'));
  await ensureDir(path.join(apiDir, 'src', 'config'));

  await writeFile(path.join(apiDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/api`,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'tsx watch src/index.ts',
      build: 'tsc',
      start: 'node dist/index.js',
      lint: 'tsc --noEmit',
    },
    dependencies: {
      express: deps.express,
      cors: deps.cors,
      helmet: deps.helmet,
      dotenv: deps.dotenv,
    },
    devDependencies: {
      '@types/express': deps['@types/express'],
      '@types/cors': deps['@types/cors'],
      '@types/node': deps['@types/node'],
      typescript: deps.typescript,
      tsx: deps.tsx,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      esModuleInterop: true,
      strict: true,
      outDir: 'dist',
      rootDir: 'src',
      skipLibCheck: true,
      declaration: true,
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist'],
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'src', 'config', 'index.ts'), `import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};
`);

  await writeFile(path.join(apiDir, 'src', 'app.ts'), `import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import { router } from './routes/index.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.use('/api', router);

app.use(errorHandler);

export { app };
`);

  await writeFile(path.join(apiDir, 'src', 'index.ts'), `import { app } from './app.js';
import { config } from './config/index.js';

app.listen(config.port, () => {
  console.log(\`🚀 API rodando em http://localhost:\${config.port}\`);
});
`);

  await writeFile(path.join(apiDir, 'src', 'routes', 'index.ts'), `import { Router } from 'express';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export { router };
`);

  await writeFile(path.join(apiDir, 'src', 'middlewares', 'errorHandler.ts'), `import type { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
}
`);
}

async function generateFastify(config: ProjectConfig, apiDir: string): Promise<void> {
  await ensureDir(path.join(apiDir, 'src', 'routes'));
  await ensureDir(path.join(apiDir, 'src', 'plugins'));
  await ensureDir(path.join(apiDir, 'src', 'config'));

  await writeFile(path.join(apiDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/api`,
    version: '0.1.0',
    private: true,
    type: 'module',
    scripts: {
      dev: 'tsx watch src/index.ts',
      build: 'tsc',
      start: 'node dist/index.js',
      lint: 'tsc --noEmit',
    },
    dependencies: {
      fastify: deps.fastify,
      '@fastify/cors': deps['@fastify/cors'],
      '@fastify/helmet': deps['@fastify/helmet'],
      dotenv: deps.dotenv,
    },
    devDependencies: {
      '@types/node': deps['@types/node'],
      typescript: deps.typescript,
      tsx: deps.tsx,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'ES2022',
      module: 'ESNext',
      moduleResolution: 'bundler',
      esModuleInterop: true,
      strict: true,
      outDir: 'dist',
      rootDir: 'src',
      skipLibCheck: true,
      declaration: true,
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist'],
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'src', 'config', 'index.ts'), `import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 3001,
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
};
`);

  await writeFile(path.join(apiDir, 'src', 'app.ts'), `import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { config } from './config/index.js';
import { registerRoutes } from './routes/index.js';

export async function buildApp() {
  const app = Fastify({
    logger: config.nodeEnv === 'development',
  });

  await app.register(helmet);
  await app.register(cors, { origin: config.corsOrigin });

  registerRoutes(app);

  return app;
}
`);

  await writeFile(path.join(apiDir, 'src', 'index.ts'), `import { buildApp } from './app.js';
import { config } from './config/index.js';

async function start() {
  const app = await buildApp();

  await app.listen({ port: config.port, host: config.host });
  console.log(\`🚀 API rodando em http://localhost:\${config.port}\`);
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
`);

  await writeFile(path.join(apiDir, 'src', 'routes', 'index.ts'), `import type { FastifyInstance } from 'fastify';

export function registerRoutes(app: FastifyInstance) {
  app.get('/api/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });
}
`);
}

async function generateNestjs(config: ProjectConfig, apiDir: string): Promise<void> {
  await ensureDir(path.join(apiDir, 'src'));

  await writeFile(path.join(apiDir, 'package.json'), JSON.stringify({
    name: `@${config.projectName}/api`,
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'nest start --watch',
      build: 'nest build',
      start: 'node dist/main.js',
      'start:prod': 'node dist/main.js',
      lint: 'tsc --noEmit',
    },
    dependencies: {
      '@nestjs/common': deps['@nestjs/common'],
      '@nestjs/core': deps['@nestjs/core'],
      '@nestjs/platform-express': deps['@nestjs/platform-express'],
      '@nestjs/config': deps['@nestjs/config'],
      'reflect-metadata': deps['reflect-metadata'],
      rxjs: deps.rxjs,
    },
    devDependencies: {
      '@nestjs/cli': deps['@nestjs/cli'],
      '@types/node': deps['@types/node'],
      typescript: deps.typescript,
    },
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      module: 'commonjs',
      declaration: true,
      removeComments: true,
      emitDecoratorMetadata: true,
      experimentalDecorators: true,
      allowSyntheticDefaultImports: true,
      target: 'ES2021',
      sourceMap: true,
      outDir: './dist',
      rootDir: './src',
      strict: true,
      skipLibCheck: true,
    },
    include: ['src/**/*'],
    exclude: ['node_modules', 'dist'],
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'nest-cli.json'), JSON.stringify({
    $schema: 'https://json.schemastore.org/nest-cli',
    collection: '@nestjs/schematics',
    sourceRoot: 'src',
  }, null, 2) + '\n');

  await writeFile(path.join(apiDir, 'src', 'main.ts'), `import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: process.env.CORS_ORIGIN || 'http://localhost:3000' });
  app.setGlobalPrefix('api');

  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(\`🚀 API rodando em http://localhost:\${port}\`);
}

bootstrap();
`);

  await writeFile(path.join(apiDir, 'src', 'app.module.ts'), `import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
`);

  await writeFile(path.join(apiDir, 'src', 'app.controller.ts'), `import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('health')
  getHealth() {
    return this.appService.getHealth();
  }
}
`);

  await writeFile(path.join(apiDir, 'src', 'app.service.ts'), `import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }
}
`);
}
