import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const uploadThingInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'storage'));

  envEntries.push(
    { key: 'UPLOADTHING_SECRET', value: '', category: 'UploadThing' },
    { key: 'UPLOADTHING_APP_ID', value: '', category: 'UploadThing' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'upload.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UTApi } from 'uploadthing/server';

@Injectable()
export class UploadService {
  private utapi: UTApi;

  constructor(private configService: ConfigService) {
    this.utapi = new UTApi({
      apiKey: this.configService.get('UPLOADTHING_SECRET', ''),
    });
  }

  /**
   * Faz upload de arquivos usando o UploadThing.
   */
  async uploadFiles(files: File[]): Promise<any[]> {
    const response = await this.utapi.uploadFiles(files);
    return response;
  }

  /**
   * Retorna a URL de um arquivo pelo key.
   */
  async getFileUrl(fileKey: string): Promise<string> {
    const urls = await this.utapi.getFileUrls([fileKey]);
    return urls.data[0]?.url ?? '';
  }

  /**
   * Remove um arquivo pelo key.
   */
  async deleteFile(fileKey: string): Promise<void> {
    await this.utapi.deleteFiles([fileKey]);
  }

  /**
   * Lista os arquivos enviados.
   */
  async listFiles() {
    return this.utapi.listFiles();
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'upload.service.ts'), `import { UTApi } from 'uploadthing/server';

const utapi = new UTApi({
  apiKey: process.env.UPLOADTHING_SECRET || '',
});

/**
 * Faz upload de arquivos usando o UploadThing.
 */
export async function uploadFiles(files: File[]): Promise<any[]> {
  const response = await utapi.uploadFiles(files);
  return response;
}

/**
 * Retorna a URL de um arquivo pelo key.
 */
export async function getFileUrl(fileKey: string): Promise<string> {
  const urls = await utapi.getFileUrls([fileKey]);
  return urls.data[0]?.url ?? '';
}

/**
 * Remove um arquivo pelo key.
 */
export async function deleteFile(fileKey: string): Promise<void> {
  await utapi.deleteFiles([fileKey]);
}

/**
 * Lista os arquivos enviados.
 */
export async function listFiles() {
  return utapi.listFiles();
}
`);
  }

  dependencies['uploadthing'] = deps.uploadthing;
};
