import type { InstallerFn } from '../../types/installers.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const compressionInstaller: InstallerFn = async (opts) => {
  const { config, dependencies, devDependencies } = opts;

  if (config.backend === 'fastify') {
    dependencies['@fastify/compress'] = deps['@fastify/compress'];
  } else {
    // NestJS e Express usam o pacote compression
    dependencies['compression'] = deps.compression;
    devDependencies['@types/compression'] = deps['@types/compression'];
  }
};
