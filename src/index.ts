import { parseArgs } from './cli/args.js';
import { runPrompts } from './cli/prompts.js';
import { printBanner, printSummary, logger } from './helpers/logger.js';
import { generateProject } from './generators/project.js';
import { confirm } from '@inquirer/prompts';

async function main() {
  const flags = parseArgs();

  printBanner();
  const config = await runPrompts(flags);

  printSummary(config);

  const confirmed = await confirm({
    message: '✅ Confirma a criação do projeto com essas configurações?',
    default: true,
  });

  if (!confirmed) {
    logger.warn('Criação cancelada.');
    process.exit(0);
  }

  await generateProject(config);
}

main().catch((error) => {
  logger.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
