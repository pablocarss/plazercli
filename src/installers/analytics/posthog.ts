import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const posthogInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'analytics'));

  envEntries.push(
    { key: 'POSTHOG_API_KEY', value: '', category: 'PostHog', comment: 'Obtenha em https://posthog.com' },
    { key: 'POSTHOG_HOST', value: 'https://app.posthog.com', category: 'PostHog' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'analytics', 'posthog.service.ts'), `import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PostHog } from 'posthog-node';

@Injectable()
export class PostHogService implements OnModuleDestroy {
  private client: PostHog;

  constructor(private configService: ConfigService) {
    this.client = new PostHog(
      this.configService.get('POSTHOG_API_KEY', ''),
      { host: this.configService.get('POSTHOG_HOST', 'https://app.posthog.com') },
    );
  }

  capture(distinctId: string, event: string, properties?: Record<string, any>) {
    this.client.capture({
      distinctId,
      event,
      properties,
    });
  }

  identify(distinctId: string, properties?: Record<string, any>) {
    this.client.identify({
      distinctId,
      properties,
    });
  }

  async onModuleDestroy() {
    await this.client.shutdown();
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'analytics', 'posthog.ts'), `import { PostHog } from 'posthog-node';

const client = new PostHog(
  process.env.POSTHOG_API_KEY || '',
  { host: process.env.POSTHOG_HOST || 'https://app.posthog.com' },
);

export function capture(distinctId: string, event: string, properties?: Record<string, any>) {
  client.capture({
    distinctId,
    event,
    properties,
  });
}

export function identify(distinctId: string, properties?: Record<string, any>) {
  client.identify({
    distinctId,
    properties,
  });
}

export async function shutdown() {
  await client.shutdown();
}

export default { capture, identify, shutdown };
`);
  }

  dependencies['posthog-node'] = deps['posthog-node'];
};
