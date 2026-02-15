import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const appleSignInInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'APPLE_CLIENT_ID', value: '', category: 'Apple Sign In', comment: 'Obtenha em https://developer.apple.com' },
    { key: 'APPLE_TEAM_ID', value: '', category: 'Apple Sign In' },
    { key: 'APPLE_KEY_ID', value: '', category: 'Apple Sign In' },
    { key: 'APPLE_PRIVATE_KEY', value: '', category: 'Apple Sign In' },
    { key: 'APPLE_CALLBACK_URL', value: 'http://localhost:3001/api/auth/apple/callback', category: 'Apple Sign In' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'apple.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import appleSignIn from 'apple-signin-auth';

@Injectable()
export class AppleAuthService {
  constructor(private configService: ConfigService) {}

  async verifyIdToken(idToken: string) {
    try {
      const payload = await appleSignIn.verifyIdToken(idToken, {
        audience: this.configService.get<string>('APPLE_CLIENT_ID'),
        ignoreExpiration: false,
      });

      return {
        appleId: payload.sub,
        email: payload.email,
        emailVerified: payload.email_verified === 'true',
      };
    } catch (error) {
      throw new Error('Token Apple invalido: ' + (error as Error).message);
    }
  }

  getAuthorizationUrl() {
    const clientId = this.configService.get<string>('APPLE_CLIENT_ID');
    const redirectUri = this.configService.get<string>('APPLE_CALLBACK_URL');
    const url = \`https://appleid.apple.com/auth/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code id_token&scope=name email&response_mode=form_post\`;
    return url;
  }
}
`);
  } else if (config.backend === 'express') {
    await writeFile(path.join(apiDir, 'src', 'auth', 'apple.service.ts'), `import appleSignIn from 'apple-signin-auth';

export async function verifyIdToken(idToken: string) {
  try {
    const payload = await appleSignIn.verifyIdToken(idToken, {
      audience: process.env.APPLE_CLIENT_ID || '',
      ignoreExpiration: false,
    });

    return {
      appleId: payload.sub,
      email: payload.email,
      emailVerified: payload.email_verified === 'true',
    };
  } catch (error) {
    throw new Error('Token Apple invalido: ' + (error as Error).message);
  }
}

export function getAuthorizationUrl() {
  const clientId = process.env.APPLE_CLIENT_ID;
  const redirectUri = process.env.APPLE_CALLBACK_URL;
  const url = \`https://appleid.apple.com/auth/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code id_token&scope=name email&response_mode=form_post\`;
  return url;
}
`);
  } else {
    // Fastify
    await writeFile(path.join(apiDir, 'src', 'auth', 'apple.service.ts'), `import appleSignIn from 'apple-signin-auth';

export async function verifyIdToken(idToken: string) {
  try {
    const payload = await appleSignIn.verifyIdToken(idToken, {
      audience: process.env.APPLE_CLIENT_ID || '',
      ignoreExpiration: false,
    });

    return {
      appleId: payload.sub,
      email: payload.email,
      emailVerified: payload.email_verified === 'true',
    };
  } catch (error) {
    throw new Error('Token Apple invalido: ' + (error as Error).message);
  }
}

export function getAuthorizationUrl() {
  const clientId = process.env.APPLE_CLIENT_ID;
  const redirectUri = process.env.APPLE_CALLBACK_URL;
  const url = \`https://appleid.apple.com/auth/authorize?client_id=\${clientId}&redirect_uri=\${redirectUri}&response_type=code id_token&scope=name email&response_mode=form_post\`;
  return url;
}
`);
  }

  dependencies['apple-signin-auth'] = deps['apple-signin-auth'];
};
