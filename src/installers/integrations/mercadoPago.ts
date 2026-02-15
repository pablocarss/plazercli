import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const mercadoPagoInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'mercado-pago'));

  envEntries.push(
    { key: 'MERCADOPAGO_ACCESS_TOKEN', value: '', category: 'Mercado Pago', comment: 'Obtenha em https://www.mercadopago.com.br/developers' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'mercado-pago', 'mercado-pago.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';

@Injectable()
export class MercadoPagoService {
  private client: MercadoPagoConfig;

  constructor(private configService: ConfigService) {
    this.client = new MercadoPagoConfig({
      accessToken: this.configService.get('MERCADOPAGO_ACCESS_TOKEN', ''),
    });
  }

  async createPreference(params: {
    title: string;
    quantity: number;
    unitPrice: number;
    successUrl?: string;
    failureUrl?: string;
  }) {
    const preference = new Preference(this.client);
    return preference.create({
      body: {
        items: [
          {
            id: 'item-1',
            title: params.title,
            quantity: params.quantity,
            unit_price: params.unitPrice,
            currency_id: 'BRL',
          },
        ],
        back_urls: {
          success: params.successUrl || 'http://localhost:3000/success',
          failure: params.failureUrl || 'http://localhost:3000/failure',
        },
        auto_return: 'approved',
      },
    });
  }

  async getPayment(paymentId: string) {
    const payment = new Payment(this.client);
    return payment.get({ id: paymentId });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'mercado-pago', 'mercado-pago.service.ts'), `import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';

const client = new MercadoPagoConfig({
  accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN || '',
});

export async function createPreference(params: {
  title: string;
  quantity: number;
  unitPrice: number;
  successUrl?: string;
  failureUrl?: string;
}) {
  const preference = new Preference(client);
  return preference.create({
    body: {
      items: [
        {
          id: 'item-1',
          title: params.title,
          quantity: params.quantity,
          unit_price: params.unitPrice,
          currency_id: 'BRL',
        },
      ],
      back_urls: {
        success: params.successUrl || 'http://localhost:3000/success',
        failure: params.failureUrl || 'http://localhost:3000/failure',
      },
      auto_return: 'approved',
    },
  });
}

export async function getPayment(paymentId: string) {
  const payment = new Payment(client);
  return payment.get({ id: paymentId });
}
`);
  }

  dependencies['mercadopago'] = deps.mercadopago;
};
