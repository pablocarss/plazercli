import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const sentryInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  const sentryDir = path.join(apiDir, 'src', 'infra', 'sentry');
  await ensureDir(sentryDir);

  envEntries.push(
    { key: 'SENTRY_DSN', value: '', category: 'Sentry', comment: 'Obtenha em https://sentry.io' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(sentryDir, 'sentry.interceptor.ts'), `import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import * as Sentry from '@sentry/node';

@Injectable()
export class SentryInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      tap({
        error: (exception) => {
          Sentry.captureException(exception);
        },
      }),
    );
  }
}
`);

    await writeFile(path.join(sentryDir, 'sentry.module.ts'), `import { Global, Module, OnModuleInit } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import * as Sentry from '@sentry/node';
import { SentryInterceptor } from './sentry.interceptor';

@Global()
@Module({
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: SentryInterceptor,
    },
  ],
})
export class SentryModule implements OnModuleInit {
  constructor(private configService: ConfigService) {}

  onModuleInit() {
    const dsn = this.configService.get<string>('SENTRY_DSN');

    if (dsn) {
      Sentry.init({
        dsn,
        environment: this.configService.get('NODE_ENV', 'development'),
        tracesSampleRate: 1.0,
      });
      console.log('Sentry inicializado');
    }
  }
}
`);
  } else if (config.backend === 'express') {
    await writeFile(path.join(sentryDir, 'sentry.ts'), `import * as Sentry from '@sentry/node';
import type { Request, Response, NextFunction } from 'express';

/**
 * Inicializa o Sentry. Chame esta funcao antes de registrar rotas.
 */
export function initSentry(): void {
  const dsn = process.env.SENTRY_DSN;

  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: 1.0,
    });
    console.log('Sentry inicializado');
  }
}

/**
 * Middleware de erro para Express.
 * Registre como o ultimo middleware de erro:
 *
 *   app.use(sentryErrorHandler);
 */
export function sentryErrorHandler(err: Error, _req: Request, _res: Response, next: NextFunction): void {
  Sentry.captureException(err);
  next(err);
}

export default { initSentry, sentryErrorHandler };
`);
  } else {
    await writeFile(path.join(sentryDir, 'sentry.ts'), `import * as Sentry from '@sentry/node';
import type { FastifyInstance } from 'fastify';

/**
 * Plugin Fastify para captura de erros com Sentry.
 *
 * Uso:
 *   import { sentryPlugin } from './infra/sentry/sentry.js';
 *   app.register(sentryPlugin);
 */
export async function sentryPlugin(app: FastifyInstance): Promise<void> {
  const dsn = process.env.SENTRY_DSN;

  if (dsn) {
    Sentry.init({
      dsn,
      environment: process.env.NODE_ENV || 'development',
      tracesSampleRate: 1.0,
    });
    console.log('Sentry inicializado');
  }

  app.addHook('onError', (_request, _reply, error, done) => {
    Sentry.captureException(error);
    done();
  });
}

export default sentryPlugin;
`);
  }

  dependencies['@sentry/node'] = deps['@sentry/node'];
};
