import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const linkedinOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'LINKEDIN_CLIENT_ID', value: '', category: 'LinkedIn OAuth', comment: 'Obtenha em https://www.linkedin.com/developers' },
    { key: 'LINKEDIN_CLIENT_SECRET', value: '', category: 'LinkedIn OAuth' },
    { key: 'LINKEDIN_CALLBACK_URL', value: 'http://localhost:3001/api/auth/linkedin/callback', category: 'LinkedIn OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'linkedin.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-linkedin-oauth2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LinkedInStrategy extends PassportStrategy(Strategy, 'linkedin') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('LINKEDIN_CLIENT_ID'),
      clientSecret: configService.get<string>('LINKEDIN_CLIENT_SECRET'),
      callbackURL: configService.get<string>('LINKEDIN_CALLBACK_URL'),
      scope: ['openid', 'profile', 'email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: (err: any, user?: any) => void,
  ) {
    const user = {
      email: profile.emails?.[0]?.value,
      name: profile.displayName,
      linkedinId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'linkedin.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/linkedin')
export class LinkedInController {
  @Get()
  @UseGuards(AuthGuard('linkedin'))
  async linkedinAuth() {
    // Redireciona para o LinkedIn
  }

  @Get('callback')
  @UseGuards(AuthGuard('linkedin'))
  async linkedinCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('LinkedIn user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'linkedin.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';

passport.use(
  new LinkedInStrategy(
    {
      clientID: process.env.LINKEDIN_CLIENT_ID || '',
      clientSecret: process.env.LINKEDIN_CLIENT_SECRET || '',
      callbackURL: process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:3001/api/auth/linkedin/callback',
      scope: ['openid', 'profile', 'email'],
    },
    async (accessToken: string, refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        linkedinId: profile.id,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const linkedinRouter = Router();

linkedinRouter.get('/', passport.authenticate('linkedin'));

linkedinRouter.get(
  '/callback',
  passport.authenticate('linkedin', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('LinkedIn user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { linkedinRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'linkedin.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function linkedinAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para LinkedIn
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/linkedin', async (request, reply) => {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const redirectUri = process.env.LINKEDIN_CALLBACK_URL;
    const url = \`https://www.linkedin.com/oauth/v2/authorization?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code&scope=openid%20profile%20email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/linkedin/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'LinkedIn OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-linkedin-oauth2'] = deps['passport-linkedin-oauth2'];
};
