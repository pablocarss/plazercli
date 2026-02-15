import { Command } from 'commander';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Works from both src/cli/ (dev) and dist/ (built)
const pkgPath = path.resolve(__dirname, '../package.json');
const pkgPathAlt = path.resolve(__dirname, '../../package.json');
const pkg = JSON.parse(
  (() => {
    try { return readFileSync(pkgPath, 'utf-8'); }
    catch { return readFileSync(pkgPathAlt, 'utf-8'); }
  })()
);

export interface CliFlags {
  name?: string;
  yes?: boolean;
}

export function parseArgs(): CliFlags {
  const program = new Command();

  program
    .name('plazercli')
    .description('CLI para gerar projetos fullstack boilerplate')
    .version(pkg.version, '-v, --version')
    .option('-n, --name <name>', 'Nome do projeto')
    .option('-y, --yes', 'Usar valores padrão (skip prompts)')
    .parse();

  const opts = program.opts();
  return {
    name: opts.name,
    yes: opts.yes,
  };
}
