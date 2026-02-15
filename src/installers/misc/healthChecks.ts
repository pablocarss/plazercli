import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const healthChecksInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'health'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'health', 'health.controller.ts'), `import { Controller, Get } from '@nestjs/common';
import {
  HealthCheckService,
  HealthCheck,
  MemoryHealthIndicator,
  DiskHealthIndicator,${config.usePrisma ? '\n  PrismaHealthIndicator,' : ''}
} from '@nestjs/terminus';${config.usePrisma ? "\nimport { PrismaClient } from '@prisma/client';" : ''}

@Controller('api/health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,${config.usePrisma ? '\n    private prisma: PrismaHealthIndicator,\n    private prismaClient: PrismaClient,' : ''}
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      // Memoria: heap nao deve exceder 200MB
      () => this.memory.checkHeap('memory_heap', 200 * 1024 * 1024),

      // Memoria: RSS nao deve exceder 300MB
      () => this.memory.checkRSS('memory_rss', 300 * 1024 * 1024),

      // Disco: nao deve exceder 90% de uso
      () => this.disk.checkStorage('disk', { path: '/', thresholdPercent: 0.9 }),${config.usePrisma ? "\n\n      // Database\n      () => this.prisma.pingCheck('database', this.prismaClient)," : ''}
    ]);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'health', 'health.module.ts'), `import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';
import { HealthController } from './health.controller';

@Module({
  imports: [TerminusModule],
  controllers: [HealthController],
})
export class HealthModule {}
`);

    dependencies['@nestjs/terminus'] = deps['@nestjs/terminus'];

  } else if (config.backend === 'express') {
    const dbCheckCode = config.usePrisma
      ? `
    // Database check
    try {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      await prisma.$queryRaw\`SELECT 1\`;
      await prisma.$disconnect();
      checks.database = { status: 'ok' };
    } catch (err) {
      checks.database = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
      : config.useMongoose
        ? `
    // Database check
    try {
      const mongoose = await import('mongoose');
      const state = mongoose.default.connection.readyState;
      checks.database = { status: state === 1 ? 'ok' : 'error' };
      if (state !== 1) status = 'degraded';
    } catch (err) {
      checks.database = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
        : '';

    const redisCheckCode = config.redis
      ? `
    // Redis check
    try {
      const redis = await import('../infra/redis/redis.js');
      await redis.default.ping();
      checks.redis = { status: 'ok' };
    } catch (err) {
      checks.redis = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
      : '';

    await writeFile(path.join(apiDir, 'src', 'health', 'health.routes.ts'), `import { Router, type Request, type Response } from 'express';

const router = Router();

/**
 * GET /api/health
 * Retorna o status de saude da aplicacao.
 */
router.get('/api/health', async (_req: Request, res: Response) => {
  let status = 'ok';
  const checks: Record<string, { status: string; message?: string }> = {};

  // Memory check
  const memUsage = process.memoryUsage();
  const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
  checks.memory = {
    status: heapUsedMB < 200 ? 'ok' : 'warning',
    message: \`Heap: \${heapUsedMB}MB\`,
  };
  if (heapUsedMB >= 200) status = 'degraded';${dbCheckCode}${redisCheckCode}

  res.status(status === 'ok' ? 200 : 503).json({
    status,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks,
  });
});

export default router;
`);

  } else {
    // Fastify
    const dbCheckCode = config.usePrisma
      ? `
    // Database check
    try {
      const { PrismaClient } = await import('@prisma/client');
      const prisma = new PrismaClient();
      await prisma.$queryRaw\`SELECT 1\`;
      await prisma.$disconnect();
      checks.database = { status: 'ok' };
    } catch (err) {
      checks.database = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
      : config.useMongoose
        ? `
    // Database check
    try {
      const mongoose = await import('mongoose');
      const state = mongoose.default.connection.readyState;
      checks.database = { status: state === 1 ? 'ok' : 'error' };
      if (state !== 1) status = 'degraded';
    } catch (err) {
      checks.database = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
        : '';

    const redisCheckCode = config.redis
      ? `
    // Redis check
    try {
      const redis = await import('../infra/redis/redis.js');
      await redis.default.ping();
      checks.redis = { status: 'ok' };
    } catch (err) {
      checks.redis = { status: 'error', message: (err as Error).message };
      status = 'degraded';
    }`
      : '';

    await writeFile(path.join(apiDir, 'src', 'health', 'health.routes.ts'), `import type { FastifyInstance } from 'fastify';

/**
 * Plugin Fastify para health checks.
 *
 * Uso:
 *   import { healthRoutes } from './health/health.routes.js';
 *   app.register(healthRoutes);
 */
export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/api/health', async (_request, reply) => {
    let status = 'ok';
    const checks: Record<string, { status: string; message?: string }> = {};

    // Memory check
    const memUsage = process.memoryUsage();
    const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
    checks.memory = {
      status: heapUsedMB < 200 ? 'ok' : 'warning',
      message: \`Heap: \${heapUsedMB}MB\`,
    };
    if (heapUsedMB >= 200) status = 'degraded';${dbCheckCode}${redisCheckCode}

    const statusCode = status === 'ok' ? 200 : 503;
    return reply.status(statusCode).send({
      status,
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      checks,
    });
  });
}

export default healthRoutes;
`);
  }
};
