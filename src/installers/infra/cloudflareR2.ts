import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const cloudflareR2Installer: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'storage'));

  envEntries.push(
    { key: 'R2_ACCESS_KEY_ID', value: '', category: 'Cloudflare R2' },
    { key: 'R2_SECRET_ACCESS_KEY', value: '', category: 'Cloudflare R2' },
    { key: 'R2_ENDPOINT', value: '', category: 'Cloudflare R2', comment: 'https://<account-id>.r2.cloudflarestorage.com' },
    { key: 'R2_BUCKET', value: '', category: 'Cloudflare R2' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'r2.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class R2Service {
  private client: S3Client;
  private bucket: string;

  constructor(private configService: ConfigService) {
    this.bucket = this.configService.get('R2_BUCKET', '');
    this.client = new S3Client({
      region: 'auto',
      endpoint: this.configService.get('R2_ENDPOINT', ''),
      credentials: {
        accessKeyId: this.configService.get('R2_ACCESS_KEY_ID', ''),
        secretAccessKey: this.configService.get('R2_SECRET_ACCESS_KEY', ''),
      },
    });
  }

  async upload(key: string, body: Buffer, contentType?: string): Promise<string> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType || 'application/octet-stream',
      }),
    );
    return key;
  }

  async download(key: string): Promise<Buffer> {
    const response = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
    const stream = response.Body as NodeJS.ReadableStream;
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }

  async getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });
    return getSignedUrl(this.client, command, { expiresIn });
  }

  async delete(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'r2.module.ts'), `import { Global, Module } from '@nestjs/common';
import { R2Service } from './r2.service';

@Global()
@Module({
  providers: [R2Service],
  exports: [R2Service],
})
export class R2Module {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'r2.ts'), `import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl as presign } from '@aws-sdk/s3-request-presigner';

const BUCKET = process.env.R2_BUCKET || '';

const r2Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT || '',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
  },
});

export async function upload(key: string, body: Buffer, contentType?: string): Promise<string> {
  await r2Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: key,
      Body: body,
      ContentType: contentType || 'application/octet-stream',
    }),
  );
  return key;
}

export async function download(key: string): Promise<Buffer> {
  const response = await r2Client.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
  );
  const stream = response.Body as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export async function getSignedUrl(key: string, expiresIn = 3600): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET,
    Key: key,
  });
  return presign(r2Client, command, { expiresIn });
}

export async function deleteFile(key: string): Promise<void> {
  await r2Client.send(
    new DeleteObjectCommand({
      Bucket: BUCKET,
      Key: key,
    }),
  );
}

export default { upload, download, getSignedUrl, deleteFile };
`);
  }

  dependencies['@aws-sdk/client-s3'] = deps['@aws-sdk/client-s3'];
  dependencies['@aws-sdk/s3-request-presigner'] = deps['@aws-sdk/s3-request-presigner'];
};
