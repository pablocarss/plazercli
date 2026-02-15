import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const paddleInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'paddle'));

  envEntries.push(
    { key: 'PADDLE_API_KEY', value: '', category: 'Paddle', comment: 'Obtenha em https://vendors.paddle.com' },
    { key: 'PADDLE_WEBHOOK_SECRET', value: '', category: 'Paddle' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'paddle', 'paddle.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Paddle } from '@paddle/paddle-node-sdk';

@Injectable()
export class PaddleService {
  private paddle: Paddle;

  constructor(private configService: ConfigService) {
    this.paddle = new Paddle(this.configService.get('PADDLE_API_KEY', ''));
  }

  async createCheckout(params: {
    items: Array<{ priceId: string; quantity: number }>;
    customerEmail?: string;
    successUrl?: string;
  }) {
    return this.paddle.transactions.create({
      items: params.items.map((i) => ({
        price_id: i.priceId,
        quantity: i.quantity,
      })),
      checkout: {
        url: params.successUrl,
      },
      customer_id: undefined,
    });
  }

  async getSubscription(subscriptionId: string) {
    return this.paddle.subscriptions.get(subscriptionId);
  }

  async cancelSubscription(subscriptionId: string) {
    return this.paddle.subscriptions.cancel(subscriptionId, {
      effective_from: 'next_billing_period',
    });
  }

  verifyWebhook(rawBody: string, signature: string): boolean {
    const secret = this.configService.get('PADDLE_WEBHOOK_SECRET', '');
    // Implement webhook signature verification
    return !!secret && !!rawBody && !!signature;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'paddle', 'paddle.service.ts'), `import { Paddle } from '@paddle/paddle-node-sdk';

const paddle = new Paddle(process.env.PADDLE_API_KEY || '');

export async function createCheckout(params: {
  items: Array<{ priceId: string; quantity: number }>;
  customerEmail?: string;
  successUrl?: string;
}) {
  return paddle.transactions.create({
    items: params.items.map((i) => ({
      price_id: i.priceId,
      quantity: i.quantity,
    })),
    checkout: {
      url: params.successUrl,
    },
    customer_id: undefined,
  });
}

export async function getSubscription(subscriptionId: string) {
  return paddle.subscriptions.get(subscriptionId);
}

export async function cancelSubscription(subscriptionId: string) {
  return paddle.subscriptions.cancel(subscriptionId, {
    effective_from: 'next_billing_period',
  });
}

export function verifyWebhook(rawBody: string, signature: string): boolean {
  const secret = process.env.PADDLE_WEBHOOK_SECRET || '';
  // Implement webhook signature verification
  return !!secret && !!rawBody && !!signature;
}
`);
  }

  dependencies['@paddle/paddle-node-sdk'] = deps['@paddle/paddle-node-sdk'];
};
