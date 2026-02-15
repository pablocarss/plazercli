import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const meilisearchInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, dockerServices } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'search'));

  envEntries.push(
    { key: 'MEILISEARCH_HOST', value: 'http://localhost:7700', category: 'Meilisearch' },
    { key: 'MEILISEARCH_API_KEY', value: 'masterKey', category: 'Meilisearch' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'meilisearch.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MeiliSearch, type SearchParams, type Index } from 'meilisearch';

@Injectable()
export class MeilisearchService {
  private client: MeiliSearch;

  constructor(private configService: ConfigService) {
    this.client = new MeiliSearch({
      host: this.configService.get('MEILISEARCH_HOST', 'http://localhost:7700'),
      apiKey: this.configService.get('MEILISEARCH_API_KEY', 'masterKey'),
    });
  }

  async search(indexName: string, query: string, options?: SearchParams) {
    const index = this.client.index(indexName);
    return index.search(query, options);
  }

  async addDocuments(indexName: string, documents: Record<string, any>[]) {
    const index = this.client.index(indexName);
    return index.addDocuments(documents);
  }

  async deleteDocument(indexName: string, id: string | number) {
    const index = this.client.index(indexName);
    return index.deleteDocument(id);
  }

  async getIndex(indexName: string): Promise<Index> {
    return this.client.getIndex(indexName);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'meilisearch.module.ts'), `import { Global, Module } from '@nestjs/common';
import { MeilisearchService } from './meilisearch.service';

@Global()
@Module({
  providers: [MeilisearchService],
  exports: [MeilisearchService],
})
export class MeilisearchModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'meilisearch.ts'), `import { MeiliSearch, type SearchParams } from 'meilisearch';

const client = new MeiliSearch({
  host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
  apiKey: process.env.MEILISEARCH_API_KEY || 'masterKey',
});

export async function search(indexName: string, query: string, options?: SearchParams) {
  const index = client.index(indexName);
  return index.search(query, options);
}

export async function addDocuments(indexName: string, documents: Record<string, any>[]) {
  const index = client.index(indexName);
  return index.addDocuments(documents);
}

export async function deleteDocument(indexName: string, id: string | number) {
  const index = client.index(indexName);
  return index.deleteDocument(id);
}

export async function getIndex(indexName: string) {
  return client.getIndex(indexName);
}

export default { search, addDocuments, deleteDocument, getIndex };
`);
  }

  dependencies['meilisearch'] = deps.meilisearch;

  dockerServices.push(`  meilisearch:\n    image: getmeili/meilisearch:latest\n    ports:\n      - "7700:7700"\n    environment:\n      MEILI_MASTER_KEY: masterKey\n    volumes:\n      - meilisearch_data:/meili_data`);
};
