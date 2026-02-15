import { readFile, writeFile } from './filesystem.js';
import path from 'path';

export interface PackageJson {
  name: string;
  version: string;
  private?: boolean;
  description?: string;
  type?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: string[];
  [key: string]: unknown;
}

export async function readPackageJson(dir: string): Promise<PackageJson> {
  const content = await readFile(path.join(dir, 'package.json'));
  return JSON.parse(content);
}

export async function writePackageJson(dir: string, pkg: PackageJson): Promise<void> {
  await writeFile(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
}

export function addDependency(
  pkg: PackageJson,
  name: string,
  version: string
): void {
  if (!pkg.dependencies) pkg.dependencies = {};
  pkg.dependencies[name] = version;
}

export function addDevDependency(
  pkg: PackageJson,
  name: string,
  version: string
): void {
  if (!pkg.devDependencies) pkg.devDependencies = {};
  pkg.devDependencies[name] = version;
}

export function addScript(
  pkg: PackageJson,
  name: string,
  command: string
): void {
  if (!pkg.scripts) pkg.scripts = {};
  pkg.scripts[name] = command;
}

export function sortDeps(pkg: PackageJson): PackageJson {
  if (pkg.dependencies) {
    pkg.dependencies = Object.fromEntries(
      Object.entries(pkg.dependencies).sort(([a], [b]) => a.localeCompare(b))
    );
  }
  if (pkg.devDependencies) {
    pkg.devDependencies = Object.fromEntries(
      Object.entries(pkg.devDependencies).sort(([a], [b]) => a.localeCompare(b))
    );
  }
  return pkg;
}
