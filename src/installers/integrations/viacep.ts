import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const viacepInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'viacep'));

  const serviceContent = `import axios from 'axios';

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  erro?: boolean;
}

const VIACEP_URL = 'https://viacep.com.br/ws';

export async function fetchAddress(cep: string): Promise<ViaCepResponse | null> {
  const cleanCep = cep.replace(/\\D/g, '');
  if (cleanCep.length !== 8) throw new Error('CEP deve ter 8 dígitos');

  const { data } = await axios.get<ViaCepResponse>(\`\${VIACEP_URL}/\${cleanCep}/json\`);
  if (data.erro) return null;
  return data;
}
`;

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'viacep', 'viacep.service.ts'), `import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface ViaCepResponse {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge: string;
  erro?: boolean;
}

@Injectable()
export class ViaCepService {
  private readonly baseUrl = 'https://viacep.com.br/ws';

  async fetchAddress(cep: string): Promise<ViaCepResponse | null> {
    const cleanCep = cep.replace(/\\D/g, '');
    if (cleanCep.length !== 8) throw new Error('CEP deve ter 8 dígitos');

    const { data } = await axios.get<ViaCepResponse>(\`\${this.baseUrl}/\${cleanCep}/json\`);
    if (data.erro) return null;
    return data;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'viacep', 'viacep.service.ts'), serviceContent);
  }

  dependencies['axios'] = deps.axios;
};
