import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const flagsmithInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'feature-flags'));

  envEntries.push(
    { key: 'FLAGSMITH_ENVIRONMENT_KEY', value: '', category: 'Flagsmith', comment: 'Obtenha em https://flagsmith.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'feature-flags', 'flagsmith.service.ts'), `import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Flagsmith from 'flagsmith-nodejs';

@Injectable()
export class FlagsmithService implements OnModuleInit {
  private client!: Flagsmith;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    this.client = new Flagsmith({
      environmentKey: this.configService.get('FLAGSMITH_ENVIRONMENT_KEY', ''),
    });

    await this.client.getEnvironmentFlags();
    console.log('Flagsmith inicializado');
  }

  /**
   * Verifica se uma feature flag esta habilitada.
   * @param featureName - Nome da feature flag.
   * @param identity - Identificador do usuario (opcional, para flags por usuario).
   */
  async isEnabled(featureName: string, identity?: string): Promise<boolean> {
    if (identity) {
      const flags = await this.client.getIdentityFlags(identity);
      return flags.isFeatureEnabled(featureName);
    }

    const flags = await this.client.getEnvironmentFlags();
    return flags.isFeatureEnabled(featureName);
  }

  /**
   * Retorna o valor de uma feature flag.
   * @param featureName - Nome da feature flag.
   * @param identity - Identificador do usuario (opcional).
   */
  async getValue(featureName: string, identity?: string): Promise<string | number | boolean | null> {
    if (identity) {
      const flags = await this.client.getIdentityFlags(identity);
      return flags.getFeatureValue(featureName);
    }

    const flags = await this.client.getEnvironmentFlags();
    return flags.getFeatureValue(featureName);
  }

  /**
   * Retorna todas as flags para um usuario especifico.
   * @param identity - Identificador do usuario.
   */
  async getIdentityFlags(identity: string) {
    return this.client.getIdentityFlags(identity);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'feature-flags', 'flagsmith.ts'), `import Flagsmith from 'flagsmith-nodejs';

const client = new Flagsmith({
  environmentKey: process.env.FLAGSMITH_ENVIRONMENT_KEY || '',
});

// Inicializa as flags do ambiente
client.getEnvironmentFlags().then(() => {
  console.log('Flagsmith inicializado');
}).catch((err) => {
  console.error('Erro ao inicializar Flagsmith:', err);
});

/**
 * Verifica se uma feature flag esta habilitada.
 *
 * Uso:
 *   import { isEnabled, getValue } from './infra/feature-flags/flagsmith.js';
 *
 *   if (await isEnabled('new_dashboard')) {
 *     // Mostrar novo dashboard
 *   }
 *
 * @param featureName - Nome da feature flag.
 * @param identity - Identificador do usuario (opcional, para flags por usuario).
 */
export async function isEnabled(featureName: string, identity?: string): Promise<boolean> {
  if (identity) {
    const flags = await client.getIdentityFlags(identity);
    return flags.isFeatureEnabled(featureName);
  }

  const flags = await client.getEnvironmentFlags();
  return flags.isFeatureEnabled(featureName);
}

/**
 * Retorna o valor de uma feature flag.
 * @param featureName - Nome da feature flag.
 * @param identity - Identificador do usuario (opcional).
 */
export async function getValue(featureName: string, identity?: string): Promise<string | number | boolean | null> {
  if (identity) {
    const flags = await client.getIdentityFlags(identity);
    return flags.getFeatureValue(featureName);
  }

  const flags = await client.getEnvironmentFlags();
  return flags.getFeatureValue(featureName);
}

/**
 * Retorna todas as flags para um usuario especifico.
 * @param identity - Identificador do usuario.
 */
export async function getIdentityFlags(identity: string) {
  return client.getIdentityFlags(identity);
}

export default { isEnabled, getValue, getIdentityFlags };
`);
  }

  dependencies['flagsmith-nodejs'] = deps['flagsmith-nodejs'];
};
