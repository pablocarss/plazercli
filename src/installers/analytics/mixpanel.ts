import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const mixpanelInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'analytics'));

  envEntries.push(
    { key: 'MIXPANEL_TOKEN', value: '', category: 'Mixpanel', comment: 'Obtenha em https://mixpanel.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'analytics', 'mixpanel.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Mixpanel from 'mixpanel';

@Injectable()
export class MixpanelService {
  private client: Mixpanel.Mixpanel;

  constructor(private configService: ConfigService) {
    this.client = Mixpanel.init(this.configService.get('MIXPANEL_TOKEN', ''));
  }

  track(event: string, properties?: Record<string, any>) {
    this.client.track(event, properties);
  }

  identify(distinctId: string) {
    this.client.people.set(distinctId, {});
  }

  setProfile(distinctId: string, properties: Record<string, any>) {
    this.client.people.set(distinctId, properties);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'analytics', 'mixpanel.ts'), `import Mixpanel from 'mixpanel';

const client = Mixpanel.init(process.env.MIXPANEL_TOKEN || '');

export function track(event: string, properties?: Record<string, any>) {
  client.track(event, properties);
}

export function identify(distinctId: string) {
  client.people.set(distinctId, {});
}

export function setProfile(distinctId: string, properties: Record<string, any>) {
  client.people.set(distinctId, properties);
}

export default { track, identify, setProfile };
`);
  }

  dependencies['mixpanel'] = deps.mixpanel;
};
