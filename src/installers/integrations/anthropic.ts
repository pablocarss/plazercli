import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const anthropicInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'anthropic'));

  envEntries.push(
    { key: 'ANTHROPIC_API_KEY', value: '', category: 'Anthropic', comment: 'Obtenha em https://console.anthropic.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'anthropic', 'anthropic.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Anthropic from '@anthropic-ai/sdk';

@Injectable()
export class AnthropicService {
  private client: Anthropic;

  constructor(private configService: ConfigService) {
    this.client = new Anthropic({
      apiKey: this.configService.get('ANTHROPIC_API_KEY', ''),
    });
  }

  async chat(messages: Anthropic.MessageParam[]) {
    const response = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages,
    });
    const textBlock = response.content.find((block) => block.type === 'text');
    return textBlock?.type === 'text' ? textBlock.text : '';
  }

  async completion(prompt: string) {
    return this.chat([{ role: 'user', content: prompt }]);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'anthropic', 'anthropic.service.ts'), `import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function chat(messages: Anthropic.MessageParam[]) {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages,
  });
  const textBlock = response.content.find((block) => block.type === 'text');
  return textBlock?.type === 'text' ? textBlock.text : '';
}

export async function completion(prompt: string) {
  return chat([{ role: 'user', content: prompt }]);
}
`);
  }

  dependencies['@anthropic-ai/sdk'] = deps['@anthropic-ai/sdk'];
};
