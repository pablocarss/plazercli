import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const cloudinaryInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'storage'));

  envEntries.push(
    { key: 'CLOUDINARY_CLOUD_NAME', value: '', category: 'Cloudinary' },
    { key: 'CLOUDINARY_API_KEY', value: '', category: 'Cloudinary' },
    { key: 'CLOUDINARY_API_SECRET', value: '', category: 'Cloudinary' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'cloudinary.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor(private configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get('CLOUDINARY_CLOUD_NAME', ''),
      api_key: this.configService.get('CLOUDINARY_API_KEY', ''),
      api_secret: this.configService.get('CLOUDINARY_API_SECRET', ''),
    });
  }

  /**
   * Faz upload de um arquivo para o Cloudinary.
   * @param file - Buffer ou caminho do arquivo.
   * @param folder - Pasta no Cloudinary (opcional).
   */
  async upload(file: Buffer | string, folder?: string): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const uploadOptions: Record<string, any> = {};
      if (folder) uploadOptions.folder = folder;

      if (Buffer.isBuffer(file)) {
        const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
          if (error || !result) return reject(error);
          resolve(result);
        });
        stream.end(file);
      } else {
        cloudinary.uploader.upload(file, uploadOptions, (error, result) => {
          if (error || !result) return reject(error);
          resolve(result);
        });
      }
    });
  }

  /**
   * Retorna a URL publica de um recurso pelo publicId.
   */
  getUrl(publicId: string, options?: { width?: number; height?: number; crop?: string }): string {
    return cloudinary.url(publicId, {
      secure: true,
      ...options,
    });
  }

  /**
   * Remove um recurso do Cloudinary pelo publicId.
   */
  async destroy(publicId: string): Promise<{ result: string }> {
    return cloudinary.uploader.destroy(publicId);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'storage', 'cloudinary.service.ts'), `import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || '',
  api_key: process.env.CLOUDINARY_API_KEY || '',
  api_secret: process.env.CLOUDINARY_API_SECRET || '',
});

/**
 * Faz upload de um arquivo para o Cloudinary.
 * @param file - Buffer ou caminho do arquivo.
 * @param folder - Pasta no Cloudinary (opcional).
 */
export async function upload(file: Buffer | string, folder?: string): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const uploadOptions: Record<string, any> = {};
    if (folder) uploadOptions.folder = folder;

    if (Buffer.isBuffer(file)) {
      const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error || !result) return reject(error);
        resolve(result);
      });
      stream.end(file);
    } else {
      cloudinary.uploader.upload(file, uploadOptions, (error, result) => {
        if (error || !result) return reject(error);
        resolve(result);
      });
    }
  });
}

/**
 * Retorna a URL publica de um recurso pelo publicId.
 */
export function getUrl(publicId: string, options?: { width?: number; height?: number; crop?: string }): string {
  return cloudinary.url(publicId, {
    secure: true,
    ...options,
  });
}

/**
 * Remove um recurso do Cloudinary pelo publicId.
 */
export async function destroy(publicId: string): Promise<{ result: string }> {
  return cloudinary.uploader.destroy(publicId);
}
`);
  }

  dependencies['cloudinary'] = deps.cloudinary;
};
