import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const vitestInstaller: InstallerFn = async (opts) => {
  const { apiDir, devDependencies, scripts } = opts;

  await ensureDir(path.join(apiDir, 'src', '__tests__'));

  // vitest.config.ts at apiDir root
  await writeFile(path.join(apiDir, 'vitest.config.ts'), `import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.spec.ts'],
    setupFiles: ['src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
    },
  },
});
`);

  // Setup file
  await writeFile(path.join(apiDir, 'src', '__tests__', 'setup.ts'), `// Configuracao global dos testes
// Este arquivo e executado antes de todos os testes

beforeAll(() => {
  // Setup global antes de todos os testes
  process.env.NODE_ENV = 'test';
});

afterAll(() => {
  // Cleanup global apos todos os testes
});
`);

  // Sample health check test
  await writeFile(path.join(apiDir, 'src', '__tests__', 'health.spec.ts'), `import { describe, it, expect } from 'vitest';

describe('Health Check', () => {
  it('deve retornar status ok', () => {
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };

    expect(health.status).toBe('ok');
    expect(health.timestamp).toBeDefined();
    expect(health.uptime).toBeGreaterThan(0);
  });

  it('deve validar formato da resposta de health', () => {
    const health = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };

    expect(health).toHaveProperty('status');
    expect(health).toHaveProperty('timestamp');
    expect(health).toHaveProperty('uptime');
  });
});
`);

  devDependencies['vitest'] = deps.vitest;
  devDependencies['supertest'] = deps.supertest;
  devDependencies['@types/supertest'] = deps['@types/supertest'];

  scripts['test'] = 'vitest run';
  scripts['test:watch'] = 'vitest';
};
