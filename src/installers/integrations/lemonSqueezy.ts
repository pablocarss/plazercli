import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const lemonSqueezyInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'lemonsqueezy'));

  envEntries.push(
    { key: 'LEMONSQUEEZY_API_KEY', value: '', category: 'Lemon Squeezy', comment: 'Obtenha em https://app.lemonsqueezy.com' },
    { key: 'LEMONSQUEEZY_STORE_ID', value: '', category: 'Lemon Squeezy' },
    { key: 'LEMONSQUEEZY_WEBHOOK_SECRET', value: '', category: 'Lemon Squeezy' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'lemonsqueezy', 'lemonsqueezy.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  lemonSqueezySetup,
  createCheckout,
  getSubscription,
  cancelSubscription,
  listProducts,
} from '@lemonsqueezy/lemonsqueezy.js';

@Injectable()
export class LemonSqueezyService {
  private storeId: string;

  constructor(private configService: ConfigService) {
    lemonSqueezySetup({
      apiKey: this.configService.get('LEMONSQUEEZY_API_KEY', ''),
    });
    this.storeId = this.configService.get('LEMONSQUEEZY_STORE_ID', '');
  }

  async createCheckout(params: {
    variantId: number;
    customerEmail?: string;
    customData?: Record<string, string>;
  }) {
    return createCheckout(this.storeId, params.variantId, {
      checkoutData: {
        email: params.customerEmail,
        custom: params.customData ? Object.entries(params.customData) as any : undefined,
      },
    });
  }

  async getSubscription(subscriptionId: string) {
    return getSubscription(subscriptionId);
  }

  async cancelSubscription(subscriptionId: string) {
    return cancelSubscription(subscriptionId);
  }

  async listProducts() {
    return listProducts({ filter: { storeId: this.storeId } });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'lemonsqueezy', 'lemonsqueezy.service.ts'), `import {
  lemonSqueezySetup,
  createCheckout,
  getSubscription as getSubscriptionApi,
  cancelSubscription as cancelSubscriptionApi,
  listProducts,
} from '@lemonsqueezy/lemonsqueezy.js';

lemonSqueezySetup({
  apiKey: process.env.LEMONSQUEEZY_API_KEY || '',
});

const storeId = process.env.LEMONSQUEEZY_STORE_ID || '';

export async function createLemonCheckout(params: {
  variantId: number;
  customerEmail?: string;
  customData?: Record<string, string>;
}) {
  return createCheckout(storeId, params.variantId, {
    checkoutData: {
      email: params.customerEmail,
      custom: params.customData ? Object.entries(params.customData) as any : undefined,
    },
  });
}

export async function getSubscription(subscriptionId: string) {
  return getSubscriptionApi(subscriptionId);
}

export async function cancelSubscription(subscriptionId: string) {
  return cancelSubscriptionApi(subscriptionId);
}

export async function getAllProducts() {
  return listProducts({ filter: { storeId } });
}
`);
  }

  dependencies['@lemonsqueezy/lemonsqueezy.js'] = deps['@lemonsqueezy/lemonsqueezy.js'];
};
