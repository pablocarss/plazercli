import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const abacatePayInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'abacate-pay'));

  envEntries.push(
    { key: 'ABACATEPAY_API_KEY', value: '', category: 'AbacatePay', comment: 'Obtenha em https://abacatepay.com' },
    { key: 'ABACATEPAY_API_URL', value: 'https://api.abacatepay.com/v1', category: 'AbacatePay' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'abacate-pay', 'abacate-pay.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { type AxiosInstance } from 'axios';

@Injectable()
export class AbacatePayService {
  private client: AxiosInstance;

  constructor(private configService: ConfigService) {
    this.client = axios.create({
      baseURL: this.configService.get('ABACATEPAY_API_URL', 'https://api.abacatepay.com/v1'),
      headers: {
        Authorization: \`Bearer \${this.configService.get('ABACATEPAY_API_KEY')}\`,
        'Content-Type': 'application/json',
      },
    });
  }

  async createPayment(params: {
    amount: number;
    description: string;
    customerEmail: string;
  }) {
    const { data } = await this.client.post('/payments', {
      amount: params.amount,
      description: params.description,
      customer: { email: params.customerEmail },
    });
    return data;
  }

  async getPayment(paymentId: string) {
    const { data } = await this.client.get(\`/payments/\${paymentId}\`);
    return data;
  }

  async createPixPayment(params: {
    amount: number;
    description: string;
    customerEmail: string;
  }) {
    const { data } = await this.client.post('/payments/pix', {
      amount: params.amount,
      description: params.description,
      customer: { email: params.customerEmail },
    });
    return data;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'abacate-pay', 'abacate-pay.service.ts'), `import axios from 'axios';

const API_URL = process.env.ABACATEPAY_API_URL || 'https://api.abacatepay.com/v1';
const API_KEY = process.env.ABACATEPAY_API_KEY || '';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    Authorization: \`Bearer \${API_KEY}\`,
    'Content-Type': 'application/json',
  },
});

export async function createPayment(params: {
  amount: number;
  description: string;
  customerEmail: string;
}) {
  const { data } = await client.post('/payments', {
    amount: params.amount,
    description: params.description,
    customer: { email: params.customerEmail },
  });
  return data;
}

export async function getPayment(paymentId: string) {
  const { data } = await client.get(\`/payments/\${paymentId}\`);
  return data;
}

export async function createPixPayment(params: {
  amount: number;
  description: string;
  customerEmail: string;
}) {
  const { data } = await client.post('/payments/pix', {
    amount: params.amount,
    description: params.description,
    customer: { email: params.customerEmail },
  });
  return data;
}
`);
  }

  dependencies['axios'] = deps.axios;
};
