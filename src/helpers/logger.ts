import chalk from 'chalk';

export const logger = {
  info: (msg: string) => console.log(chalk.cyan('  ℹ'), msg),
  success: (msg: string) => console.log(chalk.green('  ✔'), msg),
  warn: (msg: string) => console.log(chalk.yellow('  ⚠'), msg),
  error: (msg: string) => console.log(chalk.red('  ✖'), msg),
  step: (msg: string) => console.log(chalk.blue('  →'), msg),
  title: (msg: string) => console.log(chalk.bold.white(`\n  ${msg}\n`)),
  blank: () => console.log(),
};

export function printBanner() {
  console.log(
    chalk.bold.cyan(`
  ╔═══════════════════════════════════════════════╗
  ║                                               ║
  ║          🚀  PlazerCLI  v1.0                  ║
  ║     Fullstack Boilerplate Generator           ║
  ║                                               ║
  ║     Oi! Eu sou a Liz, sua assistente.         ║
  ║     Vou configurar seu projeto inteiro.       ║
  ║                                               ║
  ╚═══════════════════════════════════════════════╝
`)
  );
}

export function printSummary(config: {
  projectName: string;
  frontend: string;
  backend: string;
  database: string;
  auth: { jwt: boolean; magicLink: boolean; googleOAuth: boolean };
  queue: string;
  redis: boolean;
  smtp: boolean;
  minio: boolean;
  pm2: boolean;
  multiTenant: boolean;
  integrations: Record<string, boolean>;
}) {
  const authMethods = [
    config.auth.jwt && 'JWT',
    config.auth.magicLink && 'Magic Link',
    config.auth.googleOAuth && 'Google OAuth',
  ].filter(Boolean);

  const integrations = Object.entries(config.integrations)
    .filter(([, v]) => v)
    .map(([k]) => k);

  const infra = [
    config.redis && 'Redis',
    config.smtp && 'SMTP',
    config.minio && 'MinIO',
    config.pm2 && 'PM2',
    config.multiTenant && 'Multi-tenant',
  ].filter(Boolean);

  console.log(chalk.bold.white('\n  📋 Liz preparou o resumo do projeto:\n'));
  console.log(chalk.white(`  Projeto:       ${chalk.cyan(config.projectName)}`));
  console.log(chalk.white(`  Frontend:      ${chalk.cyan(config.frontend)}`));
  console.log(chalk.white(`  Backend:       ${chalk.cyan(config.backend)}`));
  console.log(chalk.white(`  Banco de dados: ${chalk.cyan(config.database)}`));
  if (authMethods.length > 0) {
    console.log(chalk.white(`  Autenticação:  ${chalk.cyan(authMethods.join(', '))}`));
  }
  if (config.queue !== 'none') {
    console.log(chalk.white(`  Filas:         ${chalk.cyan(config.queue)}`));
  }
  if (infra.length > 0) {
    console.log(chalk.white(`  Infra:         ${chalk.cyan(infra.join(', '))}`));
  }
  if (integrations.length > 0) {
    console.log(chalk.white(`  Integrações:   ${chalk.cyan(integrations.join(', '))}`));
  }
  console.log();
}
