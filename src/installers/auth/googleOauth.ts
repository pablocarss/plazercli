import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const googleOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'GOOGLE_CLIENT_ID', value: '', category: 'Google OAuth', comment: 'Obtenha em https://console.cloud.google.com' },
    { key: 'GOOGLE_CLIENT_SECRET', value: '', category: 'Google OAuth' },
    { key: 'GOOGLE_CALLBACK_URL', value: 'http://localhost:3001/api/auth/google/callback', category: 'Google OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'google.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, VerifyCallback, Profile } from 'passport-google-oauth20';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('GOOGLE_CLIENT_ID'),
      clientSecret: configService.get<string>('GOOGLE_CLIENT_SECRET'),
      callbackURL: configService.get<string>('GOOGLE_CALLBACK_URL'),
      scope: ['email', 'profile'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: Profile,
    done: VerifyCallback,
  ) {
    const user = {
      email: profile.emails?.[0]?.value,
      name: profile.displayName,
      googleId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'google.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/google')
export class GoogleController {
  @Get()
  @UseGuards(AuthGuard('google'))
  async googleAuth() {
    // Redireciona para o Google
  }

  @Get('callback')
  @UseGuards(AuthGuard('google'))
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Google user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'google.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback',
    },
    async (accessToken, refreshToken, profile, done) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        googleId: profile.id,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const googleRouter = Router();

googleRouter.get('/', passport.authenticate('google', { scope: ['profile', 'email'] }));

googleRouter.get(
  '/callback',
  passport.authenticate('google', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Google user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { googleRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'google.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function googleAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Google
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/google', async (request, reply) => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const redirectUri = process.env.GOOGLE_CALLBACK_URL;
    const url = \`https://accounts.google.com/o/oauth2/v2/auth?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code&scope=email profile\`;
    reply.redirect(url);
  });

  app.get('/api/auth/google/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Google OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-google-oauth20'] = deps['passport-google-oauth20'];
  devDependencies['@types/passport-google-oauth20'] = deps['@types/passport-google-oauth20'];
};
