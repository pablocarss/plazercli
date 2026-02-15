import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const paypalInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'paypal'));

  envEntries.push(
    { key: 'PAYPAL_CLIENT_ID', value: '', category: 'PayPal', comment: 'Obtenha em https://developer.paypal.com' },
    { key: 'PAYPAL_CLIENT_SECRET', value: '', category: 'PayPal' },
    { key: 'PAYPAL_MODE', value: 'sandbox', category: 'PayPal', comment: 'sandbox ou live' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'paypal', 'paypal.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import checkoutNodeJssdk from '@paypal/checkout-server-sdk';

@Injectable()
export class PayPalService {
  private client: checkoutNodeJssdk.core.PayPalHttpClient;

  constructor(private configService: ConfigService) {
    const clientId = this.configService.get('PAYPAL_CLIENT_ID', '');
    const clientSecret = this.configService.get('PAYPAL_CLIENT_SECRET', '');
    const mode = this.configService.get('PAYPAL_MODE', 'sandbox');

    const environment =
      mode === 'live'
        ? new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret)
        : new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);

    this.client = new checkoutNodeJssdk.core.PayPalHttpClient(environment);
  }

  async createOrder(amount: string, currency = 'USD') {
    const request = new checkoutNodeJssdk.orders.OrdersCreateRequest();
    request.prefer('return=representation');
    request.requestBody({
      intent: 'CAPTURE',
      purchase_units: [
        {
          amount: {
            currency_code: currency,
            value: amount,
          },
        },
      ],
    });

    const response = await this.client.execute(request);
    return response.result;
  }

  async capturePayment(orderId: string) {
    const request = new checkoutNodeJssdk.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});
    const response = await this.client.execute(request);
    return response.result;
  }

  async getOrderDetails(orderId: string) {
    const request = new checkoutNodeJssdk.orders.OrdersGetRequest(orderId);
    const response = await this.client.execute(request);
    return response.result;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'paypal', 'paypal.service.ts'), `import checkoutNodeJssdk from '@paypal/checkout-server-sdk';

const clientId = process.env.PAYPAL_CLIENT_ID || '';
const clientSecret = process.env.PAYPAL_CLIENT_SECRET || '';
const mode = process.env.PAYPAL_MODE || 'sandbox';

const environment =
  mode === 'live'
    ? new checkoutNodeJssdk.core.LiveEnvironment(clientId, clientSecret)
    : new checkoutNodeJssdk.core.SandboxEnvironment(clientId, clientSecret);

const client = new checkoutNodeJssdk.core.PayPalHttpClient(environment);

export async function createOrder(amount: string, currency = 'USD') {
  const request = new checkoutNodeJssdk.orders.OrdersCreateRequest();
  request.prefer('return=representation');
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [
      {
        amount: {
          currency_code: currency,
          value: amount,
        },
      },
    ],
  });

  const response = await client.execute(request);
  return response.result;
}

export async function capturePayment(orderId: string) {
  const request = new checkoutNodeJssdk.orders.OrdersCaptureRequest(orderId);
  request.requestBody({});
  const response = await client.execute(request);
  return response.result;
}

export async function getOrderDetails(orderId: string) {
  const request = new checkoutNodeJssdk.orders.OrdersGetRequest(orderId);
  const response = await client.execute(request);
  return response.result;
}
`);
  }

  dependencies['@paypal/checkout-server-sdk'] = deps['@paypal/checkout-server-sdk'];
};
