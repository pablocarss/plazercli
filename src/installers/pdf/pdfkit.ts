import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const pdfkitInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies, devDependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'infra', 'pdf'));

  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'infra', 'pdf', 'pdf.service.ts'), `import { Injectable } from '@nestjs/common';
import PDFDocument from 'pdfkit';

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
}

interface ReportData {
  title: string;
  generatedAt: string;
  sections: Array<{
    heading: string;
    content: string;
  }>;
}

@Injectable()
export class PdfService {
  async generateInvoice(data: InvoiceData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Cabecalho
      doc.fontSize(20).text('FATURA', { align: 'center' });
      doc.moveDown();
      doc.fontSize(10)
        .text(\`Numero: \${data.invoiceNumber}\`)
        .text(\`Data: \${data.date}\`)
        .text(\`Cliente: \${data.customerName}\`)
        .text(\`Email: \${data.customerEmail}\`);
      doc.moveDown();

      // Tabela de itens
      doc.fontSize(12).text('Itens:', { underline: true });
      doc.moveDown(0.5);

      let total = 0;
      for (const item of data.items) {
        const subtotal = item.quantity * item.unitPrice;
        total += subtotal;
        doc.fontSize(10)
          .text(\`\${item.description}  |  Qtd: \${item.quantity}  |  Unitario: R$ \${item.unitPrice.toFixed(2)}  |  Subtotal: R$ \${subtotal.toFixed(2)}\`);
      }

      doc.moveDown();
      doc.fontSize(14).text(\`Total: R$ \${total.toFixed(2)}\`, { align: 'right' });

      doc.end();
    });
  }

  async generateReport(data: ReportData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({ margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Titulo
      doc.fontSize(24).text(data.title, { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(10).text(\`Gerado em: \${data.generatedAt}\`, { align: 'center' });
      doc.moveDown();

      // Secoes
      for (const section of data.sections) {
        doc.fontSize(16).text(section.heading, { underline: true });
        doc.moveDown(0.5);
        doc.fontSize(11).text(section.content);
        doc.moveDown();
      }

      doc.end();
    });
  }
}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'infra', 'pdf', 'pdf.ts'), `import PDFDocument from 'pdfkit';

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
  }>;
}

interface ReportData {
  title: string;
  generatedAt: string;
  sections: Array<{
    heading: string;
    content: string;
  }>;
}

export async function generateInvoice(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Cabecalho
    doc.fontSize(20).text('FATURA', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10)
      .text(\`Numero: \${data.invoiceNumber}\`)
      .text(\`Data: \${data.date}\`)
      .text(\`Cliente: \${data.customerName}\`)
      .text(\`Email: \${data.customerEmail}\`);
    doc.moveDown();

    // Tabela de itens
    doc.fontSize(12).text('Itens:', { underline: true });
    doc.moveDown(0.5);

    let total = 0;
    for (const item of data.items) {
      const subtotal = item.quantity * item.unitPrice;
      total += subtotal;
      doc.fontSize(10)
        .text(\`\${item.description}  |  Qtd: \${item.quantity}  |  Unitario: R$ \${item.unitPrice.toFixed(2)}  |  Subtotal: R$ \${subtotal.toFixed(2)}\`);
    }

    doc.moveDown();
    doc.fontSize(14).text(\`Total: R$ \${total.toFixed(2)}\`, { align: 'right' });

    doc.end();
  });
}

export async function generateReport(data: ReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Titulo
    doc.fontSize(24).text(data.title, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(10).text(\`Gerado em: \${data.generatedAt}\`, { align: 'center' });
    doc.moveDown();

    // Secoes
    for (const section of data.sections) {
      doc.fontSize(16).text(section.heading, { underline: true });
      doc.moveDown(0.5);
      doc.fontSize(11).text(section.content);
      doc.moveDown();
    }

    doc.end();
  });
}

export default { generateInvoice, generateReport };
`);
  }

  dependencies['pdfkit'] = deps.pdfkit;
  devDependencies['@types/pdfkit'] = deps['@types/pdfkit'];
};
