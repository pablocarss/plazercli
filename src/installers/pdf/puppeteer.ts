import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const puppeteerInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'pdf'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'pdf', 'puppeteer.service.ts'), `import { Injectable } from '@nestjs/common';
import puppeteer, { type PDFOptions, type ScreenshotOptions } from 'puppeteer';

@Injectable()
export class PuppeteerService {
  /**
   * Converte HTML em PDF.
   * @param html - Conteudo HTML a ser convertido.
   * @param options - Opcoes adicionais do PDF.
   */
  async htmlToPdf(html: string, options?: PDFOptions): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
        ...options,
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }

  /**
   * Captura um screenshot de uma URL.
   * @param url - URL para capturar.
   * @param options - Opcoes adicionais do screenshot.
   */
  async screenshot(url: string, options?: ScreenshotOptions): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 720 });
      await page.goto(url, { waitUntil: 'networkidle0' });

      const screenshot = await page.screenshot({
        type: 'png',
        fullPage: false,
        ...options,
      });

      return Buffer.from(screenshot);
    } finally {
      await browser.close();
    }
  }

  /**
   * Gera um PDF a partir de uma URL.
   * @param url - URL para converter em PDF.
   * @param options - Opcoes adicionais do PDF.
   */
  async urlToPdf(url: string, options?: PDFOptions): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'networkidle0' });

      const pdf = await page.pdf({
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
        ...options,
      });

      return Buffer.from(pdf);
    } finally {
      await browser.close();
    }
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'pdf', 'puppeteer.ts'), `import puppeteer, { type PDFOptions, type ScreenshotOptions } from 'puppeteer';

/**
 * Converte HTML em PDF.
 *
 * Uso:
 *   import { htmlToPdf } from './infra/pdf/puppeteer.js';
 *
 *   const pdf = await htmlToPdf('<h1>Hello</h1>');
 *   res.setHeader('Content-Type', 'application/pdf');
 *   res.send(pdf);
 *
 * @param html - Conteudo HTML a ser convertido.
 * @param options - Opcoes adicionais do PDF.
 */
export async function htmlToPdf(html: string, options?: PDFOptions): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm',
      },
      ...options,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

/**
 * Captura um screenshot de uma URL.
 * @param url - URL para capturar.
 * @param options - Opcoes adicionais do screenshot.
 */
export async function screenshot(url: string, options?: ScreenshotOptions): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    await page.goto(url, { waitUntil: 'networkidle0' });

    const screenshot = await page.screenshot({
      type: 'png',
      fullPage: false,
      ...options,
    });

    return Buffer.from(screenshot);
  } finally {
    await browser.close();
  }
}

/**
 * Gera um PDF a partir de uma URL.
 * @param url - URL para converter em PDF.
 * @param options - Opcoes adicionais do PDF.
 */
export async function urlToPdf(url: string, options?: PDFOptions): Promise<Buffer> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0' });

    const pdf = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm',
      },
      ...options,
    });

    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
}

export default { htmlToPdf, screenshot, urlToPdf };
`);
  }

  dependencies['puppeteer'] = deps.puppeteer;
};
