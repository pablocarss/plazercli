import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';

export const recaptchaInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries } = opts;

  await ensureDir(path.join(apiDir, 'src', 'common', 'security'));

  envEntries.push(
    { key: 'RECAPTCHA_SITE_KEY', value: '', category: 'reCAPTCHA', comment: 'Obtenha em https://www.google.com/recaptcha' },
    { key: 'RECAPTCHA_SECRET_KEY', value: '', category: 'reCAPTCHA', comment: 'Obtenha em https://www.google.com/recaptcha' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'common', 'security', 'recaptcha.service.ts'), `import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

interface RecaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

@Injectable()
export class RecaptchaService {
  private secretKey: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.get('RECAPTCHA_SECRET_KEY', '');
  }

  /**
   * Verifica o token reCAPTCHA com a API do Google.
   * @param token - Token retornado pelo widget reCAPTCHA no frontend.
   * @param minScore - Score minimo para reCAPTCHA v3 (0.0 a 1.0). Padrao: 0.5.
   */
  async verify(token: string, minScore = 0.5): Promise<boolean> {
    if (!token) {
      throw new BadRequestException('Token reCAPTCHA nao fornecido');
    }

    const { data } = await axios.post<RecaptchaResponse>(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: {
          secret: this.secretKey,
          response: token,
        },
      },
    );

    if (!data.success) {
      throw new BadRequestException(\`Falha na verificacao reCAPTCHA: \${(data['error-codes'] || []).join(', ')}\`);
    }

    // Para reCAPTCHA v3, verificar o score
    if (data.score !== undefined && data.score < minScore) {
      throw new BadRequestException(\`Score reCAPTCHA muito baixo: \${data.score}\`);
    }

    return true;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'common', 'security', 'recaptcha.ts'), `import axios from 'axios';

interface RecaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

/**
 * Verifica o token reCAPTCHA com a API do Google.
 *
 * Uso:
 *   import { verifyRecaptcha } from './common/security/recaptcha.js';
 *
 *   // Em uma rota:
 *   const isValid = await verifyRecaptcha(req.body.recaptchaToken);
 *
 * @param token - Token retornado pelo widget reCAPTCHA no frontend.
 * @param minScore - Score minimo para reCAPTCHA v3 (0.0 a 1.0). Padrao: 0.5.
 */
export async function verifyRecaptcha(token: string, minScore = 0.5): Promise<boolean> {
  if (!token) {
    throw new Error('Token reCAPTCHA nao fornecido');
  }

  const secretKey = process.env.RECAPTCHA_SECRET_KEY || '';

  const { data } = await axios.post<RecaptchaResponse>(
    'https://www.google.com/recaptcha/api/siteverify',
    null,
    {
      params: {
        secret: secretKey,
        response: token,
      },
    },
  );

  if (!data.success) {
    throw new Error(\`Falha na verificacao reCAPTCHA: \${(data['error-codes'] || []).join(', ')}\`);
  }

  // Para reCAPTCHA v3, verificar o score
  if (data.score !== undefined && data.score < minScore) {
    throw new Error(\`Score reCAPTCHA muito baixo: \${data.score}\`);
  }

  return true;
}
`);
  }
};
