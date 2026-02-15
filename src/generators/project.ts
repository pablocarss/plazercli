import path from 'path';
import chalk from 'chalk';
import type { ProjectConfig, EnvEntry } from '../types/config.js';
import type { InstallerOptions } from '../types/installers.js';
import { generateBase } from './base.js';
import { generateFrontend } from './frontend.js';
import { generateBackend } from './backend.js';
import { generateDocker } from './docker.js';
import { generateEnv } from './env.js';
import { generateReadme } from './readme.js';
import { generateWiring } from './wiring.js';
import { generateLiz } from './liz.js';
import { generateCICD } from './cicd.js';
import { setupTailwind } from './tailwind.js';
import { buildInstallerMap } from '../installers/index.js';
import { withSpinner } from '../helpers/spinner.js';
import { installDependencies } from '../helpers/runtime.js';
import { initGit } from '../helpers/git.js';
import { logger } from '../helpers/logger.js';
import { readPackageJson, writePackageJson, sortDeps } from '../helpers/packages.js';
import { getRunCommand } from '../helpers/runtime.js';

export async function generateProject(config: ProjectConfig): Promise<void> {
  const projectDir = config.projectDir;
  const apiDir = path.join(projectDir, 'apps', 'api');
  const webDir = path.join(projectDir, 'apps', 'web');

  const envEntries: EnvEntry[] = [];
  const dependencies: Record<string, string> = {};
  const devDependencies: Record<string, string> = {};
  const scripts: Record<string, string> = {};
  const dockerServices: string[] = [];

  const opts: InstallerOptions = {
    config,
    projectDir,
    apiDir,
    webDir,
    envEntries,
    dependencies,
    devDependencies,
    scripts,
    dockerServices,
  };

  console.log(chalk.cyan('\n  Liz esta preparando seu projeto...\n'));

  // 1. Base monorepo structure
  await withSpinner('Criando estrutura do monorepo...', async () => {
    await generateBase(config);
  });

  // 2. Frontend
  await withSpinner(`Configurando frontend (${config.frontend})...`, async () => {
    await generateFrontend(config, webDir);
  });

  // 3. Backend
  await withSpinner(`Configurando backend (${config.backend})...`, async () => {
    await generateBackend(config, apiDir);
  });

  // 4. Run installers
  const installerMap = buildInstallerMap(config);
  for (const [name, entry] of Object.entries(installerMap)) {
    if (entry.inUse) {
      await withSpinner(`Configurando ${name}...`, async () => {
        await entry.installer(opts);
      });
    }
  }

  // 5. Merge accumulated dependencies into API package.json
  if (Object.keys(dependencies).length > 0 || Object.keys(devDependencies).length > 0 || Object.keys(scripts).length > 0) {
    const apiPkg = await readPackageJson(apiDir);
    if (!apiPkg.dependencies) apiPkg.dependencies = {};
    if (!apiPkg.devDependencies) apiPkg.devDependencies = {};
    if (!apiPkg.scripts) apiPkg.scripts = {};
    Object.assign(apiPkg.dependencies, dependencies);
    Object.assign(apiPkg.devDependencies, devDependencies);
    Object.assign(apiPkg.scripts, scripts);
    await writePackageJson(apiDir, sortDeps(apiPkg));
  }

  // 6. Auto-wiring: connect all modules in the main app file
  await withSpinner('Conectando modulos automaticamente...', async () => {
    await generateWiring(config, apiDir);
  });

  // 7. Tailwind CSS setup
  if (config.tailwind) {
    await withSpinner('Configurando Tailwind CSS + paginas SaaS...', async () => {
      await setupTailwind(config, webDir);
    });
  }

  // 8. Docker compose
  if (config.database !== 'none' || config.redis || config.queue === 'rabbitmq' || config.minio) {
    await withSpinner('Gerando docker-compose.yml...', async () => {
      await generateDocker(config, projectDir, dockerServices);
    });
  }

  // 9. CI/CD
  if (config.cicd) {
    await withSpinner('Gerando CI/CD (GitHub Actions + Dockerfiles)...', async () => {
      await generateCICD(config, projectDir);
    });
  }

  // 10. Environment files
  await withSpinner('Gerando arquivos .env...', async () => {
    await generateEnv(config, apiDir, envEntries);
  });

  // 11. README
  await withSpinner('Gerando README.md...', async () => {
    await generateReadme(config, projectDir);
  });

  // 12. Liz - AI Agent config
  await withSpinner('Configurando Liz (AI Agent)...', async () => {
    await generateLiz(config, projectDir);
  });

  // 13. Install dependencies
  let installResult: { success: boolean; fallback?: string } = { success: false };
  try {
    await withSpinner(`Instalando dependencias (${config.runtime})...`, async () => {
      installResult = await installDependencies(projectDir, config.runtime);
    });
    if (installResult.fallback) {
      logger.warn(`${config.runtime} nao encontrado. Dependencias instaladas com ${installResult.fallback}.`);
    }
  } catch {
    logger.warn(`Nao foi possivel instalar dependencias automaticamente.`);
    logger.info(`Rode manualmente: cd ${config.projectName} && ${config.runtime} install`);
  }

  // 14. Git init
  try {
    await withSpinner('Inicializando repositorio git...', async () => {
      await initGit(projectDir);
    });
  } catch {
    logger.warn('Git nao encontrado. Inicialize manualmente com: git init');
  }

  // 15. Print success & next steps
  printNextSteps(config, installResult.success);
}

