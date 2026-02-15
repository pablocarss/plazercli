import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const bullmqInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'queue'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'queue', 'queue.module.ts'), `import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ExampleProcessor } from './example.processor';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get('REDIS_HOST', 'localhost'),
          port: configService.get('REDIS_PORT', 6379),
          password: configService.get('REDIS_PASSWORD') || undefined,
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({ name: 'example' }),
  ],
  providers: [ExampleProcessor],
  exports: [BullModule],
})
export class QueueModule {}
`);

    await writeFile(path.join(apiDir, 'src', 'queue', 'example.processor.ts'), `import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('example')
export class ExampleProcessor extends WorkerHost {
  async process(job: Job<{ message: string }>) {
    console.log(\`Processando job \${job.id}: \${job.data.message}\`);
    // TODO: Implemente a logica do job aqui
    return { success: true };
  }
}
`);

    dependencies['@nestjs/bullmq'] = deps['@nestjs/bullmq'];
  } else {
    await writeFile(path.join(apiDir, 'src', 'queue', 'queue.config.ts'), `import { Queue, Worker } from 'bullmq';

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
};

export function createQueue(name: string) {
  return new Queue(name, { connection });
}

export function createWorker(
  name: string,
  processor: (job: any) => Promise<any>
) {
  const worker = new Worker(name, processor, { connection });

  worker.on('completed', (job) => {
    console.log(\`Job \${job.id} concluido\`);
  });

  worker.on('failed', (job, err) => {
    console.error(\`Job \${job?.id} falhou:\`, err);
  });

  return worker;
}
`);

    await writeFile(path.join(apiDir, 'src', 'queue', 'example.worker.ts'), `import { createQueue, createWorker } from './queue.config.js';

// Criar fila
export const exampleQueue = createQueue('example');

// Criar worker
export const exampleWorker = createWorker('example', async (job) => {
  console.log(\`Processando job \${job.id}: \${job.data.message}\`);
  // TODO: Implemente a logica do job aqui
  return { success: true };
});

// Funcao helper para adicionar job na fila
export async function addExampleJob(data: { message: string }) {
  return exampleQueue.add('process', data);
}
`);
  }

  dependencies['bullmq'] = deps.bullmq;
};
