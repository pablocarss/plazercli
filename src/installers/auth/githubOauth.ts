import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const githubOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'GITHUB_CLIENT_ID', value: '', category: 'GitHub OAuth', comment: 'Obtenha em https://github.com/settings/developers' },
    { key: 'GITHUB_CLIENT_SECRET', value: '', category: 'GitHub OAuth' },
    { key: 'GITHUB_CALLBACK_URL', value: 'http://localhost:3001/api/auth/github/callback', category: 'GitHub OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'github.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class GitHubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('GITHUB_CLIENT_ID'),
      clientSecret: configService.get<string>('GITHUB_CLIENT_SECRET'),
      callbackURL: configService.get<string>('GITHUB_CALLBACK_URL'),
      scope: ['user:email'],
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
      githubId: profile.id,
      avatar: profile.photos?.[0]?.value,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'github.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/github')
export class GitHubController {
  @Get()
  @UseGuards(AuthGuard('github'))
  async githubAuth() {
    // Redireciona para o GitHub
  }

  @Get('callback')
  @UseGuards(AuthGuard('github'))
  async githubCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('GitHub user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'github.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';

passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID || '',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
      callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:3001/api/auth/github/callback',
    },
    async (accessToken: string, refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.emails?.[0]?.value,
        name: profile.displayName,
        githubId: profile.id,
        avatar: profile.photos?.[0]?.value,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const githubRouter = Router();

githubRouter.get('/', passport.authenticate('github', { scope: ['user:email'] }));

githubRouter.get(
  '/callback',
  passport.authenticate('github', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('GitHub user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { githubRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'github.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function githubAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para GitHub
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/github', async (request, reply) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const redirectUri = process.env.GITHUB_CALLBACK_URL;
    const url = \`https://github.com/login/oauth/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&scope=user:email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/github/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'GitHub OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-github2'] = deps['passport-github2'];
  devDependencies['@types/passport-github2'] = deps['@types/passport-github2'];
};
