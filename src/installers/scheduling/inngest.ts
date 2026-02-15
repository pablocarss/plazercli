import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const inngestInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'jobs'));

  envEntries.push(
    { key: 'INNGEST_EVENT_KEY', value: '', category: 'Inngest' },
    { key: 'INNGEST_SIGNING_KEY', value: '', category: 'Inngest' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'jobs', 'inngest.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Inngest } from 'inngest';

interface InngestEvent {
  name: string;
  data: Record<string, any>;
}

@Injectable()
export class InngestService {
  private client: Inngest;

  constructor(private configService: ConfigService) {
    this.client = new Inngest({
      id: 'my-app',
      eventKey: this.configService.get('INNGEST_EVENT_KEY', ''),
    });
  }

  /**
   * Envia um evento para o Inngest.
   */
  async send(event: InngestEvent): Promise<void> {
    await this.client.send(event);
  }

  /**
   * Envia multiplos eventos para o Inngest.
   */
  async sendBatch(events: InngestEvent[]): Promise<void> {
    await this.client.send(events);
  }

  /**
   * Retorna a instancia do client Inngest para criar funcoes.
   *
   * Uso:
   *   const inngest = this.inngestService.getClient();
   *   const myFunction = inngest.createFunction(
   *     { id: 'my-function' },
   *     { event: 'app/user.created' },
   *     async ({ event, step }) => { ... }
   *   );
   */
  getClient(): Inngest {
    return this.client;
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'jobs', 'example.function.ts'), `import { Inngest } from 'inngest';

const inngest = new Inngest({
  id: 'my-app',
  eventKey: process.env.INNGEST_EVENT_KEY || '',
});

/**
 * Exemplo de funcao Inngest que processa eventos de usuario criado.
 *
 * Registre esta funcao no serve do Inngest.
 */
export const onUserCreated = inngest.createFunction(
  { id: 'on-user-created', name: 'Processar novo usuario' },
  { event: 'app/user.created' },
  async ({ event, step }) => {
    // Step 1: Enviar email de boas-vindas
    await step.run('send-welcome-email', async () => {
      console.log(\`Enviando email de boas-vindas para \${event.data.email}\`);
      // TODO: Implemente o envio de email
    });

    // Step 2: Criar registros iniciais
    await step.run('setup-initial-data', async () => {
      console.log(\`Configurando dados iniciais para \${event.data.userId}\`);
      // TODO: Implemente a criacao de dados iniciais
    });

    return { success: true };
  },
);
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'jobs', 'inngest.ts'), `import { Inngest } from 'inngest';

interface InngestEvent {
  name: string;
  data: Record<string, any>;
}

const client = new Inngest({
  id: 'my-app',
  eventKey: process.env.INNGEST_EVENT_KEY || '',
});

/**
 * Envia um evento para o Inngest.
 *
 * Uso:
 *   import { send, sendBatch, inngest } from './jobs/inngest.js';
 *
 *   await send({ name: 'app/user.created', data: { userId: '123' } });
 */
export async function send(event: InngestEvent): Promise<void> {
  await client.send(event);
}

/**
 * Envia multiplos eventos para o Inngest.
 */
export async function sendBatch(events: InngestEvent[]): Promise<void> {
  await client.send(events);
}

/**
 * Instancia do client Inngest para criar funcoes.
 */
export const inngest = client;

export default { send, sendBatch, inngest };
`);

    await writeFile(path.join(apiDir, 'src', 'jobs', 'example.function.ts'), `import { Inngest } from 'inngest';

const inngest = new Inngest({
  id: 'my-app',
  eventKey: process.env.INNGEST_EVENT_KEY || '',
});

/**
 * Exemplo de funcao Inngest que processa eventos de usuario criado.
 *
 * Registre esta funcao no serve do Inngest.
 */
export const onUserCreated = inngest.createFunction(
  { id: 'on-user-created', name: 'Processar novo usuario' },
  { event: 'app/user.created' },
  async ({ event, step }) => {
    // Step 1: Enviar email de boas-vindas
    await step.run('send-welcome-email', async () => {
      console.log(\`Enviando email de boas-vindas para \${event.data.email}\`);
      // TODO: Implemente o envio de email
    });

    // Step 2: Criar registros iniciais
    await step.run('setup-initial-data', async () => {
      console.log(\`Configurando dados iniciais para \${event.data.userId}\`);
      // TODO: Implemente a criacao de dados iniciais
    });

    return { success: true };
  },
);
`);
  }

  dependencies['inngest'] = deps.inngest;
};
