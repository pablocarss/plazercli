import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const magicLinkInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'MAGIC_LINK_EXPIRY_MINUTES', value: '15', category: 'Authentication' },
    { key: 'APP_URL', value: 'http://localhost:3000', category: 'Authentication', comment: 'URL do frontend para o magic link' },
  );

  const serviceContent = `import { nanoid } from 'nanoid';

interface MagicLinkToken {
  token: string;
  email: string;
  expiresAt: Date;
}

// Em producao, armazene no banco de dados ou Redis
const tokens = new Map<string, MagicLinkToken>();

const EXPIRY_MINUTES = Number(process.env.MAGIC_LINK_EXPIRY_MINUTES) || 15;
const APP_URL = process.env.APP_URL || 'http://localhost:3000';

export function generateMagicLink(email: string): { token: string; url: string } {
  const token = nanoid(32);
  const expiresAt = new Date(Date.now() + EXPIRY_MINUTES * 60 * 1000);

  tokens.set(token, { token, email, expiresAt });

  const url = \`\${APP_URL}/auth/verify?token=\${token}\`;
  return { token, url };
}

export function verifyMagicLinkToken(token: string): { valid: boolean; email?: string } {
  const entry = tokens.get(token);
  if (!entry) return { valid: false };
  if (entry.expiresAt < new Date()) {
    tokens.delete(token);
    return { valid: false };
  }
  tokens.delete(token);
  return { valid: true, email: entry.email };
}
`;

  await writeFile(path.join(apiDir, 'src', 'auth', 'magic-link.service.ts'), serviceContent);

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'magic-link.controller.ts'), `import { Controller, Post, Body, Get, Query, BadRequestException } from '@nestjs/common';
import { generateMagicLink, verifyMagicLinkToken } from './magic-link.service';

@Controller('auth/magic-link')
export class MagicLinkController {
  @Post('send')
  async sendMagicLink(@Body() body: { email: string }) {
    const { url } = generateMagicLink(body.email);
    // TODO: Enviar email com o magic link usando o email service
    console.log('Magic link:', url);
    return { message: 'Magic link enviado para o email' };
  }

  @Get('verify')
  async verify(@Query('token') token: string) {
    const result = verifyMagicLinkToken(token);
    if (!result.valid) {
      throw new BadRequestException('Token inválido ou expirado');
    }
    // TODO: Criar sessao/JWT para o usuario
    return { message: 'Login realizado', email: result.email };
  }
}
`);
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'magic-link.routes.ts'), `import { Router } from 'express';
import { generateMagicLink, verifyMagicLinkToken } from './magic-link.service.js';

const magicLinkRouter = Router();

magicLinkRouter.post('/send', async (req, res) => {
  const { email } = req.body;
  const { url } = generateMagicLink(email);
  // TODO: Enviar email com o magic link usando o email service
  console.log('Magic link:', url);
  res.json({ message: 'Magic link enviado para o email' });
});

magicLinkRouter.get('/verify', async (req, res) => {
  const token = req.query.token as string;
  const result = verifyMagicLinkToken(token);
  if (!result.valid) {
    return res.status(400).json({ error: 'Token inválido ou expirado' });
  }
  // TODO: Criar sessao/JWT para o usuario
  res.json({ message: 'Login realizado', email: result.email });
});

export { magicLinkRouter };
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'auth', 'magic-link.routes.ts'), `import type { FastifyInstance } from 'fastify';
import { generateMagicLink, verifyMagicLinkToken } from './magic-link.service.js';

export async function magicLinkRoutes(app: FastifyInstance) {
  app.post('/api/auth/magic-link/send', async (request) => {
    const { email } = request.body as { email: string };
    const { url } = generateMagicLink(email);
    // TODO: Enviar email com o magic link usando o email service
    console.log('Magic link:', url);
    return { message: 'Magic link enviado para o email' };
  });

  app.get('/api/auth/magic-link/verify', async (request, reply) => {
    const { token } = request.query as { token: string };
    const result = verifyMagicLinkToken(token);
    if (!result.valid) {
      return reply.status(400).send({ error: 'Token inválido ou expirado' });
    }
    // TODO: Criar sessao/JWT para o usuario
    return { message: 'Login realizado', email: result.email };
  });
}
`);
  }

  dependencies['nanoid'] = deps.nanoid;
};
