import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const amazonSesInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'email'));

  envEntries.push(
    { key: 'AWS_ACCESS_KEY_ID', value: '', category: 'Amazon SES', comment: 'Obtenha no AWS IAM Console' },
    { key: 'AWS_SECRET_ACCESS_KEY', value: '', category: 'Amazon SES' },
    { key: 'AWS_REGION', value: 'us-east-1', category: 'Amazon SES' },
    { key: 'EMAIL_FROM', value: 'noreply@example.com', category: 'Amazon SES' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'ses.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

@Injectable()
export class SesService {
  private client: SESClient;

  constructor(private configService: ConfigService) {
    this.client = new SESClient({
      region: this.configService.get('AWS_REGION', 'us-east-1'),
      credentials: {
        accessKeyId: this.configService.get('AWS_ACCESS_KEY_ID', ''),
        secretAccessKey: this.configService.get('AWS_SECRET_ACCESS_KEY', ''),
      },
    });
  }

  async send(params: {
    to: string | string[];
    subject: string;
    html: string;
  }): Promise<void> {
    const toAddresses = Array.isArray(params.to) ? params.to : [params.to];

    const command = new SendEmailCommand({
      Source: this.configService.get('EMAIL_FROM', 'noreply@example.com'),
      Destination: {
        ToAddresses: toAddresses,
      },
      Message: {
        Subject: { Data: params.subject },
        Body: {
          Html: { Data: params.html },
        },
      },
    });

    await this.client.send(command);
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'ses.module.ts'), `import { Global, Module } from '@nestjs/common';
import { SesService } from './ses.service';

@Global()
@Module({
  providers: [SesService],
  exports: [SesService],
})
export class SesModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'email', 'ses.ts'), `import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const client = new SESClient({
  region: process.env.AWS_REGION || 'us-east-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
  },
});

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
}): Promise<void> {
  const toAddresses = Array.isArray(params.to) ? params.to : [params.to];

  const command = new SendEmailCommand({
    Source: process.env.EMAIL_FROM || 'noreply@example.com',
    Destination: {
      ToAddresses: toAddresses,
    },
    Message: {
      Subject: { Data: params.subject },
      Body: {
        Html: { Data: params.html },
      },
    },
  });

  await client.send(command);
}

export default { sendEmail };
`);
  }

  dependencies['@aws-sdk/client-ses'] = deps['@aws-sdk/client-ses'];
};
