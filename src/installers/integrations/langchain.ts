import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const langchainInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'integrations', 'langchain'));

  envEntries.push(
    { key: 'OPENAI_API_KEY', value: '', category: 'LangChain', comment: 'Obtenha em https://platform.openai.com' },
  );

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'langchain', 'langchain.service.ts'), `import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

@Injectable()
export class LangchainService {
  private model: ChatOpenAI;
  private embeddings: OpenAIEmbeddings;

  constructor(private configService: ConfigService) {
    this.model = new ChatOpenAI({
      openAIApiKey: this.configService.get('OPENAI_API_KEY', ''),
      modelName: 'gpt-4o',
      temperature: 0.7,
    });

    this.embeddings = new OpenAIEmbeddings({
      openAIApiKey: this.configService.get('OPENAI_API_KEY', ''),
    });
  }

  /**
   * Envia uma mensagem para o modelo e retorna a resposta.
   */
  async chat(prompt: string): Promise<string> {
    const response = await this.model.invoke([
      new HumanMessage(prompt),
    ]);
    return response.content as string;
  }

  /**
   * Realiza uma consulta RAG (Retrieval-Augmented Generation).
   * Recebe uma pergunta e o contexto relevante ja recuperado.
   */
  async ragQuery(question: string, context: string): Promise<string> {
    const response = await this.model.invoke([
      new SystemMessage(
        \`Voce e um assistente que responde perguntas com base no contexto fornecido.
Se a resposta nao estiver no contexto, diga que nao sabe.

Contexto:
\${context}\`,
      ),
      new HumanMessage(question),
    ]);
    return response.content as string;
  }

  /**
   * Divide um texto em chunks para processamento.
   */
  async splitText(text: string, chunkSize = 1000, chunkOverlap = 200): Promise<string[]> {
    const splitter = new RecursiveCharacterTextSplitter({
      chunkSize,
      chunkOverlap,
    });
    const docs = await splitter.createDocuments([text]);
    return docs.map((doc) => doc.pageContent);
  }

  /**
   * Gera embeddings para um texto.
   */
  async getEmbeddings(text: string): Promise<number[]> {
    return this.embeddings.embedQuery(text);
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'integrations', 'langchain', 'langchain.service.ts'), `import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { HumanMessage, SystemMessage } from 'langchain/schema';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

const model = new ChatOpenAI({
  openAIApiKey: process.env.OPENAI_API_KEY || '',
  modelName: 'gpt-4o',
  temperature: 0.7,
});

const embeddings = new OpenAIEmbeddings({
  openAIApiKey: process.env.OPENAI_API_KEY || '',
});

/**
 * Envia uma mensagem para o modelo e retorna a resposta.
 */
export async function chat(prompt: string): Promise<string> {
  const response = await model.invoke([
    new HumanMessage(prompt),
  ]);
  return response.content as string;
}

/**
 * Realiza uma consulta RAG (Retrieval-Augmented Generation).
 * Recebe uma pergunta e o contexto relevante ja recuperado.
 */
export async function ragQuery(question: string, context: string): Promise<string> {
  const response = await model.invoke([
    new SystemMessage(
      \`Voce e um assistente que responde perguntas com base no contexto fornecido.
Se a resposta nao estiver no contexto, diga que nao sabe.

Contexto:
\${context}\`,
    ),
    new HumanMessage(question),
  ]);
  return response.content as string;
}

/**
 * Divide um texto em chunks para processamento.
 */
export async function splitText(text: string, chunkSize = 1000, chunkOverlap = 200): Promise<string[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize,
    chunkOverlap,
  });
  const docs = await splitter.createDocuments([text]);
  return docs.map((doc) => doc.pageContent);
}

/**
 * Gera embeddings para um texto.
 */
export async function getEmbeddings(text: string): Promise<number[]> {
  return embeddings.embedQuery(text);
}
`);
  }

  dependencies['langchain'] = deps.langchain;
  dependencies['@langchain/openai'] = deps['@langchain/openai'];
};
