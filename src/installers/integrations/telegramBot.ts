import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const telegramBotInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'telegram'));

  envEntries.push(
    { key: 'TELEGRAM_BOT_TOKEN', value: '', category: 'Telegram', comment: 'Obtenha via @BotFather no Telegram' },
    { key: 'TELEGRAM_CHAT_ID', value: '', category: 'Telegram', comment: 'Chat ID para notificacoes' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'telegram', 'telegram.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf } from 'telegraf';

@Injectable()
export class TelegramService {
  private bot: Telegraf;
  private readonly chatId: string;

  constructor(private configService: ConfigService) {
    this.bot = new Telegraf(this.configService.get('TELEGRAM_BOT_TOKEN', ''));
    this.chatId = this.configService.get('TELEGRAM_CHAT_ID', '');
  }

  async sendMessage(text: string) {
    return this.bot.telegram.sendMessage(this.chatId, text);
  }

  async sendNotification(text: string) {
    return this.bot.telegram.sendMessage(this.chatId, \`🔔 \${text}\`, {
      parse_mode: 'HTML',
    });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'telegram', 'telegram.service.ts'), `import { Telegraf } from 'telegraf';

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN || '');
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';

export async function sendMessage(text: string) {
  return bot.telegram.sendMessage(CHAT_ID, text);
}

export async function sendNotification(text: string) {
  return bot.telegram.sendMessage(CHAT_ID, \`🔔 \${text}\`, {
    parse_mode: 'HTML',
  });
}
`);
  }

  dependencies['telegraf'] = deps.telegraf;
};
