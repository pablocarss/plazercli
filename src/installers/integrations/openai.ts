import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const openaiInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'openai'));

  envEntries.push(
    { key: 'OPENAI_API_KEY', value: '', category: 'OpenAI', comment: 'Obtenha em https://platform.openai.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'openai', 'openai.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class OpenAIService {
  private client: OpenAI;

  constructor(private configService: ConfigService) {
    this.client = new OpenAI({
      apiKey: this.configService.get('OPENAI_API_KEY', ''),
    });
  }

  async chat(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
    const response = await this.client.chat.completions.create({
      model: 'gpt-4o',
      messages,
    });
    return response.choices[0]?.message?.content ?? '';
  }

  async completion(prompt: string) {
    return this.chat([{ role: 'user', content: prompt }]);
  }

  async embedding(text: string) {
    const response = await this.client.embeddings.create({
      model: 'text-embedding-3-small',
      input: text,
    });
    return response.data[0]?.embedding ?? [];
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'openai', 'openai.service.ts'), `import OpenAI from 'openai';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

export async function chat(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages,
  });
  return response.choices[0]?.message?.content ?? '';
}

export async function completion(prompt: string) {
  return chat([{ role: 'user', content: prompt }]);
}

export async function embedding(text: string) {
  const response = await client.embeddings.create({
    model: 'text-embedding-3-small',
    input: text,
  });
  return response.data[0]?.embedding ?? [];
}
`);
  }

  dependencies['openai'] = deps.openai;
};
