import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const whatsappInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'whatsapp'));

  envEntries.push(
    { key: 'WHATSAPP_API_TOKEN', value: '', category: 'WhatsApp', comment: 'Token da API Meta WhatsApp Business' },
    { key: 'WHATSAPP_PHONE_ID', value: '', category: 'WhatsApp' },
    { key: 'WHATSAPP_VERIFY_TOKEN', value: 'my-verify-token', category: 'WhatsApp', comment: 'Token de verificacao do webhook' },
  );

  const serviceContent = config.backend === 'nestjs'
    ? `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class WhatsAppService {
  private readonly apiUrl: string;
  private readonly token: string;

  constructor(private configService: ConfigService) {
    const phoneId = this.configService.get('WHATSAPP_PHONE_ID');
    this.apiUrl = \`https://graph.facebook.com/v18.0/\${phoneId}/messages\`;
    this.token = this.configService.get('WHATSAPP_API_TOKEN', '');
  }

  async sendMessage(to: string, message: string): Promise<void> {
    await axios.post(
      this.apiUrl,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      },
      {
        headers: {
          Authorization: \`Bearer \${this.token}\`,
          'Content-Type': 'application/json',
        },
      }
    );
  }

  async sendTemplate(to: string, templateName: string, language = 'pt_BR'): Promise<void> {
    await axios.post(
      this.apiUrl,
      {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: { name: templateName, language: { code: language } },
      },
      {
        headers: {
          Authorization: \`Bearer \${this.token}\`,
          'Content-Type': 'application/json',
        },
      }
    );
  }
}
`
    : `import axios from 'axios';

const PHONE_ID = process.env.WHATSAPP_PHONE_ID;
const API_URL = \`https://graph.facebook.com/v18.0/\${PHONE_ID}/messages\`;
const TOKEN = process.env.WHATSAPP_API_TOKEN || '';

const headers = {
  Authorization: \`Bearer \${TOKEN}\`,
  'Content-Type': 'application/json',
};

export async function sendMessage(to: string, message: string): Promise<void> {
  await axios.post(API_URL, {
    messaging_product: 'whatsapp',
    to,
    type: 'text',
    text: { body: message },
  }, { headers });
}

export async function sendTemplate(to: string, templateName: string, language = 'pt_BR'): Promise<void> {
  await axios.post(API_URL, {
    messaging_product: 'whatsapp',
    to,
    type: 'template',
    template: { name: templateName, language: { code: language } },
  }, { headers });
}
`;

  await writeFile(path.join(apiDir, 'src', 'integrations', 'whatsapp', 'whatsapp.service.ts'), serviceContent);

  dependencies['axios'] = deps.axios;
};
