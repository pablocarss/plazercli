import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const pagSeguroInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'pagseguro'));

  envEntries.push(
    { key: 'PAGSEGURO_TOKEN', value: '', category: 'PagSeguro', comment: 'Obtenha em https://pagseguro.uol.com.br' },
    { key: 'PAGSEGURO_EMAIL', value: '', category: 'PagSeguro' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'pagseguro', 'pagseguro.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class PagSeguroService {
  private client: AxiosInstance;
  private token: string;
  private email: string;

  constructor(private configService: ConfigService) {
    this.token = this.configService.get('PAGSEGURO_TOKEN', '');
    this.email = this.configService.get('PAGSEGURO_EMAIL', '');
    this.client = axios.create({
      baseURL: 'https://ws.pagseguro.uol.com.br',
      headers: {
        'Content-Type': 'application/json',
        Authorization: \`Bearer \${this.token}\`,
      },
    });
  }

  async createPayment(params: {
    description: string;
    amount: number;
    referenceId: string;
    customerName: string;
    customerEmail: string;
    customerCpf: string;
  }) {
    const { data } = await this.client.post('/orders', {
      reference_id: params.referenceId,
      customer: {
        name: params.customerName,
        email: params.customerEmail,
        tax_id: params.customerCpf,
      },
      items: [
        {
          reference_id: params.referenceId,
          name: params.description,
          quantity: 1,
          unit_amount: Math.round(params.amount * 100),
        },
      ],
    });
    return data;
  }

  async getPayment(orderId: string) {
    const { data } = await this.client.get(\`/orders/\${orderId}\`);
    return data;
  }

  async createPixPayment(params: {
    amount: number;
    description: string;
    referenceId: string;
  }) {
    const { data } = await this.client.post('/orders', {
      reference_id: params.referenceId,
      items: [
        {
          reference_id: params.referenceId,
          name: params.description,
          quantity: 1,
          unit_amount: Math.round(params.amount * 100),
        },
      ],
      qr_codes: [
        {
          amount: { value: Math.round(params.amount * 100) },
        },
      ],
    });
    return data;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'pagseguro', 'pagseguro.service.ts'), `import axios from 'axios';

const client = axios.create({
  baseURL: 'https://ws.pagseguro.uol.com.br',
  headers: {
    'Content-Type': 'application/json',
    Authorization: \`Bearer \${process.env.PAGSEGURO_TOKEN || ''}\`,
  },
});

export async function createPayment(params: {
  description: string;
  amount: number;
  referenceId: string;
  customerName: string;
  customerEmail: string;
  customerCpf: string;
}) {
  const { data } = await client.post('/orders', {
    reference_id: params.referenceId,
    customer: {
      name: params.customerName,
      email: params.customerEmail,
      tax_id: params.customerCpf,
    },
    items: [
      {
        reference_id: params.referenceId,
        name: params.description,
        quantity: 1,
        unit_amount: Math.round(params.amount * 100),
      },
    ],
  });
  return data;
}

export async function getPayment(orderId: string) {
  const { data } = await client.get(\`/orders/\${orderId}\`);
  return data;
}

export async function createPixPayment(params: {
  amount: number;
  description: string;
  referenceId: string;
}) {
  const { data } = await client.post('/orders', {
    reference_id: params.referenceId,
    items: [
      {
        reference_id: params.referenceId,
        name: params.description,
        quantity: 1,
        unit_amount: Math.round(params.amount * 100),
      },
    ],
    qr_codes: [
      {
        amount: { value: Math.round(params.amount * 100) },
      },
    ],
  });
  return data;
}
`);
  }

  dependencies['axios'] = deps.axios;
};
