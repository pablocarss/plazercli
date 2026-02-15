import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const discordWebhookInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'discord'));

  envEntries.push(
    { key: 'DISCORD_WEBHOOK_URL', value: '', category: 'Discord', comment: 'Obtenha em https://discord.com/developers/applications' },
    { key: 'DISCORD_BOT_TOKEN', value: '', category: 'Discord', comment: 'Obtenha em https://discord.com/developers/applications' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'discord', 'discord.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client, GatewayIntentBits, TextChannel } from 'discord.js';

@Injectable()
export class DiscordService {
  private client: Client;
  private readonly webhookUrl: string;

  constructor(private configService: ConfigService) {
    this.client = new Client({
      intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
    });
    this.webhookUrl = this.configService.get('DISCORD_WEBHOOK_URL', '');

    const token = this.configService.get('DISCORD_BOT_TOKEN', '');
    if (token) {
      this.client.login(token);
    }
  }

  async sendWebhook(content: string) {
    return fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    });
  }

  async sendMessage(channelId: string, content: string) {
    const channel = await this.client.channels.fetch(channelId);
    if (channel && channel instanceof TextChannel) {
      return channel.send(content);
    }
    throw new Error(\`Canal \${channelId} nao encontrado ou nao e um canal de texto\`);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'discord', 'discord.service.ts'), `import { Client, GatewayIntentBits, TextChannel } from 'discord.js';

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMessages],
});
const WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL || '';

const token = process.env.DISCORD_BOT_TOKEN || '';
if (token) {
  client.login(token);
}

export async function sendWebhook(content: string) {
  return fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
}

export async function sendMessage(channelId: string, content: string) {
  const channel = await client.channels.fetch(channelId);
  if (channel && channel instanceof TextChannel) {
    return channel.send(content);
  }
  throw new Error(\`Canal \${channelId} nao encontrado ou nao e um canal de texto\`);
}
`);
  }

  dependencies['discord.js'] = deps['discord.js'];
};
