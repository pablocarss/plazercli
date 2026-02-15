import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const auth0Installer: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'AUTH0_DOMAIN', value: '', category: 'Auth0', comment: 'Obtenha em https://manage.auth0.com' },
    { key: 'AUTH0_CLIENT_ID', value: '', category: 'Auth0' },
    { key: 'AUTH0_CLIENT_SECRET', value: '', category: 'Auth0' },
    { key: 'AUTH0_CALLBACK_URL', value: 'http://localhost:3001/api/auth/callback', category: 'Auth0' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'auth0.guard.ts'), `import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as jwt from 'jsonwebtoken';
import * as jwksClient from 'jwks-rsa';

@Injectable()
export class Auth0Guard implements CanActivate {
  private client: jwksClient.JwksClient;

  constructor(private configService: ConfigService) {
    const domain = this.configService.get<string>('AUTH0_DOMAIN');
    this.client = jwksClient({
      jwksUri: \`https://\${domain}/.well-known/jwks.json\`,
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token nao fornecido');
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.decode(token, { complete: true });
      if (!decoded || !decoded.header.kid) {
        throw new UnauthorizedException('Token invalido');
      }

      const key = await this.client.getSigningKey(decoded.header.kid);
      const signingKey = key.getPublicKey();
      const domain = this.configService.get<string>('AUTH0_DOMAIN');
      const clientId = this.configService.get<string>('AUTH0_CLIENT_ID');

      const payload = jwt.verify(token, signingKey, {
        algorithms: ['RS256'],
        issuer: \`https://\${domain}/\`,
        audience: clientId,
      });

      request.user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Token invalido ou expirado');
    }
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'auth0.controller.ts'), `import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Auth0Guard } from './auth0.guard';
import type { Request } from 'express';

@Controller('auth')
export class Auth0Controller {
  @Get('profile')
  @UseGuards(Auth0Guard)
  async getProfile(@Req() req: Request) {
    return { user: req.user };
  }
}
`);

    dependencies['jsonwebtoken'] = deps.jsonwebtoken;
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'auth0.routes.ts'), `import { Router } from 'express';
import { auth, requiresAuth } from 'express-openid-connect';

const auth0Config = {
  authRequired: false,
  auth0Logout: true,
  secret: process.env.AUTH0_CLIENT_SECRET || '',
  baseURL: process.env.APP_URL || 'http://localhost:3001',
  clientID: process.env.AUTH0_CLIENT_ID || '',
  issuerBaseURL: \`https://\${process.env.AUTH0_DOMAIN}\`,
  routes: {
    callback: '/api/auth/callback',
    login: '/api/auth/login',
    logout: '/api/auth/logout',
  },
};

const auth0Router = Router();

// Middleware de autenticacao Auth0
auth0Router.use(auth(auth0Config));

// Rota protegida - perfil do usuario
auth0Router.get('/profile', requiresAuth(), (req, res) => {
  res.json({ user: (req as any).oidc?.user });
});

// Rota para verificar status de autenticacao
auth0Router.get('/status', (req, res) => {
  res.json({ isAuthenticated: (req as any).oidc?.isAuthenticated() || false });
});

export { auth0Router };
`);

    dependencies['express-openid-connect'] = deps['express-openid-connect'];
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'auth0.routes.ts'), `import type { FastifyInstance, FastifyRequest } from 'fastify';
import * as jwt from 'jsonwebtoken';

// Validacao manual de JWT do Auth0 para Fastify
async function verifyAuth0Token(request: FastifyRequest): Promise<any> {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Token nao fornecido');
  }

  const token = authHeader.split(' ')[1];
  const domain = process.env.AUTH0_DOMAIN;
  const clientId = process.env.AUTH0_CLIENT_ID;

  // Buscar JWKS do Auth0
  const response = await fetch(\`https://\${domain}/.well-known/jwks.json\`);
  const jwks = await response.json();

  const decoded = jwt.decode(token, { complete: true }) as any;
  if (!decoded || !decoded.header.kid) {
    throw new Error('Token invalido');
  }

  const key = jwks.keys.find((k: any) => k.kid === decoded.header.kid);
  if (!key) {
    throw new Error('Chave nao encontrada');
  }

  // Converter JWK para PEM (simplificado - use jose ou jwks-rsa em producao)
  const publicKey = \`-----BEGIN CERTIFICATE-----\\n\${key.x5c[0]}\\n-----END CERTIFICATE-----\`;

  return jwt.verify(token, publicKey, {
    algorithms: ['RS256'],
    issuer: \`https://\${domain}/\`,
    audience: clientId,
  });
}

export async function auth0Routes(app: FastifyInstance) {
  app.get('/api/auth/login', async (request, reply) => {
    const domain = process.env.AUTH0_DOMAIN;
    const clientId = process.env.AUTH0_CLIENT_ID;
    const callbackUrl = process.env.AUTH0_CALLBACK_URL;
    const url = \`https://\${domain}/authorize?client_id=\${clientId}&redirect_uri=\${callbackUrl}&response_type=code&scope=openid%20profile%20email\`;
    reply.redirect(url);
  });

  app.get('/api/auth/callback', async (request) => {
    const { code } = request.query as { code: string };
    // TODO: Trocar code por tokens usando Auth0 token endpoint
    return { message: 'Auth0 callback', code };
  });

  app.get('/api/auth/profile', async (request, reply) => {
    try {
      const user = await verifyAuth0Token(request);
      return { user };
    } catch (error: any) {
      reply.code(401).send({ error: error.message });
    }
  });
}
`);

    dependencies['jsonwebtoken'] = deps.jsonwebtoken;
  }

  dependencies['auth0'] = deps.auth0;
};
