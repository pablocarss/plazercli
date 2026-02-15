import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const strapiInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'cms'));

  envEntries.push(
    { key: 'STRAPI_URL', value: 'http://localhost:1337', category: 'Strapi' },
    { key: 'STRAPI_API_TOKEN', value: '', category: 'Strapi' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'cms', 'strapi.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { type AxiosInstance } from 'axios';

@Injectable()
export class StrapiService {
  private client: AxiosInstance;

  constructor(private configService: ConfigService) {
    this.client = axios.create({
      baseURL: this.configService.get('STRAPI_URL', 'http://localhost:1337'),
      headers: {
        Authorization: \`Bearer \${this.configService.get('STRAPI_API_TOKEN', '')}\`,
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Busca todos os registros de uma collection.
   * @param collection - Nome da collection no Strapi (ex: 'articles', 'products').
   * @param params - Parametros de query (filtros, paginacao, etc).
   */
  async find<T = any>(collection: string, params?: Record<string, any>): Promise<T[]> {
    const { data } = await this.client.get(\`/api/\${collection}\`, { params });
    return data.data;
  }

  /**
   * Busca um registro especifico de uma collection.
   * @param collection - Nome da collection.
   * @param id - ID do registro.
   */
  async findOne<T = any>(collection: string, id: string | number): Promise<T> {
    const { data } = await this.client.get(\`/api/\${collection}/\${id}\`);
    return data.data;
  }

  /**
   * Cria um novo registro em uma collection.
   * @param collection - Nome da collection.
   * @param data - Dados do novo registro.
   */
  async create<T = any>(collection: string, body: Record<string, any>): Promise<T> {
    const { data } = await this.client.post(\`/api/\${collection}\`, { data: body });
    return data.data;
  }

  /**
   * Atualiza um registro existente.
   * @param collection - Nome da collection.
   * @param id - ID do registro.
   * @param data - Dados a atualizar.
   */
  async update<T = any>(collection: string, id: string | number, body: Record<string, any>): Promise<T> {
    const { data } = await this.client.put(\`/api/\${collection}/\${id}\`, { data: body });
    return data.data;
  }

  /**
   * Remove um registro de uma collection.
   * @param collection - Nome da collection.
   * @param id - ID do registro.
   */
  async delete(collection: string, id: string | number): Promise<void> {
    await this.client.delete(\`/api/\${collection}/\${id}\`);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'cms', 'strapi.service.ts'), `import axios, { type AxiosInstance } from 'axios';

const client: AxiosInstance = axios.create({
  baseURL: process.env.STRAPI_URL || 'http://localhost:1337',
  headers: {
    Authorization: \`Bearer \${process.env.STRAPI_API_TOKEN || ''}\`,
    'Content-Type': 'application/json',
  },
});

/**
 * Busca todos os registros de uma collection.
 *
 * Uso:
 *   import { find, findOne, create } from './integrations/cms/strapi.service.js';
 *
 *   const articles = await find('articles');
 *   const article = await findOne('articles', 1);
 *   const newArticle = await create('articles', { title: 'Hello' });
 *
 * @param collection - Nome da collection no Strapi (ex: 'articles', 'products').
 * @param params - Parametros de query (filtros, paginacao, etc).
 */
export async function find<T = any>(collection: string, params?: Record<string, any>): Promise<T[]> {
  const { data } = await client.get(\`/api/\${collection}\`, { params });
  return data.data;
}

/**
 * Busca um registro especifico de uma collection.
 * @param collection - Nome da collection.
 * @param id - ID do registro.
 */
export async function findOne<T = any>(collection: string, id: string | number): Promise<T> {
  const { data } = await client.get(\`/api/\${collection}/\${id}\`);
  return data.data;
}

/**
 * Cria um novo registro em uma collection.
 * @param collection - Nome da collection.
 * @param body - Dados do novo registro.
 */
export async function create<T = any>(collection: string, body: Record<string, any>): Promise<T> {
  const { data } = await client.post(\`/api/\${collection}\`, { data: body });
  return data.data;
}

/**
 * Atualiza um registro existente.
 * @param collection - Nome da collection.
 * @param id - ID do registro.
 * @param body - Dados a atualizar.
 */
export async function update<T = any>(collection: string, id: string | number, body: Record<string, any>): Promise<T> {
  const { data } = await client.put(\`/api/\${collection}/\${id}\`, { data: body });
  return data.data;
}

/**
 * Remove um registro de uma collection.
 * @param collection - Nome da collection.
 * @param id - ID do registro.
 */
export async function remove(collection: string, id: string | number): Promise<void> {
  await client.delete(\`/api/\${collection}/\${id}\`);
}
`);
  }

  dependencies['axios'] = deps.axios;
};
