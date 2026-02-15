import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const slackWebhookInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'slack'));

  envEntries.push(
    { key: 'SLACK_WEBHOOK_URL', value: '', category: 'Slack', comment: 'Obtenha em https://api.slack.com/apps' },
    { key: 'SLACK_BOT_TOKEN', value: '', category: 'Slack', comment: 'Obtenha em https://api.slack.com/apps' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'slack', 'slack.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WebClient } from '@slack/web-api';

@Injectable()
export class SlackService {
  private client: WebClient;
  private readonly webhookUrl: string;

  constructor(private configService: ConfigService) {
    this.client = new WebClient(this.configService.get('SLACK_BOT_TOKEN', ''));
    this.webhookUrl = this.configService.get('SLACK_WEBHOOK_URL', '');
  }

  async sendMessage(channel: string, text: string) {
    return this.client.chat.postMessage({
      channel,
      text,
    });
  }

  async sendWebhook(text: string) {
    return fetch(this.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'slack', 'slack.service.ts'), `import { WebClient } from '@slack/web-api';

const client = new WebClient(process.env.SLACK_BOT_TOKEN || '');
const WEBHOOK_URL = process.env.SLACK_WEBHOOK_URL || '';

export async function sendMessage(channel: string, text: string) {
  return client.chat.postMessage({
    channel,
    text,
  });
}

export async function sendWebhook(text: string) {
  return fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
}
`);
  }

  dependencies['@slack/web-api'] = deps['@slack/web-api'];
};
