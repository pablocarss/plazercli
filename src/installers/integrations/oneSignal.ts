import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const oneSignalInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'onesignal'));

  envEntries.push(
    { key: 'ONESIGNAL_APP_ID', value: '', category: 'OneSignal', comment: 'Obtenha em https://onesignal.com' },
    { key: 'ONESIGNAL_API_KEY', value: '', category: 'OneSignal', comment: 'Obtenha em https://onesignal.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'onesignal', 'onesignal.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as OneSignal from 'onesignal-node';

@Injectable()
export class OneSignalService {
  private client: OneSignal.Client;

  constructor(private configService: ConfigService) {
    this.client = new OneSignal.Client(
      this.configService.get('ONESIGNAL_APP_ID', ''),
      this.configService.get('ONESIGNAL_API_KEY', ''),
    );
  }

  async sendNotification(playerIds: string[], message: string) {
    const notification = {
      contents: { en: message },
      include_player_ids: playerIds,
    };
    return this.client.createNotification(notification);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'onesignal', 'onesignal.service.ts'), `import * as OneSignal from 'onesignal-node';

const client = new OneSignal.Client(
  process.env.ONESIGNAL_APP_ID || '',
  process.env.ONESIGNAL_API_KEY || '',
);

export async function sendNotification(playerIds: string[], message: string) {
  const notification = {
    contents: { en: message },
    include_player_ids: playerIds,
  };
  return client.createNotification(notification);
}
`);
  }

  dependencies['onesignal-node'] = deps['onesignal-node'];
};
