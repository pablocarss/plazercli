import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const stripeInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'stripe'));

  envEntries.push(
    { key: 'STRIPE_SECRET_KEY', value: '', category: 'Stripe', comment: 'Obtenha em https://dashboard.stripe.com' },
    { key: 'STRIPE_WEBHOOK_SECRET', value: '', category: 'Stripe' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'stripe', 'stripe.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY', ''), {
      apiVersion: '2024-12-18.acacia',
    });
  }

  async createCheckoutSession(params: {
    priceId: string;
    successUrl: string;
    cancelUrl: string;
    customerEmail?: string;
  }) {
    return this.stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: params.priceId, quantity: 1 }],
      success_url: params.successUrl,
      cancel_url: params.cancelUrl,
      customer_email: params.customerEmail,
    });
  }

  async createPaymentIntent(amount: number, currency = 'brl') {
    return this.stripe.paymentIntents.create({
      amount,
      currency,
    });
  }

  constructWebhookEvent(body: Buffer, signature: string) {
    const webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET', '');
    return this.stripe.webhooks.constructEvent(body, signature, webhookSecret);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'stripe', 'stripe.service.ts'), `import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

export async function createCheckoutSession(params: {
  priceId: string;
  successUrl: string;
  cancelUrl: string;
  customerEmail?: string;
}) {
  return stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: params.priceId, quantity: 1 }],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    customer_email: params.customerEmail,
  });
}

export async function createPaymentIntent(amount: number, currency = 'brl') {
  return stripe.paymentIntents.create({ amount, currency });
}

export function constructWebhookEvent(body: Buffer, signature: string) {
  return stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET || ''
  );
}
`);
  }

  dependencies['stripe'] = deps.stripe;
};
