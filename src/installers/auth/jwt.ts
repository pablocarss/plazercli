import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const jwtInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'JWT_SECRET', value: 'change-me-in-production-use-a-strong-secret', category: 'Authentication' },
    { key: 'JWT_EXPIRES_IN', value: '7d', category: 'Authentication' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'jwt.strategy.ts'), `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string }) {
    return { id: payload.sub, email: payload.email };
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'auth.module.ts'), `import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: configService.get<string>('JWT_EXPIRES_IN', '7d') },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService],
})
export class AuthModule {}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'auth.service.ts'), `import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(private jwtService: JwtService) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async generateToken(payload: { sub: string; email: string }): Promise<string> {
    return this.jwtService.sign(payload);
  }

  async validateToken(token: string) {
    try {
      return this.jwtService.verify(token);
    } catch {
      throw new UnauthorizedException('Token inválido');
    }
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'auth.controller.ts'), `import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() body: { email: string; password: string }) {
    // TODO: Buscar usuario no banco e validar password
    const token = await this.authService.generateToken({
      sub: 'user-id',
      email: body.email,
    });
    return { access_token: token };
  }

  @Post('register')
  async register(@Body() body: { email: string; password: string; name?: string }) {
    const hashedPassword = await this.authService.hashPassword(body.password);
    // TODO: Criar usuario no banco com hashedPassword
    const token = await this.authService.generateToken({
      sub: 'new-user-id',
      email: body.email,
    });
    return { access_token: token };
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'jwt-auth.guard.ts'), `import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
`);

    dependencies['@nestjs/jwt'] = deps['@nestjs/jwt'];
    dependencies['@nestjs/passport'] = deps['@nestjs/passport'];
    dependencies['passport'] = deps.passport;
    dependencies['passport-jwt'] = deps['passport-jwt'];
    devDependencies['@types/passport-jwt'] = deps['@types/passport-jwt'];
  } else {
    // Express / Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'jwt.ts'), `import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

export function generateToken(payload: { sub: string; email: string }): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'hash.ts'), `import bcrypt from 'bcryptjs';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
`);

    if (config.backend === 'express') {
      await writeFile(path.join(apiDir, 'src', 'auth', 'auth.middleware.ts'), `import type { Request, Response, NextFunction } from 'express';
import { verifyToken } from './jwt.js';

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    (req as any).user = payload;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}
`);

      await writeFile(path.join(apiDir, 'src', 'auth', 'auth.routes.ts'), `import { Router } from 'express';
import { generateToken } from './jwt.js';
import { hashPassword, comparePassword } from './hash.js';

const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body;
  // TODO: Buscar usuario no banco e validar password
  const token = generateToken({ sub: 'user-id', email });
  res.json({ access_token: token });
});

authRouter.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hashedPassword = await hashPassword(password);
  // TODO: Criar usuario no banco com hashedPassword
  const token = generateToken({ sub: 'new-user-id', email });
  res.json({ access_token: token });
});

export { authRouter };
`);
    } else {
      // Fastify
      await writeFile(path.join(apiDir, 'src', 'auth', 'auth.hook.ts'), `import type { FastifyRequest, FastifyReply } from 'fastify';
import { verifyToken } from './jwt.js';

export async function authHook(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Token não fornecido' });
  }

  try {
    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token);
    (request as any).user = payload;
  } catch {
    return reply.status(401).send({ error: 'Token inválido' });
  }
}
`);

      await writeFile(path.join(apiDir, 'src', 'auth', 'auth.routes.ts'), `import type { FastifyInstance } from 'fastify';
import { generateToken } from './jwt.js';
import { hashPassword } from './hash.js';

export async function authRoutes(app: FastifyInstance) {
  app.post('/api/auth/login', async (request) => {
    const { email, password } = request.body as { email: string; password: string };
    // TODO: Buscar usuario no banco e validar password
    const token = generateToken({ sub: 'user-id', email });
    return { access_token: token };
  });

  app.post('/api/auth/register', async (request) => {
    const { email, password, name } = request.body as { email: string; password: string; name?: string };
    const hashedPassword = await hashPassword(password);
    // TODO: Criar usuario no banco com hashedPassword
    const token = generateToken({ sub: 'new-user-id', email });
    return { access_token: token };
  });
}
`);
    }

    dependencies['jsonwebtoken'] = deps.jsonwebtoken;
    devDependencies['@types/jsonwebtoken'] = deps['@types/jsonwebtoken'];
  }

  dependencies['bcryptjs'] = deps.bcryptjs;
  devDependencies['@types/bcryptjs'] = deps['@types/bcryptjs'];
};
