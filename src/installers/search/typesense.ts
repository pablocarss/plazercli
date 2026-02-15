import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const typesenseInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, dockerServices } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'search'));

  envEntries.push(
    { key: 'TYPESENSE_HOST', value: 'localhost', category: 'Typesense' },
    { key: 'TYPESENSE_PORT', value: '8108', category: 'Typesense' },
    { key: 'TYPESENSE_API_KEY', value: '', category: 'Typesense', comment: 'API Key do Typesense' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'typesense.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Typesense from 'typesense';

@Injectable()
export class TypesenseService {
  private client: Typesense.Client;

  constructor(private configService: ConfigService) {
    this.client = new Typesense.Client({
      nodes: [{
        host: this.configService.get('TYPESENSE_HOST', 'localhost'),
        port: parseInt(this.configService.get('TYPESENSE_PORT', '8108'), 10),
        protocol: 'http',
      }],
      apiKey: this.configService.get('TYPESENSE_API_KEY', ''),
    });
  }

  async search(collection: string, query: string, queryBy: string) {
    return this.client.collections(collection).documents().search({
      q: query,
      query_by: queryBy,
    });
  }

  async addDocument(collection: string, document: Record<string, any>) {
    return this.client.collections(collection).documents().create(document);
  }

  async deleteDocument(collection: string, documentId: string) {
    return this.client.collections(collection).documents(documentId).delete();
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'typesense.module.ts'), `import { Global, Module } from '@nestjs/common';
import { TypesenseService } from './typesense.service';

@Global()
@Module({
  providers: [TypesenseService],
  exports: [TypesenseService],
})
export class TypesenseModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'typesense.ts'), `import Typesense from 'typesense';

const client = new Typesense.Client({
  nodes: [{
    host: process.env.TYPESENSE_HOST || 'localhost',
    port: parseInt(process.env.TYPESENSE_PORT || '8108', 10),
    protocol: 'http',
  }],
  apiKey: process.env.TYPESENSE_API_KEY || '',
});

export async function search(collection: string, query: string, queryBy: string) {
  return client.collections(collection).documents().search({
    q: query,
    query_by: queryBy,
  });
}

export async function addDocument(collection: string, document: Record<string, any>) {
  return client.collections(collection).documents().create(document);
}

export async function deleteDocument(collection: string, documentId: string) {
  return client.collections(collection).documents(documentId).delete();
}

export default { search, addDocument, deleteDocument };
`);
  }

  dependencies['typesense'] = deps.typesense;

  dockerServices.push(`  typesense:\n    image: typesense/typesense:27.1\n    ports:\n      - "8108:8108"\n    environment:\n      TYPESENSE_API_KEY: \${TYPESENSE_API_KEY:-xyz}\n      TYPESENSE_DATA_DIR: /data\n    volumes:\n      - typesense_data:/data`);
};
