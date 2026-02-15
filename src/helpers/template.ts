import ejs from 'ejs';
import { readFile, writeFile, getTemplatePath } from './filesystem.js';
import path from 'path';

export async function renderTemplate(
  templatePath: string,
  data: Record<string, unknown>
): Promise<string> {
  const template = await readFile(templatePath);
  return ejs.render(template, data, { async: false });
}

export async function renderTemplateToFile(
  templateRelativePath: string,
  destPath: string,
  data: Record<string, unknown>
): Promise<void> {
  const templatePath = getTemplatePath(templateRelativePath);
  const rendered = await renderTemplate(templatePath, data);

  // Remove .ejs extension from destination if present
  const finalDest = destPath.endsWith('.ejs')
    ? destPath.slice(0, -4)
    : destPath;

  await writeFile(finalDest, rendered);
}

export async function renderAndWrite(
  templateDir: string,
  destDir: string,
  fileName: string,
  data: Record<string, unknown>
): Promise<void> {
  const templatePath = path.join(templateDir, `${fileName}.ejs`);
  const rendered = await renderTemplate(templatePath, data);
  await writeFile(path.join(destDir, fileName), rendered);
}