function printNextSteps(config: ProjectConfig, depsInstalled = true): void {
  const runCmd = getRunCommand(config.runtime);
  const hasDocker = config.database !== 'none' || config.redis || config.queue === 'rabbitmq' || config.minio;

  const authMethods = [
    config.auth.jwt && 'JWT',
    config.auth.magicLink && 'Magic Link',
    config.auth.googleOAuth && 'Google OAuth',
  ].filter(Boolean);

  const integrations = Object.entries(config.integrations)
    .filter(([, v]) => v)
    .map(([k]) => k);

  console.log(
    chalk.bold.green(`
  ╔═══════════════════════════════════════════════════╗
  ║                                                   ║
  ║   Projeto "${config.projectName}" criado!          ║
  ║       Tudo configurado pela Liz                   ║
  ║                                                   ║
  ╚═══════════════════════════════════════════════════╝
`)
  );

  console.log(chalk.bold.white('  O que a Liz configurou pra voce:\n'));

  console.log(chalk.green('  + ') + chalk.white(`Frontend ${chalk.cyan(config.frontend)} pronto em apps/web/`));
  console.log(chalk.green('  + ') + chalk.white(`Backend ${chalk.cyan(config.backend)} pronto em apps/api/`));

  if (config.database !== 'none') {
    console.log(chalk.green('  + ') + chalk.white(`Banco ${chalk.cyan(config.database)} configurado`));
  }
  if (authMethods.length > 0) {
    console.log(chalk.green('  + ') + chalk.white(`Autenticacao: ${chalk.cyan(authMethods.join(', '))}`));
  }
  if (config.rbac) {
    console.log(chalk.green('  + ') + chalk.white(`RBAC com roles e permissoes (CASL)`));
  }
  if (config.organizations) {
    console.log(chalk.green('  + ') + chalk.white(`Organizations/Workspaces com convites`));
  }
  if (config.stripeBilling) {
    console.log(chalk.green('  + ') + chalk.white(`Stripe Billing com planos e assinaturas`));
  }
  if (config.zod) {
    console.log(chalk.green('  + ') + chalk.white(`Zod validation para input seguro`));
  }
  if (config.rateLimiting) {
    console.log(chalk.green('  + ') + chalk.white(`Rate Limiting para protecao da API`));
  }
  if (config.logging) {
    console.log(chalk.green('  + ') + chalk.white(`Pino logging estruturado`));
  }
  if (config.swagger) {
    console.log(chalk.green('  + ') + chalk.white(`Swagger/OpenAPI docs em /api/docs`));
  }
  if (config.redis) {
    console.log(chalk.green('  + ') + chalk.white(`Redis configurado`));
  }
  if (config.queue !== 'none') {
    console.log(chalk.green('  + ') + chalk.white(`Filas ${chalk.cyan(config.queue)} com worker`));
  }
  if (config.smtp) {
    console.log(chalk.green('  + ') + chalk.white(`SMTP com servico de email`));
  }
  if (config.minio) {
    console.log(chalk.green('  + ') + chalk.white(`MinIO storage`));
  }
  if (config.multiTenant) {
    console.log(chalk.green('  + ') + chalk.white(`Multi-tenant com middleware`));
  }
  if (config.websockets) {
    console.log(chalk.green('  + ') + chalk.white(`WebSockets (Socket.IO) para tempo real`));
  }
  if (config.tailwind) {
    console.log(chalk.green('  + ') + chalk.white(`Tailwind CSS + paginas SaaS prontas`));
  }
  if (config.cicd) {
    console.log(chalk.green('  + ') + chalk.white(`CI/CD (GitHub Actions + Dockerfiles)`));
  }
  if (config.pm2) {
    console.log(chalk.green('  + ') + chalk.white(`PM2 com cluster mode`));
  }
  if (integrations.length > 0) {
    console.log(chalk.green('  + ') + chalk.white(`Integracoes: ${chalk.cyan(integrations.join(', '))}`));
  }
  console.log(chalk.green('  + ') + chalk.white(`Liz (AI Agent) configurada`));

  if (hasDocker) {
    console.log(chalk.green('  + ') + chalk.white(`Docker Compose com todos os servicos`));
  }

  console.log(chalk.bold.white('\n  Proximos passos:\n'));

  let step = 1;
  console.log(chalk.white(`  ${step}. ${chalk.cyan(`cd ${config.projectName}`)}`));
  step++;

  if (!depsInstalled) {
    console.log(chalk.white(`  ${step}. ${chalk.cyan(`${config.runtime} install`)}`));
    step++;
  }

  if (hasDocker) {
    console.log(chalk.white(`  ${step}. ${chalk.cyan('docker compose up -d')}`));
    console.log(chalk.gray('     Sobe banco, redis, minio, etc em containers'));
    step++;
  }

  if (config.usePrisma) {
    console.log(chalk.white(`  ${step}. ${chalk.cyan('cd apps/api && npx prisma db push && cd ../..')}`));
    console.log(chalk.gray('     Cria as tabelas no banco de dados'));
    step++;
  }

  console.log(chalk.white(`  ${step}. ${chalk.cyan(`${runCmd} dev`)}`));
  console.log(chalk.gray('     Inicia frontend e API em modo desenvolvimento'));

  console.log(chalk.bold.white('\n  URLs:\n'));
  console.log(chalk.white(`  Frontend:  ${chalk.cyan('http://localhost:3000')}`));
  console.log(chalk.white(`  API:       ${chalk.cyan('http://localhost:3001')}`));
  console.log(chalk.white(`  Health:    ${chalk.cyan('http://localhost:3001/api/health')}`));
  if (config.swagger) {
    console.log(chalk.white(`  Docs:      ${chalk.cyan('http://localhost:3001/api/docs')}`));
  }
  if (config.usePrisma) {
    console.log(chalk.white(`  DB Studio: ${chalk.cyan('npx prisma studio')} (na pasta apps/api)`));
  }
  if (config.queue === 'rabbitmq') {
    console.log(chalk.white(`  RabbitMQ:  ${chalk.cyan('http://localhost:15672')} (guest/guest)`));
  }
  if (config.minio) {
    console.log(chalk.white(`  MinIO:     ${chalk.cyan('http://localhost:9001')} (minioadmin/minioadmin)`));
  }

  if (config.pm2) {
    console.log(chalk.bold.white('\n  Producao com PM2:\n'));
    console.log(chalk.white(`  ${chalk.cyan(`${runCmd} build`)} && ${chalk.cyan('pm2 start ecosystem.config.cjs')}`));
  }

  console.log(chalk.gray(`\n  Precisa de ajuda? A Liz esta disponivel no seu editor.`));
  console.log(chalk.gray(`  Documentacao: https://github.com/pablocarss/plazercli\n`));
}
