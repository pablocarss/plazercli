import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const twitterOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'TWITTER_API_KEY', value: '', category: 'Twitter OAuth', comment: 'Obtenha em https://developer.twitter.com' },
    { key: 'TWITTER_API_SECRET', value: '', category: 'Twitter OAuth' },
    { key: 'TWITTER_CALLBACK_URL', value: 'http://localhost:3001/api/auth/twitter/callback', category: 'Twitter OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'twitter.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-twitter';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TwitterStrategy extends PassportStrategy(Strategy, 'twitter') {
  constructor(configService: ConfigService) {
    super({
      consumerKey: configService.get<string>('TWITTER_API_KEY'),
      consumerSecret: configService.get<string>('TWITTER_API_SECRET'),
      callbackURL: configService.get<string>('TWITTER_CALLBACK_URL'),
      includeEmail: true,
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
      twitterId: profile.id,
      username: profile.username,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'twitter.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/twitter')
export class TwitterController {
  @Get()
  @UseGuards(AuthGuard('twitter'))
  async twitterAuth() {
    // Redireciona para o Twitter
  }

  @Get('callback')
  @UseGuards(AuthGuard('twitter'))
  async twitterCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Twitter user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'twitter.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as TwitterStrategy } from 'passport-twitter';

passport.use(
  new TwitterStrategy(
    {
      consumerKey: process.env.TWITTER_API_KEY || '',
      consumerSecret: process.env.TWITTER_API_SECRET || '',
      callbackURL: process.env.TWITTER_CALLBACK_URL || 'http://localhost:3001/api/auth/twitter/callback',
      includeEmail: true,
    },
    async (accessToken: string, refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        twitterId: profile.id,
        username: profile.username,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const twitterRouter = Router();

twitterRouter.get('/', passport.authenticate('twitter'));

twitterRouter.get(
  '/callback',
  passport.authenticate('twitter', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Twitter user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { twitterRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'twitter.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function twitterAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Twitter
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/twitter', async (request, reply) => {
    // Twitter OAuth 1.0a requer fluxo diferente
    // Considere usar Twitter OAuth 2.0 com PKCE para novos projetos
    const clientId = process.env.TWITTER_API_KEY;
    const redirectUri = process.env.TWITTER_CALLBACK_URL;
    const url = \`https://twitter.com/i/oauth2/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code&scope=tweet.read%20users.read%20offline.access\`;
    reply.redirect(url);
  });

  app.get('/api/auth/twitter/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Twitter OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-twitter'] = deps['passport-twitter'];
  devDependencies['@types/passport-twitter'] = deps['@types/passport-twitter'];
};
