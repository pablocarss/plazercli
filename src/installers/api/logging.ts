import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const loggingInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  envEntries.push({
    key: 'LOG_LEVEL',
    value: 'info',
    comment: 'trace | debug | info | warn | error | fatal',
    category: 'Logging',
  });

  if (config.backend === 'nestjs') {
    await installNestJSLogger(apiDir, dependencies);
  } else if (config.backend === 'express') {
    await installExpressLogger(apiDir, dependencies);
  } else {
    await installFastifyLogger(apiDir, dependencies);
  }
};

// ---------------------------------------------------------------------------
// NestJS – nestjs-pino with LoggerModule + lightweight wrapper service
// ---------------------------------------------------------------------------
async function installNestJSLogger(
  apiDir: string,
  dependencies: Record<string, string>,
) {
  const loggerDir = path.join(apiDir, 'src', 'common', 'logger');
  await ensureDir(loggerDir);

  // ── logger.module.ts ────────────────────────────────────────────────────
  await writeFile(path.join(loggerDir, 'logger.module.ts'), `import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppLoggerService } from './logger.service';

@Module({
  imports: [
    PinoLoggerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => {
        const isProduction = configService.get('NODE_ENV') === 'production';

        return {
          pinoHttp: {
            level: configService.get('LOG_LEVEL', 'info'),

            // Generate a unique request ID for correlation across services
            genReqId: (req: any) =>
              req.headers['x-request-id'] ??
              crypto.randomUUID(),

            // Redact sensitive headers from log output
            redact: {
              paths: [
                'req.headers.authorization',
                'req.headers.cookie',
              ],
              censor: '[REDACTED]',
            },

            // Serializers – keep logs lean
            serializers: {
              req: (req: any) => ({
                id: req.id,
                method: req.method,
                url: req.url,
                query: req.query,
                remoteAddress: req.remoteAddress,
              }),
              res: (res: any) => ({
                statusCode: res.statusCode,
              }),
            },

            transport: isProduction
              ? undefined // JSON to stdout – consumed by log aggregators
              : {
                  target: 'pino-pretty',
                  options: {
                    colorize: true,
                    translateTime: 'SYS:HH:MM:ss.l',
                    ignore: 'pid,hostname',
                    singleLine: false,
                  },
                },
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [AppLoggerService],
  exports: [PinoLoggerModule, AppLoggerService],
})
export class AppLoggerModule {}
`);

  // ── logger.service.ts ───────────────────────────────────────────────────
  await writeFile(path.join(loggerDir, 'logger.service.ts'), `import { Injectable } from '@nestjs/common';
import { PinoLogger, InjectPinoLogger } from 'nestjs-pino';

/**
 * Thin wrapper around PinoLogger that provides a stable application-level
 * logging interface.  Inject this service where you need structured logging
 * with automatic request-id correlation (when called within an HTTP context).
 *
 * Usage:
 *   constructor(private readonly logger: AppLoggerService) {}
 *   this.logger.info({ orderId: '123' }, 'Order created');
 */
@Injectable()
export class AppLoggerService {
  constructor(
    @InjectPinoLogger(AppLoggerService.name)
    private readonly logger: PinoLogger,
  ) {}

  trace(obj: object, msg?: string): void;
  trace(msg: string): void;
  trace(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.trace(objOrMsg);
    } else {
      this.logger.trace(objOrMsg, msg);
    }
  }

  debug(obj: object, msg?: string): void;
  debug(msg: string): void;
  debug(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.debug(objOrMsg);
    } else {
      this.logger.debug(objOrMsg, msg);
    }
  }

  info(obj: object, msg?: string): void;
  info(msg: string): void;
  info(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.info(objOrMsg);
    } else {
      this.logger.info(objOrMsg, msg);
    }
  }

  warn(obj: object, msg?: string): void;
  warn(msg: string): void;
  warn(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.warn(objOrMsg);
    } else {
      this.logger.warn(objOrMsg, msg);
    }
  }

  error(obj: object, msg?: string): void;
  error(msg: string): void;
  error(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.error(objOrMsg);
    } else {
      this.logger.error(objOrMsg, msg);
    }
  }

  fatal(obj: object, msg?: string): void;
  fatal(msg: string): void;
  fatal(objOrMsg: object | string, msg?: string): void {
    if (typeof objOrMsg === 'string') {
      this.logger.fatal(objOrMsg);
    } else {
      this.logger.fatal(objOrMsg, msg);
    }
  }

  /** Create a child logger with persistent bindings (e.g. { module: 'billing' }) */
  child(bindings: Record<string, unknown>): AppLoggerService {
    // PinoLogger.assign merges bindings into the current context.
    // For a true child you can also use the raw pino instance.
    this.logger.assign(bindings);
    return this;
  }
}
`);

  dependencies['nestjs-pino'] = deps['nestjs-pino'];
  dependencies['pino'] = deps.pino;
  dependencies['pino-pretty'] = deps['pino-pretty'];
  dependencies['pino-http'] = deps['pino-http'];
}

