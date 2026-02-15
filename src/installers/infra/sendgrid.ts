import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const sendgridInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'email'));

  envEntries.push(
    { key: 'SENDGRID_API_KEY', value: '', category: 'SendGrid', comment: 'Obtenha em https://app.sendgrid.com' },
    { key: 'EMAIL_FROM', value: 'noreply@example.com', category: 'SendGrid' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'sendgrid.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sgMail from '@sendgrid/mail';

@Injectable()
export class SendgridService {
  constructor(private configService: ConfigService) {
    sgMail.setApiKey(this.configService.get('SENDGRID_API_KEY', ''));
  }

  async send(params: {
    to: string | string[];
    subject: string;
    html: string;
  }): Promise<void> {
    await sgMail.send({
      from: this.configService.get('EMAIL_FROM', 'noreply@example.com'),
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
  }

  async sendWithTemplate(params: {
    to: string | string[];
    templateId: string;
    dynamicTemplateData?: Record<string, any>;
  }): Promise<void> {
    await sgMail.send({
      from: this.configService.get('EMAIL_FROM', 'noreply@example.com'),
      to: params.to,
      templateId: params.templateId,
      dynamicTemplateData: params.dynamicTemplateData,
    });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'sendgrid.module.ts'), `import { Global, Module } from '@nestjs/common';
import { SendgridService } from './sendgrid.service';

@Global()
@Module({
  providers: [SendgridService],
  exports: [SendgridService],
})
export class SendgridModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'sendgrid.ts'), `import sgMail from '@sendgrid/mail';

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<void> {
  await sgMail.send({
    from: process.env.EMAIL_FROM || 'noreply@example.com',
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
}

export async function sendWithTemplate(params: {
  to: string | string[];
  templateId: string;
  dynamicTemplateData?: Record<string, any>;
}): Promise<void> {
  await sgMail.send({
    from: process.env.EMAIL_FROM || 'noreply@example.com',
    to: params.to,
    templateId: params.templateId,
    dynamicTemplateData: params.dynamicTemplateData,
  });
}

export default { sendEmail, sendWithTemplate };
`);
  }

  dependencies['@sendgrid/mail'] = deps['@sendgrid/mail'];
};
