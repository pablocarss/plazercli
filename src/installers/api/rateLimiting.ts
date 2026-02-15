import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const rateLimitingInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  envEntries.push(
    { key: 'RATE_LIMIT_MAX', value: '100', category: 'Rate Limiting' },
    { key: 'RATE_LIMIT_WINDOW_MS', value: '60000', category: 'Rate Limiting' },
  );

  if (config.backend === 'nestjs') {
    await ensureDir(path.join(apiDir, 'src', 'common', 'throttle'));

    await writeFile(path.join(apiDir, 'src', 'common', 'throttle', 'throttle.module.ts'), `import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';

/**
 * Global rate-limiting module using @nestjs/throttler.
 *
 * Provides three throttle presets:
 *  - short  : burst protection   (10 req / 10s)
 *  - medium : general API limit  (RATE_LIMIT_MAX req / RATE_LIMIT_WINDOW_MS)
 *  - long   : sustained ceiling  (200 req / 600s)
 *
 * The ThrottlerGuard is registered globally via APP_GUARD, so every
 * route is protected by default.  To skip throttling on a specific
 * handler or controller, use the @SkipThrottle() decorator.
 * To override limits per-route, use @Throttle({ default: { limit, ttl } }).
 */
@Module({
  imports: [
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        throttlers: [
          {
            name: 'short',
            ttl: 10_000,
            limit: 10,
          },
          {
            name: 'medium',
            ttl: configService.get<number>('RATE_LIMIT_WINDOW_MS', 60_000),
            limit: configService.get<number>('RATE_LIMIT_MAX', 100),
          },
          {
            name: 'long',
            ttl: 600_000,
            limit: 200,
          },
        ],
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class ThrottleModule {}
`);

    dependencies['@nestjs/throttler'] = deps['@nestjs/throttler'];
  } else if (config.backend === 'express') {
    await ensureDir(path.join(apiDir, 'src', 'middlewares'));

    await writeFile(path.join(apiDir, 'src', 'middlewares', 'rateLimiter.ts'), `import rateLimit, { type Options } from 'express-rate-limit';

/**
 * Default rate limiter for general API routes.
 *
 * Uses RATE_LIMIT_MAX and RATE_LIMIT_WINDOW_MS env vars with sensible
 * SaaS defaults (100 requests per 60 seconds).
 *
 * Usage:
 *   app.use('/api', defaultLimiter);
 */
export const defaultLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many requests, please try again later.',
  },
});

/**
 * Strict limiter for sensitive endpoints (login, register, password reset).
 *
 * 10 requests per 15-minute window to mitigate brute-force attacks.
 *
 * Usage:
 *   app.use('/api/auth', strictLimiter);
 */
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'Too many attempts, please try again later.',
  },
});

/**
 * Factory to create a custom rate limiter with specific options.
 *
 * Usage:
 *   const uploadLimiter = createLimiter({ windowMs: 60_000, max: 5 });
 *   app.use('/api/upload', uploadLimiter);
 */
export function createLimiter(overrides: Partial<Options> = {}) {
  return rateLimit({
    windowMs: 60_000,
    max: 100,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: 'Too many requests, please try again later.',
    },
    ...overrides,
  });
}
`);

    dependencies['express-rate-limit'] = deps['express-rate-limit'];
  } else {
    // Fastify
    await ensureDir(path.join(apiDir, 'src', 'plugins'));

    await writeFile(path.join(apiDir, 'src', 'plugins', 'rateLimiter.ts'), `import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import rateLimit from '@fastify/rate-limit';

/**
 * Rate-limiting plugin for Fastify using @fastify/rate-limit.
 *
 * Registers a global rate limiter with sensible SaaS defaults.
 * Individual routes can override limits via route-level options:
 *
 *   app.get('/heavy', { config: { rateLimit: { max: 5, timeWindow: '1 minute' } } }, handler);
 *
 * To disable rate limiting on a specific route:
 *
 *   app.get('/health', { config: { rateLimit: false } }, handler);
 */
async function rateLimiterPlugin(app: FastifyInstance) {
  await app.register(rateLimit, {
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    timeWindow: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
    errorResponseBuilder: (_request, context) => ({
      statusCode: 429,
      error: 'Too Many Requests',
      message: 'Too many requests, please try again later.',
      retryAfter: context.after,
    }),
  });
}

export default fp(rateLimiterPlugin, {
  name: 'rate-limiter',
});
`);

    dependencies['@fastify/rate-limit'] = deps['@fastify/rate-limit'];
  }
};
