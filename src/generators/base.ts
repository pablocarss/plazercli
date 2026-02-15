import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { ensureDir, writeFile, copyFile, getTemplatePath } from '../helpers/filesystem.js';
import { renderTemplate } from '../helpers/template.js';
import { getRunCommand } from '../helpers/runtime.js';

export async function generateBase(config: ProjectConfig): Promise<void> {
  const { projectDir, projectName, projectDescription, runtime } = config;

  // Create root directories
  await ensureDir(projectDir);
  await ensureDir(path.join(projectDir, 'apps'));
  await ensureDir(path.join(projectDir, 'apps', 'api'));
  await ensureDir(path.join(projectDir, 'apps', 'web'));

  // Render root package.json
  const runCmd = getRunCommand(runtime);
  const packageJsonTemplate = getTemplatePath('base', 'root', 'package.json.ejs');
  const packageJsonContent = await renderTemplate(packageJsonTemplate, {
    projectName,
    projectDescription,
    runCmd,
  });
  await writeFile(path.join(projectDir, 'package.json'), packageJsonContent);

  // Copy static root files
  await copyFile(
    getTemplatePath('base', 'root', 'gitignore'),
    path.join(projectDir, '.gitignore')
  );
  await copyFile(
    getTemplatePath('base', 'root', 'editorconfig'),
    path.join(projectDir, '.editorconfig')
  );
  await copyFile(
    getTemplatePath('base', 'root', 'nvmrc'),
    path.join(projectDir, '.nvmrc')
  );

  // pnpm-workspace.yaml only for pnpm
  if (runtime === 'pnpm') {
    await copyFile(
      getTemplatePath('base', 'root', 'pnpm-workspace.yaml'),
      path.join(projectDir, 'pnpm-workspace.yaml')
    );
  }
}
