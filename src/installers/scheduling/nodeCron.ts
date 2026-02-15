import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const nodeCronInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'jobs'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'jobs', 'cron.service.ts'), `import { Injectable, OnModuleInit } from '@nestjs/common';
import * as cron from 'node-cron';

@Injectable()
export class CronService implements OnModuleInit {
  private tasks: cron.ScheduledTask[] = [];

  onModuleInit() {
    this.registerJobs();
    console.log('Cron jobs registrados');
  }

  /**
   * Registra todos os cron jobs da aplicacao.
   * Adicione novos jobs aqui.
   */
  registerJobs() {
    // Executa a cada minuto
    this.schedule('* * * * *', 'heartbeat', () => {
      console.log(\`[Cron] Heartbeat: \${new Date().toISOString()}\`);
    });

    // Executa todos os dias a meia-noite
    this.schedule('0 0 * * *', 'daily-cleanup', async () => {
      console.log('[Cron] Executando limpeza diaria...');
      // TODO: Implemente a logica de limpeza
    });

    // Executa toda segunda-feira as 9h
    this.schedule('0 9 * * 1', 'weekly-report', async () => {
      console.log('[Cron] Gerando relatorio semanal...');
      // TODO: Implemente a logica do relatorio
    });
  }

  private schedule(expression: string, name: string, handler: () => void | Promise<void>) {
    const task = cron.schedule(expression, async () => {
      try {
        await handler();
      } catch (error) {
        console.error(\`[Cron] Erro no job "\${name}":\`, error);
      }
    });
    this.tasks.push(task);
  }

  onModuleDestroy() {
    this.tasks.forEach((task) => task.stop());
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'jobs', 'example.job.ts'), `/**
 * Exemplo de job que pode ser importado e utilizado pelo CronService.
 *
 * Uso:
 *   import { cleanupExpiredSessions } from './example.job';
 *
 *   // No CronService.registerJobs():
 *   this.schedule('0 */6 * * *', 'cleanup-sessions', cleanupExpiredSessions);
 */

export async function cleanupExpiredSessions(): Promise<void> {
  console.log('[Job] Limpando sessoes expiradas...');
  // TODO: Implemente a logica de limpeza de sessoes
}

export async function sendDailyDigest(): Promise<void> {
  console.log('[Job] Enviando resumo diario...');
  // TODO: Implemente a logica de envio de resumo
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'jobs', 'cron.ts'), `import cron from 'node-cron';

/**
 * Registra todos os cron jobs da aplicacao.
 * Chame esta funcao na inicializacao do servidor:
 *
 *   import { registerCronJobs } from './jobs/cron.js';
 *   registerCronJobs();
 */
export function registerCronJobs(): void {
  // Executa a cada minuto
  cron.schedule('* * * * *', () => {
    console.log(\`[Cron] Heartbeat: \${new Date().toISOString()}\`);
  });

  // Executa todos os dias a meia-noite
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron] Executando limpeza diaria...');
    // TODO: Implemente a logica de limpeza
  });

  // Executa toda segunda-feira as 9h
  cron.schedule('0 9 * * 1', async () => {
    console.log('[Cron] Gerando relatorio semanal...');
    // TODO: Implemente a logica do relatorio
  });

  console.log('Cron jobs registrados');
}

export default { registerCronJobs };
`);

    await writeFile(path.join(apiDir, 'src', 'jobs', 'example.job.ts'), `/**
 * Exemplo de job que pode ser agendado com node-cron.
 *
 * Uso:
 *   import cron from 'node-cron';
 *   import { cleanupExpiredSessions } from './example.job.js';
 *
 *   cron.schedule('0 */6 * * *', cleanupExpiredSessions);
 */

export async function cleanupExpiredSessions(): Promise<void> {
  console.log('[Job] Limpando sessoes expiradas...');
  // TODO: Implemente a logica de limpeza de sessoes
}

export async function sendDailyDigest(): Promise<void> {
  console.log('[Job] Enviando resumo diario...');
  // TODO: Implemente a logica de envio de resumo
}
`);
  }

  dependencies['node-cron'] = deps['node-cron'];
  devDependencies['@types/node-cron'] = deps['@types/node-cron'];
};
