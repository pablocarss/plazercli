import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const trpcInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'trpc'));

  if (config.backend === 'nestjs') {
    // ── NestJS: tRPC router, context, and module ──

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.ts'), `import { initTRPC } from '@trpc/server';
import superjson from 'superjson';

/**
 * Context criado para cada request tRPC.
 * Adicione dados como usuario autenticado, prisma client, etc.
 */
export interface Context {
  // TODO: Adicione propriedades de contexto (ex: user, prisma)
}

export function createContext(): Context {
  return {};
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.router.ts'), `import { z } from 'zod';
import { router, publicProcedure } from './trpc.js';

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string().optional() }))
    .query(({ input }) => {
      return {
        greeting: \`Olá \${input.name ?? 'mundo'}!\`,
      };
    }),

  getUser: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => {
      // TODO: Buscar usuario no banco de dados
      return {
        id: input.id,
        name: 'Usuário Exemplo',
        email: 'usuario@exemplo.com',
      };
    }),
});

export type AppRouter = typeof appRouter;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.module.ts'), `import { Module } from '@nestjs/common';
import { TRPCController } from './trpc.controller';

/**
 * Módulo NestJS que expõe as rotas tRPC via /trpc.
 * Importe este módulo no AppModule para habilitar tRPC.
 */
@Module({
  controllers: [TRPCController],
})
export class TRPCModule {}
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.controller.ts'), `import { All, Controller, Req, Res } from '@nestjs/common';
import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import type { Request, Response } from 'express';
import { appRouter } from './trpc.router.js';
import { createContext } from './trpc.js';

@Controller('trpc')
export class TRPCController {
  @All('*')
  async handler(@Req() req: Request, @Res() res: Response) {
    const url = new URL(req.url, \`http://\${req.headers.host}\`);

    const response = await fetchRequestHandler({
      endpoint: '/trpc',
      req: new globalThis.Request(url, {
        method: req.method,
        headers: req.headers as any,
        body: req.method !== 'GET' && req.method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
      }),
      router: appRouter,
      createContext,
    });

    res.status(response.status);
    response.headers.forEach((value, key) => res.setHeader(key, value));
    const body = await response.text();
    res.send(body);
  }
}
`);

  } else if (config.backend === 'express') {
    // ── Express: tRPC router, context, initialization ──

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.ts'), `import { initTRPC } from '@trpc/server';
import type { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import superjson from 'superjson';

/**
 * Context criado para cada request tRPC.
 * O req e res do Express ficam disponíveis para uso nas procedures.
 */
export interface Context {
  req: CreateExpressContextOptions['req'];
  res: CreateExpressContextOptions['res'];
}

export function createContext({ req, res }: CreateExpressContextOptions): Context {
  return { req, res };
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'router.ts'), `import { z } from 'zod';
import { router, publicProcedure } from './trpc.js';

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string().optional() }))
    .query(({ input }) => {
      return {
        greeting: \`Olá \${input.name ?? 'mundo'}!\`,
      };
    }),

  getUser: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => {
      // TODO: Buscar usuario no banco de dados
      return {
        id: input.id,
        name: 'Usuário Exemplo',
        email: 'usuario@exemplo.com',
      };
    }),
});

export type AppRouter = typeof appRouter;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'context.ts'), `/**
 * Re-exporta o contexto para facilitar importações.
 * Use: import { createContext } from './trpc/context.js';
 */
export { createContext, type Context } from './trpc.js';
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'index.ts'), `import express from 'express';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { appRouter } from './router.js';
import { createContext } from './trpc.js';

/**
 * Cria o middleware Express para tRPC.
 *
 * Uso no app principal:
 *   import { trpcMiddleware } from './trpc/index.js';
 *   app.use('/trpc', trpcMiddleware);
 */
export const trpcMiddleware = createExpressMiddleware({
  router: appRouter,
  createContext,
});

export { appRouter, type AppRouter } from './router.js';
`);

  } else {
    // ── Fastify: tRPC router, context, initialization ──

    await writeFile(path.join(apiDir, 'src', 'trpc', 'trpc.ts'), `import { initTRPC } from '@trpc/server';
import type { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import superjson from 'superjson';

/**
 * Context criado para cada request tRPC.
 * O req e reply do Fastify ficam disponíveis para uso nas procedures.
 */
export interface Context {
  req: CreateFastifyContextOptions['req'];
  res: CreateFastifyContextOptions['res'];
}

export function createContext({ req, res }: CreateFastifyContextOptions): Context {
  return { req, res };
}

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'router.ts'), `import { z } from 'zod';
import { router, publicProcedure } from './trpc.js';

export const appRouter = router({
  hello: publicProcedure
    .input(z.object({ name: z.string().optional() }))
    .query(({ input }) => {
      return {
        greeting: \`Olá \${input.name ?? 'mundo'}!\`,
      };
    }),

  getUser: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => {
      // TODO: Buscar usuario no banco de dados
      return {
        id: input.id,
        name: 'Usuário Exemplo',
        email: 'usuario@exemplo.com',
      };
    }),
});

export type AppRouter = typeof appRouter;
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'context.ts'), `/**
 * Re-exporta o contexto para facilitar importações.
 * Use: import { createContext } from './trpc/context.js';
 */
export { createContext, type Context } from './trpc.js';
`);

    await writeFile(path.join(apiDir, 'src', 'trpc', 'index.ts'), `import type { FastifyInstance } from 'fastify';
import { fastifyTRPCPlugin } from '@trpc/server/adapters/fastify';
import { appRouter } from './router.js';
import { createContext } from './trpc.js';

/**
 * Registra o plugin tRPC no Fastify.
 *
 * Uso:
 *   import { registerTRPC } from './trpc/index.js';
 *   await registerTRPC(app);
 */
export async function registerTRPC(app: FastifyInstance) {
  await app.register(fastifyTRPCPlugin, {
    prefix: '/trpc',
    trpcOptions: {
      router: appRouter,
      createContext,
    },
  });
}

export { appRouter, type AppRouter } from './router.js';
`);
  }

  // ── README com instrucoes para adicionar procedures ──
  await writeFile(path.join(apiDir, 'src', 'trpc', 'README.md'), `# tRPC

Este diretório contém a configuração do tRPC para o seu projeto.

## Estrutura

- \`trpc.ts\` - Inicialização do tRPC (router, procedure, context)
- \`router.ts\` / \`trpc.router.ts\` - Definição das procedures (appRouter)
- \`context.ts\` - Contexto compartilhado entre procedures

## Como adicionar novas procedures

1. Abra o arquivo de router (\`router.ts\` ou \`trpc.router.ts\`)
2. Adicione uma nova procedure ao \`appRouter\`:

\`\`\`typescript
import { z } from 'zod';
import { router, publicProcedure } from './trpc.js';

export const appRouter = router({
  // Procedures existentes...

  // Query - leitura de dados
  listPosts: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      // Buscar posts no banco
      return [];
    }),

  // Mutation - escrita de dados
  createPost: publicProcedure
    .input(z.object({
      title: z.string().min(1),
      content: z.string(),
    }))
    .mutation(async ({ input }) => {
      // Criar post no banco
      return { id: '1', ...input };
    }),
});
\`\`\`

## Criando procedures protegidas

Para criar procedures que requerem autenticação, crie um middleware:

\`\`\`typescript
import { TRPCError } from '@trpc/server';
import { middleware, publicProcedure } from './trpc.js';

const isAuthed = middleware(async ({ ctx, next }) => {
  // Verifique autenticação no contexto
  // if (!ctx.user) throw new TRPCError({ code: 'UNAUTHORIZED' });
  return next({ ctx });
});

export const protectedProcedure = publicProcedure.use(isAuthed);
\`\`\`

## Consumindo no frontend

Instale os pacotes do cliente:

\`\`\`bash
npm install @trpc/client @trpc/react-query @tanstack/react-query superjson
\`\`\`

Configure o cliente apontando para o endpoint \`/trpc\` do seu backend.
`);

  dependencies['@trpc/server'] = deps['@trpc/server'];
  dependencies['superjson'] = deps.superjson;
};
