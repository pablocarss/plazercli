import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const resendInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'email'));

  envEntries.push(
    { key: 'RESEND_API_KEY', value: '', category: 'Resend', comment: 'Obtenha em https://resend.com' },
    { key: 'EMAIL_FROM', value: 'noreply@example.com', category: 'Resend' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'resend.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class ResendService {
  private resend: Resend;

  constructor(private configService: ConfigService) {
    this.resend = new Resend(this.configService.get('RESEND_API_KEY', ''));
  }

  async send(params: {
    to: string | string[];
    subject: string;
    html: string;
  }): Promise<void> {
    await this.resend.emails.send({
      from: this.configService.get('EMAIL_FROM', 'noreply@example.com'),
      to: params.to,
      subject: params.subject,
      html: params.html,
    });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'resend.module.ts'), `import { Global, Module } from '@nestjs/common';
import { ResendService } from './resend.service';

@Global()
@Module({
  providers: [ResendService],
  exports: [ResendService],
})
export class ResendModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'resend.ts'), `import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY || '');

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<void> {
  await resend.emails.send({
    from: process.env.EMAIL_FROM || 'noreply@example.com',
    to: params.to,
    subject: params.subject,
    html: params.html,
  });
}

export default { sendEmail };
`);
  }

  dependencies['resend'] = deps.resend;
};
