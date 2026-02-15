import path from 'path';
import type { InstallerFn } from '../types/installers.js';
import { ensureDir, writeFile } from '../helpers/filesystem.js';

export const multiTenantInstaller: InstallerFn = async (opts) => {
  const { config, apiDir } = opts;

  await ensureDir(path.join(apiDir, 'src', 'tenant'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'tenant', 'tenant.middleware.ts'), `import { Injectable, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    // Extrair tenant do header, subdomain ou path
    const tenantId = req.headers['x-tenant-id'] as string
      || this.extractFromSubdomain(req)
      || 'default';

    (req as any).tenantId = tenantId;
    next();
  }

  private extractFromSubdomain(req: Request): string | null {
    const host = req.hostname;
    const parts = host.split('.');
    if (parts.length >= 3) {
      return parts[0]; // subdomain como tenant
    }
    return null;
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'tenant', 'tenant.decorator.ts'), `import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const TenantId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request.tenantId || 'default';
  },
);
`);

    await writeFile(path.join(apiDir, 'src', 'tenant', 'tenant.module.ts'), `import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { TenantMiddleware } from './tenant.middleware';

@Module({})
export class TenantModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes('*');
  }
}
`);
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'tenant', 'tenant.middleware.ts'), `import type { Request, Response, NextFunction } from 'express';

export function tenantMiddleware(req: Request, _res: Response, next: NextFunction) {
  const tenantId = req.headers['x-tenant-id'] as string
    || extractFromSubdomain(req)
    || 'default';

  (req as any).tenantId = tenantId;
  next();
}

function extractFromSubdomain(req: Request): string | null {
  const host = req.hostname;
  const parts = host.split('.');
  if (parts.length >= 3) {
    return parts[0];
  }
  return null;
}
`);
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'tenant', 'tenant.plugin.ts'), `import type { FastifyInstance, FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';

declare module 'fastify' {
  interface FastifyRequest {
    tenantId: string;
  }
}

async function tenantPlugin(app: FastifyInstance) {
  app.decorateRequest('tenantId', 'default');

  app.addHook('onRequest', async (request: FastifyRequest) => {
    const tenantId = (request.headers['x-tenant-id'] as string)
      || extractFromSubdomain(request)
      || 'default';

    request.tenantId = tenantId;
  });
}

function extractFromSubdomain(request: FastifyRequest): string | null {
  const host = request.hostname;
  const parts = host.split('.');
  if (parts.length >= 3) {
    return parts[0];
  }
  return null;
}

export default fp(tenantPlugin, { name: 'tenant' });
`);
  }
};
