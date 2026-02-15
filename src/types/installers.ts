import type { ProjectConfig, EnvEntry } from './config.js';

export interface InstallerOptions {
  config: ProjectConfig;
  projectDir: string;
  apiDir: string;
  webDir: string;
  envEntries: EnvEntry[];
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
  dockerServices: string[];
}

export type InstallerFn = (opts: InstallerOptions) => Promise<void>;

export interface InstallerEntry {
  inUse: boolean;
  installer: InstallerFn;
}

export type InstallerMap = Record<string, InstallerEntry>;
