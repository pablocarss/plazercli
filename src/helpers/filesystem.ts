import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Resolve templates dir from both src/helpers/ (dev) and dist/ (built)
const TEMPLATE_DIR = fs.existsSync(path.resolve(__dirname, '../../templates'))
  ? path.resolve(__dirname, '../../templates')
  : path.resolve(__dirname, '../templates');

export function getTemplatePath(...segments: string[]): string {
  return path.join(TEMPLATE_DIR, ...segments);
}

export async function ensureDir(dir: string): Promise<void> {
  await fs.ensureDir(dir);
}

export async function copyDir(src: string, dest: string): Promise<void> {
  await fs.copy(src, dest, { overwrite: true });
}

export async function copyFile(src: string, dest: string): Promise<void> {
  await fs.ensureDir(path.dirname(dest));
  await fs.copyFile(src, dest);
}

export async function writeFile(filePath: string, content: string): Promise<void> {
  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, 'utf-8');
}

export async function readFile(filePath: string): Promise<string> {
  return fs.readFile(filePath, 'utf-8');
}

export async function pathExists(filePath: string): Promise<boolean> {
  return fs.pathExists(filePath);
}
