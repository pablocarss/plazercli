import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const elasticsearchInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, dockerServices } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'search'));

  envEntries.push(
    { key: 'ELASTICSEARCH_NODE', value: 'http://localhost:9200', category: 'Elasticsearch' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'elasticsearch.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from '@elastic/elasticsearch';

@Injectable()
export class ElasticsearchService {
  private client: Client;

  constructor(private configService: ConfigService) {
    this.client = new Client({
      node: this.configService.get('ELASTICSEARCH_NODE', 'http://localhost:9200'),
    });
  }

  async search(index: string, query: Record<string, any>) {
    return this.client.search({
      index,
      body: { query },
    });
  }

  async index(index: string, id: string, document: Record<string, any>) {
    return this.client.index({
      index,
      id,
      body: document,
    });
  }

  async delete(index: string, id: string) {
    return this.client.delete({
      index,
      id,
    });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'elasticsearch.module.ts'), `import { Global, Module } from '@nestjs/common';
import { ElasticsearchService } from './elasticsearch.service';

@Global()
@Module({
  providers: [ElasticsearchService],
  exports: [ElasticsearchService],
})
export class ElasticsearchModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'search', 'elasticsearch.ts'), `import { Client } from '@elastic/elasticsearch';

const client = new Client({
  node: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
});

export async function search(index: string, query: Record<string, any>) {
  return client.search({
    index,
    body: { query },
  });
}

export async function index(indexName: string, id: string, document: Record<string, any>) {
  return client.index({
    index: indexName,
    id,
    body: document,
  });
}

export async function deleteDoc(index: string, id: string) {
  return client.delete({
    index,
    id,
  });
}

export default { search, index, deleteDoc };
`);
  }

  dependencies['@elastic/elasticsearch'] = deps['@elastic/elasticsearch'];

  dockerServices.push(`  elasticsearch:\n    image: docker.elastic.co/elasticsearch/elasticsearch:8.16.0\n    ports:\n      - "9200:9200"\n      - "9300:9300"\n    environment:\n      discovery.type: single-node\n      xpack.security.enabled: "false"\n      ES_JAVA_OPTS: "-Xms512m -Xmx512m"\n    volumes:\n      - elasticsearch_data:/usr/share/elasticsearch/data`);
};
