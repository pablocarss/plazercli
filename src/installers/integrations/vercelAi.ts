import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const vercelAiInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'ai'));

  envEntries.push(
    { key: 'OPENAI_API_KEY', value: '', category: 'AI', comment: 'Provider padrao - Obtenha em https://platform.openai.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'ai', 'ai.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { generateText as aiGenerateText, streamText as aiStreamText } from 'ai';
import { openai } from '@ai-sdk/openai';

@Injectable()
export class AIService {
  constructor(private configService: ConfigService) {
    process.env.OPENAI_API_KEY = this.configService.get('OPENAI_API_KEY', '');
  }

  async generateText(prompt: string) {
    const { text } = await aiGenerateText({
      model: openai('gpt-4o'),
      prompt,
    });
    return text;
  }

  async streamText(prompt: string) {
    const result = aiStreamText({
      model: openai('gpt-4o'),
      prompt,
    });
    return result;
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'ai', 'ai.service.ts'), `import { generateText as aiGenerateText, streamText as aiStreamText } from 'ai';
import { openai } from '@ai-sdk/openai';

export async function generateText(prompt: string) {
  const { text } = await aiGenerateText({
    model: openai('gpt-4o'),
    prompt,
  });
  return text;
}

export async function streamText(prompt: string) {
  const result = aiStreamText({
    model: openai('gpt-4o'),
    prompt,
  });
  return result;
}
`);
  }

  dependencies['ai'] = deps.ai;
  dependencies['@ai-sdk/openai'] = deps['@ai-sdk/openai'];
};
