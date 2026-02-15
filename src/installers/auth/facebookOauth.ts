import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const facebookOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'FACEBOOK_APP_ID', value: '', category: 'Facebook OAuth', comment: 'Obtenha em https://developers.facebook.com' },
    { key: 'FACEBOOK_APP_SECRET', value: '', category: 'Facebook OAuth' },
    { key: 'FACEBOOK_CALLBACK_URL', value: 'http://localhost:3001/api/auth/facebook/callback', category: 'Facebook OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'facebook.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-facebook';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FacebookStrategy extends PassportStrategy(Strategy, 'facebook') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('FACEBOOK_APP_ID'),
      clientSecret: configService.get<string>('FACEBOOK_APP_SECRET'),
      callbackURL: configService.get<string>('FACEBOOK_CALLBACK_URL'),
      profileFields: ['id', 'emails', 'name', 'displayName', 'photos'],
      scope: ['email'],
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
      facebookId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'facebook.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/facebook')
export class FacebookController {
  @Get()
  @UseGuards(AuthGuard('facebook'))
  async facebookAuth() {
    // Redireciona para o Facebook
  }

  @Get('callback')
  @UseGuards(AuthGuard('facebook'))
  async facebookCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Facebook user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'facebook.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as FacebookStrategy } from 'passport-facebook';

passport.use(
  new FacebookStrategy(
    {
      clientID: process.env.FACEBOOK_APP_ID || '',
      clientSecret: process.env.FACEBOOK_APP_SECRET || '',
      callbackURL: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:3001/api/auth/facebook/callback',
      profileFields: ['id', 'emails', 'name', 'displayName', 'photos'],
    },
    async (accessToken: string, refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        facebookId: profile.id,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const facebookRouter = Router();

facebookRouter.get('/', passport.authenticate('facebook', { scope: ['email'] }));

facebookRouter.get(
  '/callback',
  passport.authenticate('facebook', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Facebook user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { facebookRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'facebook.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function facebookAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Facebook
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/facebook', async (request, reply) => {
    const clientId = process.env.FACEBOOK_APP_ID;
    const redirectUri = process.env.FACEBOOK_CALLBACK_URL;
    const url = \`https://www.facebook.com/v18.0/dialog/oauth?client_id=\${clientId}&redirect_uri=\${redirectUri}&scope=email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/facebook/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Facebook OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-facebook'] = deps['passport-facebook'];
  devDependencies['@types/passport-facebook'] = deps['@types/passport-facebook'];
};
