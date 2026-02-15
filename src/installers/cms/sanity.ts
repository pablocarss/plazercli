import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const sanityInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'cms'));

  envEntries.push(
    { key: 'SANITY_PROJECT_ID', value: '', category: 'Sanity' },
    { key: 'SANITY_DATASET', value: 'production', category: 'Sanity' },
    { key: 'SANITY_API_TOKEN', value: '', category: 'Sanity' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'cms', 'sanity.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, type SanityClient } from '@sanity/client';

@Injectable()
export class SanityService {
  private client: SanityClient;

  constructor(private configService: ConfigService) {
    this.client = createClient({
      projectId: this.configService.get('SANITY_PROJECT_ID', ''),
      dataset: this.configService.get('SANITY_DATASET', 'production'),
      token: this.configService.get('SANITY_API_TOKEN', ''),
      apiVersion: '2024-01-01',
      useCdn: process.env.NODE_ENV === 'production',
    });
  }

  /**
   * Executa uma query GROQ no Sanity.
   * @param groq - Query GROQ.
   * @param params - Parametros da query.
   *
   * Exemplo:
   *   const posts = await sanityService.query('*[_type == "post"]{ title, slug }');
   */
  async query<T = any>(groq: string, params?: Record<string, any>): Promise<T> {
    return this.client.fetch<T>(groq, params || {});
  }

  /**
   * Cria um novo documento no Sanity.
   * @param type - Tipo do documento (ex: 'post', 'author').
   * @param data - Dados do documento.
   */
  async create<T = any>(type: string, data: Record<string, any>): Promise<T> {
    return this.client.create({
      _type: type,
      ...data,
    }) as Promise<T>;
  }

  /**
   * Atualiza um documento existente no Sanity.
   * @param documentId - ID do documento.
   * @param data - Campos a atualizar.
   */
  async update<T = any>(documentId: string, data: Record<string, any>): Promise<T> {
    return this.client.patch(documentId).set(data).commit() as Promise<T>;
  }

  /**
   * Remove um documento do Sanity.
   * @param documentId - ID do documento.
   */
  async delete(documentId: string): Promise<void> {
    await this.client.delete(documentId);
  }

  /**
   * Retorna a instancia do client Sanity para operacoes avancadas.
   */
  getClient(): SanityClient {
    return this.client;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'cms', 'sanity.service.ts'), `import { createClient, type SanityClient } from '@sanity/client';

const client: SanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID || '',
  dataset: process.env.SANITY_DATASET || 'production',
  token: process.env.SANITY_API_TOKEN || '',
  apiVersion: '2024-01-01',
  useCdn: process.env.NODE_ENV === 'production',
});

/**
 * Executa uma query GROQ no Sanity.
 *
 * Uso:
 *   import { query, create } from './integrations/cms/sanity.service.js';
 *
 *   const posts = await query('*[_type == "post"]{ title, slug }');
 *   const newPost = await create('post', { title: 'Hello World' });
 *
 * @param groq - Query GROQ.
 * @param params - Parametros da query.
 */
export async function query<T = any>(groq: string, params?: Record<string, any>): Promise<T> {
  return client.fetch<T>(groq, params || {});
}

/**
 * Cria um novo documento no Sanity.
 * @param type - Tipo do documento (ex: 'post', 'author').
 * @param data - Dados do documento.
 */
export async function create<T = any>(type: string, data: Record<string, any>): Promise<T> {
  return client.create({
    _type: type,
    ...data,
  }) as Promise<T>;
}

/**
 * Atualiza um documento existente no Sanity.
 * @param documentId - ID do documento.
 * @param data - Campos a atualizar.
 */
export async function update<T = any>(documentId: string, data: Record<string, any>): Promise<T> {
  return client.patch(documentId).set(data).commit() as Promise<T>;
}

/**
 * Remove um documento do Sanity.
 * @param documentId - ID do documento.
 */
export async function remove(documentId: string): Promise<void> {
  await client.delete(documentId);
}

/**
 * Retorna a instancia do client Sanity para operacoes avancadas.
 */
export function getClient(): SanityClient {
  return client;
}
`);
  }

  dependencies['@sanity/client'] = deps['@sanity/client'];
};
