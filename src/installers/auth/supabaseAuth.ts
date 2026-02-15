import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const supabaseAuthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'SUPABASE_URL', value: '', category: 'Supabase Auth', comment: 'Obtenha em https://supabase.com/dashboard' },
    { key: 'SUPABASE_ANON_KEY', value: '', category: 'Supabase Auth' },
    { key: 'SUPABASE_SERVICE_ROLE_KEY', value: '', category: 'Supabase Auth' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseAuthService {
  private supabase: SupabaseClient;
  private supabaseAdmin: SupabaseClient;

  constructor(private configService: ConfigService) {
    const url = this.configService.get<string>('SUPABASE_URL') || '';
    const anonKey = this.configService.get<string>('SUPABASE_ANON_KEY') || '';
    const serviceRoleKey = this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY') || '';

    this.supabase = createClient(url, anonKey);
    this.supabaseAdmin = createClient(url, serviceRoleKey);
  }

  async signUp(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async signIn(email: string, password: string) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async signOut(accessToken: string) {
    // Usar admin client para revogar sessao
    const { error } = await this.supabaseAdmin.auth.admin.signOut(accessToken);
    if (error) throw error;
    return { message: 'Logout realizado com sucesso' };
  }

  async getUser(accessToken: string) {
    const { data, error } = await this.supabase.auth.getUser(accessToken);
    if (error) throw error;
    return data.user;
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.controller.ts'), `import { Controller, Post, Get, Body, Headers, UnauthorizedException } from '@nestjs/common';
import { SupabaseAuthService } from './supabase.service';

@Controller('auth')
export class SupabaseAuthController {
  constructor(private readonly supabaseAuth: SupabaseAuthService) {}

  @Post('signup')
  async signUp(@Body() body: { email: string; password: string }) {
    return this.supabaseAuth.signUp(body.email, body.password);
  }

  @Post('signin')
  async signIn(@Body() body: { email: string; password: string }) {
    return this.supabaseAuth.signIn(body.email, body.password);
  }

  @Post('signout')
  async signOut(@Headers('authorization') auth: string) {
    const token = auth?.replace('Bearer ', '');
    if (!token) throw new UnauthorizedException('Token nao fornecido');
    return this.supabaseAuth.signOut(token);
  }

  @Get('me')
  async getUser(@Headers('authorization') auth: string) {
    const token = auth?.replace('Bearer ', '');
    if (!token) throw new UnauthorizedException('Token nao fornecido');
    return this.supabaseAuth.getUser(token);
  }
}
`);
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.service.ts'), `import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin: SupabaseClient = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut(accessToken: string) {
  const { error } = await supabaseAdmin.auth.admin.signOut(accessToken);
  if (error) throw error;
  return { message: 'Logout realizado com sucesso' };
}

export async function getUser(accessToken: string) {
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error) throw error;
  return data.user;
}

export { supabase, supabaseAdmin };
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.routes.ts'), `import { Router } from 'express';
import { signUp, signIn, signOut, getUser } from './supabase.service';

const supabaseRouter = Router();

supabaseRouter.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await signUp(email, password);
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

supabaseRouter.post('/signin', async (req, res) => {
  try {
    const { email, password } = req.body;
    const data = await signIn(email, password);
    res.json(data);
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

supabaseRouter.post('/signout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Token nao fornecido' });
    const data = await signOut(token);
    res.json(data);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

supabaseRouter.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'Token nao fornecido' });
    const user = await getUser(token);
    res.json({ user });
  } catch (error: any) {
    res.status(401).json({ error: error.message });
  }
});

export { supabaseRouter };
`);
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.service.ts'), `import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);
const supabaseAdmin: SupabaseClient = createClient(supabaseUrl, supabaseServiceRoleKey);

export async function signUp(email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut(accessToken: string) {
  const { error } = await supabaseAdmin.auth.admin.signOut(accessToken);
  if (error) throw error;
  return { message: 'Logout realizado com sucesso' };
}

export async function getUser(accessToken: string) {
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error) throw error;
  return data.user;
}

export { supabase, supabaseAdmin };
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'supabase.routes.ts'), `import type { FastifyInstance } from 'fastify';
import { signUp, signIn, signOut, getUser } from './supabase.service';

export async function supabaseAuthRoutes(app: FastifyInstance) {
  app.post('/api/auth/signup', async (request, reply) => {
    try {
      const { email, password } = request.body as { email: string; password: string };
      const data = await signUp(email, password);
      return data;
    } catch (error: any) {
      reply.code(400).send({ error: error.message });
    }
  });

  app.post('/api/auth/signin', async (request, reply) => {
    try {
      const { email, password } = request.body as { email: string; password: string };
      const data = await signIn(email, password);
      return data;
    } catch (error: any) {
      reply.code(401).send({ error: error.message });
    }
  });

  app.post('/api/auth/signout', async (request, reply) => {
    try {
      const token = request.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        reply.code(401).send({ error: 'Token nao fornecido' });
        return;
      }
      const data = await signOut(token);
      return data;
    } catch (error: any) {
      reply.code(400).send({ error: error.message });
    }
  });

  app.get('/api/auth/me', async (request, reply) => {
    try {
      const token = request.headers.authorization?.replace('Bearer ', '');
      if (!token) {
        reply.code(401).send({ error: 'Token nao fornecido' });
        return;
      }
      const user = await getUser(token);
      return { user };
    } catch (error: any) {
      reply.code(401).send({ error: error.message });
    }
  });
}
`);
  }

  dependencies['@supabase/supabase-js'] = deps['@supabase/supabase-js'];
};
