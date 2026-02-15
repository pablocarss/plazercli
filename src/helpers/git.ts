import { execa } from 'execa';

export async function initGit(projectDir: string): Promise<void> {
  await execa('git', ['init'], { cwd: projectDir });
  await execa('git', ['add', '-A'], { cwd: projectDir });
  await execa('git', ['commit', '-m', 'chore: initial commit from plazercli'], {
    cwd: projectDir,
  });
}
