import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const playwrightInstaller: InstallerFn = async (opts) => {
  const { projectDir, devDependencies, scripts } = opts;

  await ensureDir(path.join(projectDir, 'e2e'));

  // playwright.config.ts na raiz do projeto
  await writeFile(path.join(projectDir, 'playwright.config.ts'), `import { defineConfig, devices } from '@playwright/test';

/**
 * Configuracao do Playwright para testes E2E.
 *
 * Documentacao: https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
  ],
  /* Descomente para iniciar o servidor automaticamente antes dos testes */
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
`);

  // Teste de exemplo
  await writeFile(path.join(projectDir, 'e2e', 'home.spec.ts'), `import { test, expect } from '@playwright/test';

test.describe('Pagina Inicial', () => {
  test('deve carregar a pagina inicial', async ({ page }) => {
    await page.goto('/');

    // Verifica se a pagina carregou
    await expect(page).toHaveTitle(/.+/);
  });

  test('deve estar acessivel', async ({ page }) => {
    await page.goto('/');

    // Verifica se nao ha erros de console criticos
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.waitForLoadState('networkidle');

    // Pagina nao deve ter erros de JavaScript
    expect(errors.length).toBe(0);
  });

  test('deve ter viewport responsivo', async ({ page }) => {
    await page.goto('/');

    // Verifica se o conteudo se adapta ao viewport
    const viewport = page.viewportSize();
    expect(viewport).toBeTruthy();
  });
});
`);

  devDependencies['@playwright/test'] = deps['@playwright/test'];

  scripts['test:e2e'] = 'playwright test';
};
