import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const discordOauthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'DISCORD_CLIENT_ID', value: '', category: 'Discord OAuth', comment: 'Obtenha em https://discord.com/developers/applications' },
    { key: 'DISCORD_CLIENT_SECRET', value: '', category: 'Discord OAuth' },
    { key: 'DISCORD_CALLBACK_URL', value: 'http://localhost:3001/api/auth/discord/callback', category: 'Discord OAuth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'discord.strategy.ts'), `import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-discord';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class DiscordStrategy extends PassportStrategy(Strategy, 'discord') {
  constructor(configService: ConfigService) {
    super({
      clientID: configService.get<string>('DISCORD_CLIENT_ID'),
      clientSecret: configService.get<string>('DISCORD_CLIENT_SECRET'),
      callbackURL: configService.get<string>('DISCORD_CALLBACK_URL'),
      scope: ['identify', 'email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: (err: any, user?: any) => void,
  ) {
    const user = {
      email: profile.email,
      name: profile.username,
      discordId: profile.id,
      avatar: profile.avatar ? \`https://cdn.discordapp.com/avatars/\${profile.id}/\${profile.avatar}.png\` : null,
    };
    done(null, user);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'discord.controller.ts'), `import { Controller, Get, Req, Res, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request, Response } from 'express';

@Controller('auth/discord')
export class DiscordController {
  @Get()
  @UseGuards(AuthGuard('discord'))
  async discordAuth() {
    // Redireciona para o Discord
  }

  @Get('callback')
  @UseGuards(AuthGuard('discord'))
  async discordCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user;
    // TODO: Criar/buscar usuario no banco, gerar JWT
    console.log('Discord user:', user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
}
`);

    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'discord.routes.ts'), `import { Router } from 'express';
import passport from 'passport';
import { Strategy as DiscordStrategy } from 'passport-discord';

passport.use(
  new DiscordStrategy(
    {
      clientID: process.env.DISCORD_CLIENT_ID || '',
      clientSecret: process.env.DISCORD_CLIENT_SECRET || '',
      callbackURL: process.env.DISCORD_CALLBACK_URL || 'http://localhost:3001/api/auth/discord/callback',
    },
    async (accessToken: string, refreshToken: string, profile: any, done: (err: any, user?: any) => void) => {
      const user = {
        email: profile.email,
        name: profile.username,
        discordId: profile.id,
        avatar: profile.avatar ? \`https://cdn.discordapp.com/avatars/\${profile.id}/\${profile.avatar}.png\` : null,
      };
      // TODO: Criar/buscar usuario no banco
      done(null, user);
    }
  )
);

const discordRouter = Router();

discordRouter.get('/', passport.authenticate('discord', { scope: ['identify', 'email'] }));

discordRouter.get(
  '/callback',
  passport.authenticate('discord', { session: false }),
  (req, res) => {
    // TODO: Gerar JWT e redirecionar
    console.log('Discord user:', req.user);
    res.redirect(process.env.APP_URL || 'http://localhost:3000');
  }
);

export { discordRouter };
`);

    dependencies['passport'] = deps.passport;
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'discord.routes.ts'), `import type { FastifyInstance } from 'fastify';

// Para Fastify, recomendamos usar @fastify/oauth2
// npm install @fastify/oauth2
export async function discordAuthRoutes(app: FastifyInstance) {
  // TODO: Configurar @fastify/oauth2 para Discord
  // Documentacao: https://github.com/fastify/fastify-oauth2

  app.get('/api/auth/discord', async (request, reply) => {
    const clientId = process.env.DISCORD_CLIENT_ID;
    const redirectUri = process.env.DISCORD_CALLBACK_URL;
    const url = \`https://discord.com/api/oauth2/authorize?client_id=\${clientId}&redirect_uri=\${encodeURIComponent(redirectUri || '')}&response_type=code&scope=identify email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/discord/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens, buscar perfil, criar/buscar usuario
    return { message: 'Discord OAuth callback', code };
  });
}
`);
  }

  dependencies['passport-discord'] = deps['passport-discord'];
};