// ---------------------------------------------------------------------------
// Express – pino-http middleware with request-id correlation
// ---------------------------------------------------------------------------
async function installExpressLogger(
  apiDir: string,
  dependencies: Record<string, string>,
) {
  const middlewareDir = path.join(apiDir, 'src', 'middlewares');
  await ensureDir(middlewareDir);

  await writeFile(path.join(middlewareDir, 'logger.ts'), `import pino from 'pino';
import pinoHttp from 'pino-http';
import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

// ── Base pino instance ─────────────────────────────────────────────────────
const isProduction = process.env.NODE_ENV === 'production';

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  ...(isProduction
    ? {} // JSON to stdout – ready for ELK / Datadog / CloudWatch
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss.l',
            ignore: 'pid,hostname',
            singleLine: false,
          },
        },
      }),
});

// ── HTTP middleware ─────────────────────────────────────────────────────────
export const httpLogger = pinoHttp({
  logger,

  // Propagate or generate a request ID for end-to-end correlation
  genReqId: (req: any) =>
    (req.headers['x-request-id'] as string) ?? crypto.randomUUID(),

  // Custom log level based on response status code
  customLogLevel: (_req: any, res: any, err: any) => {
    if (res.statusCode >= 500 || err) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },

  // Add response-time to the log entry automatically
  customSuccessMessage: (req: any, res: any) => {
    return \`\${req.method} \${req.url} completed with \${res.statusCode}\`;
  },

  customErrorMessage: (req: any, _res: any, err: any) => {
    return \`\${req.method} \${req.url} errored: \${err.message}\`;
  },

  // Redact sensitive headers
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
    ],
    censor: '[REDACTED]',
  },

  // Keep serialized objects lean
  serializers: {
    req: (req: any) => ({
      id: req.id,
      method: req.method,
      url: req.url,
      query: req.query,
      remoteAddress: req.remoteAddress,
    }),
    res: (res: any) => ({
      statusCode: res.statusCode,
    }),
  },
});

/**
 * Express middleware that attaches the request ID to the response header
 * so clients and upstream services can use it for correlation.
 *
 * Usage:
 *   app.use(requestIdMiddleware);
 *   app.use(httpLogger);
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  const requestId = (req.headers['x-request-id'] as string) || crypto.randomUUID();
  req.headers['x-request-id'] = requestId;
  res.setHeader('x-request-id', requestId);
  next();
}
`);

  dependencies['pino'] = deps.pino;
  dependencies['pino-pretty'] = deps['pino-pretty'];
  dependencies['pino-http'] = deps['pino-http'];
}

// ---------------------------------------------------------------------------
// Fastify – pino config object for the Fastify constructor
// ---------------------------------------------------------------------------
async function installFastifyLogger(
  apiDir: string,
  dependencies: Record<string, string>,
) {
  const configDir = path.join(apiDir, 'src', 'config');
  await ensureDir(configDir);

  await writeFile(path.join(configDir, 'logger.ts'), `import type { FastifyServerOptions } from 'fastify';
import crypto from 'crypto';

/**
 * Pino logger configuration for the Fastify constructor.
 *
 * Fastify uses pino natively – no extra middleware needed.
 * Pass this to the Fastify factory:
 *
 *   import Fastify from 'fastify';
 *   import { loggerConfig } from './config/logger.js';
 *
 *   const app = Fastify({ ...loggerConfig });
 */

const isProduction = process.env.NODE_ENV === 'production';

export const loggerConfig: Pick<FastifyServerOptions, 'logger' | 'genReqId' | 'requestIdHeader'> = {
  // Tell Fastify which header carries an upstream request ID
  requestIdHeader: 'x-request-id',

  // Generate a UUID when no upstream ID is present
  genReqId: (req) =>
    (req.headers['x-request-id'] as string) ?? crypto.randomUUID(),

  logger: {
    level: process.env.LOG_LEVEL || 'info',

    // Redact sensitive headers
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
      ],
      censor: '[REDACTED]',
    },

    // Lean serializers
    serializers: {
      req: (req: any) => ({
        id: req.id,
        method: req.method,
        url: req.url,
        query: req.query,
        remoteAddress: req.ip,
      }),
      res: (res: any) => ({
        statusCode: res.statusCode,
      }),
    },

    // Pretty-print in development, structured JSON in production
    ...(isProduction
      ? {}
      : {
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:HH:MM:ss.l',
              ignore: 'pid,hostname',
              singleLine: false,
            },
          },
        }),
  },
};
`);

  dependencies['pino'] = deps.pino;
  dependencies['pino-pretty'] = deps['pino-pretty'];
}
