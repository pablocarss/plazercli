import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const googleGeminiInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'gemini'));

  envEntries.push(
    { key: 'GOOGLE_AI_API_KEY', value: '', category: 'Google Gemini', comment: 'Obtenha em https://aistudio.google.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'gemini', 'gemini.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI, Content } from '@google/generative-ai';

@Injectable()
export class GeminiService {
  private genAI: GoogleGenerativeAI;

  constructor(private configService: ConfigService) {
    this.genAI = new GoogleGenerativeAI(
      this.configService.get('GOOGLE_AI_API_KEY', ''),
    );
  }

  async generateContent(prompt: string) {
    const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  async chat(messages: Array<{ role: 'user' | 'model'; content: string }>) {
    const model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
    const history: Content[] = messages.slice(0, -1).map((m) => ({
      role: m.role,
      parts: [{ text: m.content }],
    }));

    const chat = model.startChat({ history });
    const lastMessage = messages[messages.length - 1];
    const result = await chat.sendMessage(lastMessage?.content ?? '');
    return result.response.text();
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'gemini', 'gemini.service.ts'), `import { GoogleGenerativeAI, Content } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || '');

export async function generateContent(prompt: string) {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function chat(messages: Array<{ role: 'user' | 'model'; content: string }>) {
  const model = genAI.getGenerativeModel({ model: 'gemini-pro' });
  const history: Content[] = messages.slice(0, -1).map((m) => ({
    role: m.role,
    parts: [{ text: m.content }],
  }));

  const chatSession = model.startChat({ history });
  const lastMessage = messages[messages.length - 1];
  const result = await chatSession.sendMessage(lastMessage?.content ?? '');
  return result.response.text();
}
`);
  }

  dependencies['@google/generative-ai'] = deps['@google/generative-ai'];
};
