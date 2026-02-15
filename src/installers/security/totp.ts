import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const totpInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth', 'totp'));

  if (config.backend === 'nestjs') {
    // ── NestJS: Injectable TotpService ──

    await writeFile(path.join(apiDir, 'src', 'auth', 'totp', 'totp.service.ts'), `import { Injectable } from '@nestjs/common';
import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';

/**
 * Serviço de autenticação TOTP (Time-based One-Time Password).
 *
 * Fluxo de uso:
 * 1. Gere um secret para o usuario com generateSecret()
 * 2. Salve o secret no banco de dados (associado ao usuario)
 * 3. Gere o QR Code com generateQRCode() para o usuario escanear no app (Google Authenticator, Authy, etc.)
 * 4. Valide os tokens com verifyToken() durante o login
 */
@Injectable()
export class TotpService {
  /**
   * Gera um novo secret TOTP para um usuario.
   * Armazene este secret de forma segura no banco de dados.
   */
  generateSecret(): string {
    return authenticator.generateSecret();
  }

  /**
   * Gera um QR Code em formato data URL para o usuario escanear.
   * @param email - Email ou identificador do usuario
   * @param secret - Secret TOTP gerado por generateSecret()
   * @param issuer - Nome da aplicação exibido no app autenticador
   */
  async generateQRCode(email: string, secret: string, issuer = 'MyApp'): Promise<string> {
    const otpauth = authenticator.keyuri(email, issuer, secret);
    return QRCode.toDataURL(otpauth);
  }

  /**
   * Verifica se o token TOTP fornecido pelo usuario é válido.
   * @param token - Código de 6 dígitos fornecido pelo usuario
   * @param secret - Secret TOTP armazenado no banco de dados
   */
  verifyToken(token: string, secret: string): boolean {
    return authenticator.verify({ token, secret });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'auth', 'totp', 'totp.module.ts'), `import { Module } from '@nestjs/common';
import { TotpService } from './totp.service';

@Module({
  providers: [TotpService],
  exports: [TotpService],
})
export class TotpModule {}
`);

  } else {
    // ── Express / Fastify: Funções utilitárias ──

    await writeFile(path.join(apiDir, 'src', 'auth', 'totp', 'totp.ts'), `import { authenticator } from 'otplib';
import * as QRCode from 'qrcode';

/**
 * Utilitários de autenticação TOTP (Time-based One-Time Password).
 *
 * Fluxo de uso:
 * 1. Gere um secret para o usuario com generateSecret()
 * 2. Salve o secret no banco de dados (associado ao usuario)
 * 3. Gere o QR Code com generateQRCode() para o usuario escanear no app (Google Authenticator, Authy, etc.)
 * 4. Valide os tokens com verifyToken() durante o login
 */

/**
 * Gera um novo secret TOTP para um usuario.
 * Armazene este secret de forma segura no banco de dados.
 */
export function generateSecret(): string {
  return authenticator.generateSecret();
}

/**
 * Gera um QR Code em formato data URL para o usuario escanear.
 * @param email - Email ou identificador do usuario
 * @param secret - Secret TOTP gerado por generateSecret()
 * @param issuer - Nome da aplicação exibido no app autenticador
 */
export async function generateQRCode(
  email: string,
  secret: string,
  issuer = 'MyApp',
): Promise<string> {
  const otpauth = authenticator.keyuri(email, issuer, secret);
  return QRCode.toDataURL(otpauth);
}

/**
 * Verifica se o token TOTP fornecido pelo usuario é válido.
 * @param token - Código de 6 dígitos fornecido pelo usuario
 * @param secret - Secret TOTP armazenado no banco de dados
 */
export function verifyToken(token: string, secret: string): boolean {
  return authenticator.verify({ token, secret });
}
`);
  }

  dependencies['otplib'] = deps.otplib;
  dependencies['qrcode'] = deps.qrcode;
  devDependencies['@types/qrcode'] = deps['@types/qrcode'];
};
