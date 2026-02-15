import { InstallerFn } from '../../types/installer.js';

export const launchDarklyInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  dependencies['launchdarkly-node-server-sdk'] = '^7.0.3';

  envEntries.push(
    '# LaunchDarkly',
    'LAUNCHDARKLY_SDK_KEY=your-sdk-key',
    ''
  );

  const isNest = config.backend === 'nestjs';
  const isExpress = config.backend === 'express';

  if (isNest) {
    const serviceContent = `import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as LaunchDarkly from 'launchdarkly-node-server-sdk';

@Injectable()
export class LaunchDarklyService implements OnModuleInit, OnModuleDestroy {
  private client: LaunchDarkly.LDClient;

  async onModuleInit() {
    this.client = LaunchDarkly.init(process.env.LAUNCHDARKLY_SDK_KEY!);
    await this.client.waitForInitialization();
  }

  async onModuleDestroy() {
    await this.client.close();
  }

  async getFlag(key: string, user: LaunchDarkly.LDUser, defaultValue: boolean = false): Promise<boolean> {
    return this.client.variation(key, user, defaultValue);
  }

  async getAllFlags(user: LaunchDarkly.LDUser) {
    return this.client.allFlagsState(user);
  }
}
`;

    const moduleContent = `import { Module, Global } from '@nestjs/common';
import { LaunchDarklyService } from './launchdarkly.service';

@Global()
@Module({
  providers: [LaunchDarklyService],
  exports: [LaunchDarklyService],
})
export class LaunchDarklyModule {}
`;

    await opts.writeFile(`${apiDir}/src/feature-flags/launchdarkly.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/feature-flags/launchdarkly.module.ts`, moduleContent);
  } else {
    const serviceContent = `import * as LaunchDarkly from 'launchdarkly-node-server-sdk';

let client: LaunchDarkly.LDClient;

export async function initLaunchDarkly() {
  client = LaunchDarkly.init(process.env.LAUNCHDARKLY_SDK_KEY!);
  await client.waitForInitialization();
  console.log('LaunchDarkly initialized');
  return client;
}

export async function getFlag(key: string, user: LaunchDarkly.LDUser, defaultValue: boolean = false): Promise<boolean> {
  return client.variation(key, user, defaultValue);
}

export async function getAllFlags(user: LaunchDarkly.LDUser) {
  return client.allFlagsState(user);
}

export async function closeLaunchDarkly() {
  await client.close();
}
`;

    await opts.writeFile(`${apiDir}/src/feature-flags/launchdarkly.ts`, serviceContent);

    if (isExpress) {
      const middlewareContent = `import { Request, Response, NextFunction } from 'express';
import { getFlag } from './launchdarkly';

export function featureFlag(flagKey: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const user = { key: (req as any).user?.id || 'anonymous' };
    const enabled = await getFlag(flagKey, user);
    if (!enabled) {
      return res.status(404).json({ message: 'Feature not available' });
    }
    next();
  };
}
`;
      await opts.writeFile(`${apiDir}/src/feature-flags/feature-flag.middleware.ts`, middlewareContent);
    }
  }
};
