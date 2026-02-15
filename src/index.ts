import { parseArgs } from './cli/args.js';
import { runPrompts } from './cli/prompts.js';
import { printBanner, printSummary, logger } from './helpers/logger.js';
import { generateProject } from './generators/project.js';
import { confirm } from '@inquirer/prompts';
import type { ProjectConfig } from './types/config.js';
import chalk from 'chalk';
import fs from 'fs-extra';

async function main() {
  const flags = parseArgs();

  printBanner();
  const config = await runPrompts(flags);

  // --save-config: save config to file
  if (flags.saveConfig) {
    const configToSave = { ...config };
    delete (configToSave as Record<string, unknown>).projectDir;
    await fs.writeFile(flags.saveConfig, JSON.stringify(configToSave, null, 2), 'utf-8');
    logger.success(`Configuracao salva em ${flags.saveConfig}`);
  }

  printSummary(config);

  // --dry-run: show what would be generated without creating files
  if (flags.dryRun) {
    printDryRun(config);
    return;
  }

  const confirmed = flags.yes || await confirm({
    message: 'Confirma a criacao do projeto com essas configuracoes?',
    default: true,
  });

  if (!confirmed) {
    logger.warn('Criacao cancelada.');
    process.exit(0);
  }

  await generateProject(config);
}

function printDryRun(config: ProjectConfig): void {
  console.log(chalk.bold.yellow('\n  --- DRY RUN (nenhum arquivo sera criado) ---\n'));

  const features: string[] = [];

  features.push(`apps/api/ (${config.backend})`);
  features.push(`apps/web/ (${config.frontend})`);

  if (config.database !== 'none') features.push(`Banco: ${config.database}`);
  if (config.usePrisma) features.push('prisma/schema.prisma');
  if (config.rbac) features.push('src/rbac/ (roles + guards)');
  if (config.organizations) features.push('src/organizations/ (CRUD + convites)');
  if (config.stripeBilling) features.push('src/billing/ (Stripe subscriptions)');
  if (config.zod) features.push('src/common/validation/ (Zod schemas)');
  if (config.rateLimiting) features.push('Rate limiting middleware');
  if (config.logging) features.push('Pino structured logging');
  if (config.swagger) features.push('Swagger/OpenAPI em /api/docs');
  if (config.redis) features.push('Redis (ioredis)');
  if (config.smtp) features.push('SMTP email service');
  if (config.websockets) features.push('WebSockets (Socket.IO)');
  if (config.tailwind) features.push('Tailwind CSS + paginas SaaS');
  if (config.cicd) features.push('GitHub Actions + Dockerfiles');
  if (config.minio) features.push('MinIO storage');
  if (config.pm2) features.push('PM2 ecosystem config');
  if (config.i18n) features.push('i18n (pt-BR + en)');

  features.push('docker-compose.yml');
  features.push('.env + .env.example');
  features.push('README.md');
  features.push('CLAUDE.md + AGENTS.md (Liz AI)');

  console.log(chalk.white('  Arquivos e features que seriam gerados:\n'));
  for (const f of features) {
    console.log(chalk.cyan('    + ') + chalk.white(f));
  }
  console.log(chalk.bold.yellow('\n  Rode sem --dry-run para criar o projeto.\n'));
}

main().catch((error) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
