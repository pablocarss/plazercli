import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const minioInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'storage'));

  envEntries.push(
    { key: 'MINIO_ENDPOINT', value: 'localhost', category: 'MinIO Storage' },
    { key: 'MINIO_PORT', value: '9000', category: 'MinIO Storage' },
    { key: 'MINIO_ACCESS_KEY', value: 'minioadmin', category: 'MinIO Storage' },
    { key: 'MINIO_SECRET_KEY', value: 'minioadmin', category: 'MinIO Storage' },
    { key: 'MINIO_BUCKET', value: config.projectName.replace(/-/g, '-'), category: 'MinIO Storage' },
    { key: 'MINIO_USE_SSL', value: 'false', category: 'MinIO Storage' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'storage.service.ts'), `import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';

@Injectable()
export class StorageService implements OnModuleInit {
  private client: Minio.Client;
  private bucket: string;

  constructor(private configService: ConfigService) {
    this.bucket = this.configService.get('MINIO_BUCKET', '${config.projectName}');
    this.client = new Minio.Client({
      endPoint: this.configService.get('MINIO_ENDPOINT', 'localhost'),
      port: this.configService.get('MINIO_PORT', 9000),
      useSSL: this.configService.get('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get('MINIO_ACCESS_KEY', 'minioadmin'),
      secretKey: this.configService.get('MINIO_SECRET_KEY', 'minioadmin'),
    });
  }

  async onModuleInit() {
    const exists = await this.client.bucketExists(this.bucket);
    if (!exists) {
      await this.client.makeBucket(this.bucket);
      console.log(\`Bucket "\${this.bucket}" criado\`);
    }
  }

  async upload(fileName: string, buffer: Buffer, contentType?: string): Promise<string> {
    await this.client.putObject(this.bucket, fileName, buffer, buffer.length, {
      'Content-Type': contentType || 'application/octet-stream',
    });
    return fileName;
  }

  async getFileUrl(fileName: string, expirySeconds = 3600): Promise<string> {
    return this.client.presignedGetObject(this.bucket, fileName, expirySeconds);
  }

  async delete(fileName: string): Promise<void> {
    await this.client.removeObject(this.bucket, fileName);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'storage.module.ts'), `import { Global, Module } from '@nestjs/common';
import { StorageService } from './storage.service';

@Global()
@Module({
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'storage.ts'), `import * as Minio from 'minio';

const BUCKET = process.env.MINIO_BUCKET || '${config.projectName}';

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || 'localhost',
  port: Number(process.env.MINIO_PORT) || 9000,
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
});

export async function initStorage(): Promise<void> {
  const exists = await minioClient.bucketExists(BUCKET);
  if (!exists) {
    await minioClient.makeBucket(BUCKET);
    console.log(\`Bucket "\${BUCKET}" criado\`);
  }
}

export async function upload(fileName: string, buffer: Buffer, contentType?: string): Promise<string> {
  await minioClient.putObject(BUCKET, fileName, buffer, buffer.length, {
    'Content-Type': contentType || 'application/octet-stream',
  });
  return fileName;
}

export async function getFileUrl(fileName: string, expirySeconds = 3600): Promise<string> {
  return minioClient.presignedGetObject(BUCKET, fileName, expirySeconds);
}

export async function deleteFile(fileName: string): Promise<void> {
  await minioClient.removeObject(BUCKET, fileName);
}

export default { initStorage, upload, getFileUrl, deleteFile };
`);
  }

  dependencies['minio'] = deps.minio;
};
