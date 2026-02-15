import { execa } from 'execa';
import type { ProjectConfig } from '../types/config.js';

export function getInstallCommand(runtime: ProjectConfig['runtime']): [string, string[]] {
  switch (runtime) {
    case 'bun':
      return ['bun', ['install']];
    case 'pnpm':
      return ['pnpm', ['install']];
    case 'npm':
      return ['npm', ['install']];
  }
}

export function getRunCommand(runtime: ProjectConfig['runtime']): string {
  switch (runtime) {
    case 'bun':
      return 'bun run';
    case 'pnpm':
      return 'pnpm run';
    case 'npm':
      return 'npm run';
  }
}

async function isCommandAvailable(cmd: string): Promise<boolean> {
  try {
    await execa('which', [cmd]);
    return true;
  } catch {
    return false;
  }
}

export async function installDependencies(
  projectDir: string,
  runtime: ProjectConfig['runtime']
): Promise<{ success: boolean; fallback?: string }> {
  const [cmd, args] = getInstallCommand(runtime);

  // Check if selected runtime is available
  if (await isCommandAvailable(cmd)) {
    await execa(cmd, args, { cwd: projectDir, stdio: 'pipe' });
    return { success: true };
  }

  // Try fallback runtimes
  const fallbacks: ProjectConfig['runtime'][] = ['npm', 'pnpm', 'bun'];
  for (const fb of fallbacks) {
    if (fb === runtime) continue;
    const [fbCmd, fbArgs] = getInstallCommand(fb);
    if (await isCommandAvailable(fbCmd)) {
      await execa(fbCmd, fbArgs, { cwd: projectDir, stdio: 'pipe' });
      return { success: true, fallback: fb };
    }
  }

  return { success: false };
}
