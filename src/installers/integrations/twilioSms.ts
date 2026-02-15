import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const twilioSmsInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'twilio'));

  envEntries.push(
    { key: 'TWILIO_ACCOUNT_SID', value: '', category: 'Twilio', comment: 'Obtenha em https://console.twilio.com' },
    { key: 'TWILIO_AUTH_TOKEN', value: '', category: 'Twilio', comment: 'Obtenha em https://console.twilio.com' },
    { key: 'TWILIO_PHONE_NUMBER', value: '', category: 'Twilio', comment: 'Obtenha em https://console.twilio.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'twilio', 'twilio.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import twilio from 'twilio';

@Injectable()
export class TwilioService {
  private client: ReturnType<typeof twilio>;
  private readonly phoneNumber: string;

  constructor(private configService: ConfigService) {
    this.client = twilio(
      this.configService.get('TWILIO_ACCOUNT_SID', ''),
      this.configService.get('TWILIO_AUTH_TOKEN', ''),
    );
    this.phoneNumber = this.configService.get('TWILIO_PHONE_NUMBER', '');
  }

  async sendSms(to: string, body: string) {
    return this.client.messages.create({
      to,
      from: this.phoneNumber,
      body,
    });
  }

  async sendVerification(to: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await this.sendSms(to, \`Seu codigo de verificacao e: \${code}\`);
    return code;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'twilio', 'twilio.service.ts'), `import twilio from 'twilio';

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID || '',
  process.env.TWILIO_AUTH_TOKEN || '',
);
const PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || '';

export async function sendSms(to: string, body: string) {
  return client.messages.create({
    to,
    from: PHONE_NUMBER,
    body,
  });
}

export async function sendVerification(to: string) {
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await sendSms(to, \`Seu codigo de verificacao e: \${code}\`);
  return code;
}
`);
  }

  dependencies['twilio'] = deps.twilio;
};
