import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const smtpInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'email'));
  await ensureDir(path.join(apiDir, 'src', 'infra', 'email', 'templates'));

  envEntries.push(
    { key: 'SMTP_HOST', value: '', category: 'SMTP', comment: 'Ex: smtp.gmail.com' },
    { key: 'SMTP_PORT', value: '587', category: 'SMTP' },
    { key: 'SMTP_USER', value: '', category: 'SMTP' },
    { key: 'SMTP_PASS', value: '', category: 'SMTP' },
    { key: 'SMTP_FROM', value: `noreply@${config.projectName}.com`, category: 'SMTP' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'email.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST'),
      port: this.configService.get('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASS'),
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    await this.transporter.sendMail({
      from: this.configService.get('SMTP_FROM'),
      to,
      subject,
      html,
    });
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'email.module.ts'), `import { Global, Module } from '@nestjs/common';
import { EmailService } from './email.service';

@Global()
@Module({
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'email.service.ts'), `import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html,
  });
}

export default { sendEmail };
`);
  }

  await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'templates', 'welcome.html'), `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: system-ui, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 40px; }
    h1 { color: #333; }
    .btn { display: inline-block; padding: 12px 24px; background: #0070f3; color: white; text-decoration: none; border-radius: 6px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>Bem-vindo ao ${config.projectName}!</h1>
    <p>Sua conta foi criada com sucesso.</p>
    <a href="{{APP_URL}}" class="btn">Acessar</a>
  </div>
</body>
</html>
`);

  dependencies['nodemailer'] = deps.nodemailer;
  devDependencies['@types/nodemailer'] = deps['@types/nodemailer'];
};
