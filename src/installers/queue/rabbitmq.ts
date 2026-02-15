import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const rabbitmqInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'queue'));

  envEntries.push(
    { key: 'RABBITMQ_URL', value: 'amqp://guest:guest@localhost:5672', category: 'RabbitMQ' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'queue', 'rabbitmq.config.ts'), `import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'RABBITMQ_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: [process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672'],
          queue: 'main_queue',
          queueOptions: { durable: true },
        },
      },
    ]),
  ],
  exports: [ClientsModule],
})
export class RabbitMQModule {}
`);

    await writeFile(path.join(apiDir, 'src', 'queue', 'rabbitmq.consumer.ts'), `import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class RabbitMQConsumer {
  @MessagePattern('example_pattern')
  async handleMessage(@Payload() data: any) {
    console.log('Mensagem recebida:', data);
    // TODO: Processar mensagem
    return { success: true };
  }
}
`);

    dependencies['@nestjs/microservices'] = deps['@nestjs/common'];
  } else {
    await writeFile(path.join(apiDir, 'src', 'queue', 'rabbitmq.ts'), `import amqplib, { type Channel, type Connection } from 'amqplib';

let connection: Connection | null = null;
let channel: Channel | null = null;

export async function connectRabbitMQ(): Promise<Channel> {
  const url = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
  connection = await amqplib.connect(url);
  channel = await connection.createChannel();
  console.log('RabbitMQ conectado');
  return channel;
}

export async function publishMessage(queue: string, message: unknown): Promise<void> {
  if (!channel) throw new Error('RabbitMQ nao conectado');
  await channel.assertQueue(queue, { durable: true });
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
}

export async function consumeMessages(
  queue: string,
  handler: (msg: unknown) => Promise<void>
): Promise<void> {
  if (!channel) throw new Error('RabbitMQ nao conectado');
  await channel.assertQueue(queue, { durable: true });
  channel.consume(queue, async (msg) => {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      await handler(data);
      channel!.ack(msg);
    } catch (err) {
      console.error('Erro ao processar mensagem:', err);
      channel!.nack(msg, false, true);
    }
  });
}

export async function closeRabbitMQ(): Promise<void> {
  await channel?.close();
  await connection?.close();
}
`);
  }

  dependencies['amqplib'] = deps.amqplib;
  devDependencies['@types/amqplib'] = deps['@types/amqplib'];
};
