import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const asaasInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'asaas'));

  envEntries.push(
    { key: 'ASAAS_API_KEY', value: '', category: 'Asaas', comment: 'Obtenha em https://www.asaas.com' },
    { key: 'ASAAS_ENVIRONMENT', value: 'sandbox', category: 'Asaas' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'asaas', 'asaas.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class AsaasService {
  private client: AxiosInstance;

  constructor(private configService: ConfigService) {
    const env = this.configService.get('ASAAS_ENVIRONMENT', 'sandbox');
    const baseURL =
      env === 'production'
        ? 'https://api.asaas.com/v3'
        : 'https://sandbox.asaas.com/api/v3';

    this.client = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
        access_token: this.configService.get('ASAAS_API_KEY', ''),
      },
    });
  }

  async createCharge(params: {
    customer: string;
    billingType: 'BOLETO' | 'PIX' | 'CREDIT_CARD';
    value: number;
    dueDate: string;
    description?: string;
  }) {
    const { data } = await this.client.post('/payments', {
      customer: params.customer,
      billingType: params.billingType,
      value: params.value,
      dueDate: params.dueDate,
      description: params.description,
    });
    return data;
  }

  async getCharge(chargeId: string) {
    const { data } = await this.client.get(\`/payments/\${chargeId}\`);
    return data;
  }

  async createCustomer(params: {
    name: string;
    cpfCnpj: string;
    email?: string;
    phone?: string;
  }) {
    const { data } = await this.client.post('/customers', params);
    return data;
  }

  async getPixQrCode(chargeId: string) {
    const { data } = await this.client.get(\`/payments/\${chargeId}/pixQrCode\`);
    return data;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'asaas', 'asaas.service.ts'), `import axios from 'axios';

const env = process.env.ASAAS_ENVIRONMENT || 'sandbox';
const baseURL =
  env === 'production'
    ? 'https://api.asaas.com/v3'
    : 'https://sandbox.asaas.com/api/v3';

const client = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
    access_token: process.env.ASAAS_API_KEY || '',
  },
});

export async function createCharge(params: {
  customer: string;
  billingType: 'BOLETO' | 'PIX' | 'CREDIT_CARD';
  value: number;
  dueDate: string;
  description?: string;
}) {
  const { data } = await client.post('/payments', {
    customer: params.customer,
    billingType: params.billingType,
    value: params.value,
    dueDate: params.dueDate,
    description: params.description,
  });
  return data;
}

export async function getCharge(chargeId: string) {
  const { data } = await client.get(\`/payments/\${chargeId}\`);
  return data;
}

export async function createCustomer(params: {
  name: string;
  cpfCnpj: string;
  email?: string;
  phone?: string;
}) {
  const { data } = await client.post('/customers', params);
  return data;
}

export async function getPixQrCode(chargeId: string) {
  const { data } = await client.get(\`/payments/\${chargeId}/pixQrCode\`);
  return data;
}
`);
  }

  dependencies['axios'] = deps.axios;
};
