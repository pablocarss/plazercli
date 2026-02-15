import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const microsoftOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'MICROSOFT_CLIENT_ID', value: '', category: 'Microsoft OAuth', comment: 'Obtenha em https://portal.azure.com' },
    { key: 'MICROSOFT_CLIENT_SECRET', value: '', category: 'Microsoft OAuth' },
    { key: 'MICROSOFT_TENANT_ID', value: 'common', category: 'Microsoft OAuth' },
    { key: 'MICROSOFT_CALLBACK_URL', value: 'http://localhost:3001/api/auth/microsoft/callback', category: 'Microsoft OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'microsoft.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { OIDCStrategy } from 'passport-azure-ad';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class MicrosoftStrategy extends PassportStrategy(OIDCStrategy, 'microsoft') {
  constructor(configService: ConfigService) {
    super({
      identityMetadata: \`https://login.microsoftonline.com/\${configService.get<string>('MICROSOFT_TENANT_ID')}/v2.0/.well-known/openid-configuration\`,
      clientID: configService.get<string>('MICROSOFT_CLIENT_ID'),
      clientSecret: configService.get<string>('MICROSOFT_CLIENT_SECRET'),
      responseType: 'code',
      responseMode: 'query',
      redirectUrl: configService.get<string>('MICROSOFT_CALLBACK_URL'),
      allowHttpForRedirectUrl: true,
      scope: ['profile', 'email', 'openid'],
    });
  }

  async validate(
    iss: string,
    sub: string,
    profile: any,
    accessToken: string,
    refreshToken: string,
    done: (err: any, user?: any) => void,
  ) {
    const user = {
      email: profile._json?.email || profile.upn,
      name: profile.displayName,
      microsoftId: profile.oid,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'microsoft.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/microsoft')
export class MicrosoftController {
  @Get()
  @UseGuards(AuthGuard('microsoft'))
  async microsoftAuth() {
    // Redireciona para o Microsoft
  }

  @Get('callback')
  @UseGuards(AuthGuard('microsoft'))
  async microsoftCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Microsoft user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'microsoft.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { OIDCStrategy } from 'passport-azure-ad';

passport.use('microsoft',
  new OIDCStrategy(
    {
      identityMetadata: \`https://login.microsoftonline.com/\${process.env.MICROSOFT_TENANT_ID || 'common'}/v2.0/.well-known/openid-configuration\`,
      clientID: process.env.MICROSOFT_CLIENT_ID || '',
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET || '',
      responseType: 'code',
      responseMode: 'query',
      redirectUrl: process.env.MICROSOFT_CALLBACK_URL || 'http://localhost:3001/api/auth/microsoft/callback',
      allowHttpForRedirectUrl: true,
      scope: ['profile', 'email', 'openid'],
    },
    async (iss: string, sub: string, profile: any, accessToken: string, refreshToken: string, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile._json?.email || profile.upn,
        name: profile.displayName,
        microsoftId: profile.oid,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const microsoftRouter = Router();

microsoftRouter.get('/', passport.authenticate('microsoft', { scope: ['profile', 'email', 'openid'] }));

microsoftRouter.get(
  '/callback',
  passport.authenticate('microsoft', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Microsoft user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { microsoftRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'microsoft.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function microsoftAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Microsoft
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/microsoft', async (request, reply) => {
    const clientId = process.env.MICROSOFT_CLIENT_ID;
    const tenantId = process.env.MICROSOFT_TENANT_ID || 'common';
    const redirectUri = process.env.MICROSOFT_CALLBACK_URL;
    const url = \`https://login.microsoftonline.com/\${tenantId}/oauth2/v2.0/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code&scope=openid+profile+email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/microsoft/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Microsoft OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-azure-ad'] = deps['passport-azure-ad'];
};
