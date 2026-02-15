import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const algoliaInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'search'));

  envEntries.push(
    { key: 'ALGOLIA_APP_ID', value: '', category: 'Algolia', comment: 'Obtenha em https://www.algolia.com/account/api-keys' },
    { key: 'ALGOLIA_API_KEY', value: '', category: 'Algolia', comment: 'Admin API Key' },
    { key: 'ALGOLIA_SEARCH_KEY', value: '', category: 'Algolia', comment: 'Search-Only API Key' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'algolia.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { algoliasearch, type SearchClient } from 'algoliasearch';

@Injectable()
export class AlgoliaService {
  private client: SearchClient;

  constructor(private configService: ConfigService) {
    this.client = algoliasearch(
      this.configService.get('ALGOLIA_APP_ID', ''),
      this.configService.get('ALGOLIA_API_KEY', ''),
    );
  }

  async search(indexName: string, query: string) {
    return this.client.searchSingleIndex({
      indexName,
      searchParams: { query },
    });
  }

  async addObjects(indexName: string, objects: Record<string, any>[]) {
    return this.client.saveObjects({
      indexName,
      objects,
    });
  }

  async deleteObject(indexName: string, objectId: string) {
    return this.client.deleteObject({
      indexName,
      objectID: objectId,
    });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'algolia.module.ts'), `import { Global, Module } from '@nestjs/common';
import { AlgoliaService } from './algolia.service';

@Global()
@Module({
  providers: [AlgoliaService],
  exports: [AlgoliaService],
})
export class AlgoliaModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'algolia.ts'), `import { algoliasearch } from 'algoliasearch';

const client = algoliasearch(
  process.env.ALGOLIA_APP_ID || '',
  process.env.ALGOLIA_API_KEY || '',
);

export async function search(indexName: string, query: string) {
  return client.searchSingleIndex({
    indexName,
    searchParams: { query },
  });
}

export async function addObjects(indexName: string, objects: Record<string, any>[]) {
  return client.saveObjects({
    indexName,
    objects,
  });
}

export async function deleteObject(indexName: string, objectId: string) {
  return client.deleteObject({
    indexName,
    objectID: objectId,
  });
}

export default { search, addObjects, deleteObject };
`);
  }

  dependencies['algoliasearch'] = deps.algoliasearch;
};
