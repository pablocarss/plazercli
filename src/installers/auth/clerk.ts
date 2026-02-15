import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const clerkInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'CLERK_SECRET_KEY', value: '', category: 'Clerk', comment: 'Obtenha em https://dashboard.clerk.com' },
    { key: 'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY', value: '', category: 'Clerk' },
    { key: 'CLERK_WEBHOOK_SECRET', value: '', category: 'Clerk' },
  );

  if (config.backend === 'nestjs') {
    // ── NestJS: Guard que valida session tokens do Clerk ──

    await writeFile(path.join(apiDir, 'src', 'auth', 'clerk.guard.ts'), `import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createClerkClient } from '@clerk/express';

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

/**
 * Guard NestJS que valida session tokens do Clerk.
 *
 * Uso:
 *   @UseGuards(ClerkAuthGuard)
 *   @Get('profile')
 *   getProfile(@Req() req: Request) {
 *     const userId = (req as any).auth.userId;
 *   }
 */
@Injectable()
export class ClerkAuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token não fornecido');
    }

    const token = authHeader.split(' ')[1];

    try {
      const payload = await clerkClient.verifyToken(token);
      request.auth = {
        userId: payload.sub,
        sessionId: payload.sid,
        claims: payload,
      };
      return true;
    } catch {
      throw new UnauthorizedException('Token Clerk inválido');
    }
  }
}
`);

  } else if (config.backend === 'express') {
    // ── Express: Middleware usando @clerk/express ──

    await writeFile(path.join(apiDir, 'src', 'auth', 'clerk.middleware.ts'), `import { clerkMiddleware, requireAuth, getAuth } from '@clerk/express';
import type { Request, Response, NextFunction } from 'express';

/**
 * Middleware do Clerk para Express.
 *
 * Uso no app principal:
 *   import { clerkAuth, requireClerkAuth } from './auth/clerk.middleware.js';
 *
 *   // Adicionar em todas as rotas (popula req.auth se houver sessão)
 *   app.use(clerkAuth);
 *
 *   // Proteger rotas específicas
 *   app.get('/api/profile', requireClerkAuth, (req, res) => {
 *     const { userId } = getAuth(req);
 *     res.json({ userId });
 *   });
 */

export const clerkAuth = clerkMiddleware();

export const requireClerkAuth = requireAuth();

export { getAuth };
`);

  } else {
    // ── Fastify: Verificação manual de token via Clerk SDK ──

    await writeFile(path.join(apiDir, 'src', 'auth', 'clerk.middleware.ts'), `import type { FastifyRequest, FastifyReply } from 'fastify';
import { createClerkClient } from '@clerk/express';

const clerkClient = createClerkClient({
  secretKey: process.env.CLERK_SECRET_KEY,
});

/**
 * Hook Fastify para validar session tokens do Clerk.
 *
 * Uso:
 *   app.addHook('preHandler', clerkAuthHook);
 *
 *   // Ou em rotas específicas:
 *   app.get('/api/profile', { preHandler: clerkAuthHook }, async (request) => {
 *     const userId = (request as any).auth.userId;
 *     return { userId };
 *   });
 */
export async function clerkAuthHook(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Token não fornecido' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = await clerkClient.verifyToken(token);
    (request as any).auth = {
      userId: payload.sub,
      sessionId: payload.sid,
      claims: payload,
    };
  } catch {
    return reply.status(401).send({ error: 'Token Clerk inválido' });
  }
}
`);
  }

  dependencies['@clerk/express'] = deps['@clerk/express'];
};
