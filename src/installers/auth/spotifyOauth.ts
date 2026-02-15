import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const spotifyOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'SPOTIFY_CLIENT_ID', value: '', category: 'Spotify OAuth', comment: 'Obtenha em https://developer.spotify.com/dashboard' },
    { key: 'SPOTIFY_CLIENT_SECRET', value: '', category: 'Spotify OAuth' },
    { key: 'SPOTIFY_CALLBACK_URL', value: 'http://localhost:3001/api/auth/spotify/callback', category: 'Spotify OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'spotify.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-spotify';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SpotifyStrategy extends PassportStrategy(Strategy, 'spotify') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('SPOTIFY_CLIENT_ID'),
      clientSecret: configService.get<string>('SPOTIFY_CLIENT_SECRET'),
      callbackURL: configService.get<string>('SPOTIFY_CALLBACK_URL'),
      scope: ['user-read-email', 'user-read-private'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    expires_in: number,
    profile: any,
    done: (err: any, user?: any) => void,
  ) {
    const user = {
      email: profile.emails?.[0]?.value,
      name: profile.displayName,
      spotifyId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'spotify.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/spotify')
export class SpotifyController {
  @Get()
  @UseGuards(AuthGuard('spotify'))
  async spotifyAuth() {
    // Redireciona para o Spotify
  }

  @Get('callback')
  @UseGuards(AuthGuard('spotify'))
  async spotifyCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Spotify user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'spotify.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as SpotifyStrategy } from 'passport-spotify';

passport.use(
  new SpotifyStrategy(
    {
      clientID: process.env.SPOTIFY_CLIENT_ID || '',
      clientSecret: process.env.SPOTIFY_CLIENT_SECRET || '',
      callbackURL: process.env.SPOTIFY_CALLBACK_URL || 'http://localhost:3001/api/auth/spotify/callback',
    },
    async (accessToken: string, refreshToken: string, expires_in: number, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        spotifyId: profile.id,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const spotifyRouter = Router();

spotifyRouter.get('/', passport.authenticate('spotify', { scope: ['user-read-email', 'user-read-private'] }));

spotifyRouter.get(
  '/callback',
  passport.authenticate('spotify', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Spotify user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { spotifyRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'spotify.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function spotifyAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Spotify
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/spotify', async (request, reply) => {
    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const redirectUri = process.env.SPOTIFY_CALLBACK_URL;
    const url = \`https://accounts.spotify.com/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code&scope=user-read-email%20user-read-private\`;
    reply.redirect(url);
  });

  app.get('/api/auth/spotify/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Spotify OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-spotify'] = deps['passport-spotify'];
};
