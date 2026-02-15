import path from 'path';
import type { ProjectConfig, EnvEntry } from '../types/config.js';
import { writeFile } from '../helpers/filesystem.js';

export async function generateEnv(
  config: ProjectConfig,
  apiDir: string,
  envEntries: EnvEntry[]
): Promise<void> {
  // Add base entries
  const baseEntries: EnvEntry[] = [
    { key: 'NODE_ENV', value: 'development', category: 'App', comment: 'Ambiente' },
    { key: 'PORT', value: '3001', category: 'App' },
  ];

  // Database entries
  if (config.database === 'postgresql') {
    baseEntries.push({
      key: 'DATABASE_URL',
      value: `postgresql://postgres:postgres@localhost:5432/${config.projectName.replace(/-/g, '_')}`,
      category: 'Database',
    });
  } else if (config.database === 'mysql') {
    baseEntries.push({
      key: 'DATABASE_URL',
      value: `mysql://user:password@localhost:3306/${config.projectName.replace(/-/g, '_')}`,
      category: 'Database',
    });
  } else if (config.database === 'mongodb') {
    baseEntries.push({
      key: 'MONGODB_URI',
      value: `mongodb://root:root@localhost:27017/${config.projectName.replace(/-/g, '_')}?authSource=admin`,
      category: 'Database',
    });
  }

  const allEntries = [...baseEntries, ...envEntries];

  // Group by category
  const categories = new Map<string, EnvEntry[]>();
  for (const entry of allEntries) {
    const cat = entry.category;
    if (!categories.has(cat)) categories.set(cat, []);
    categories.get(cat)!.push(entry);
  }

  // Build .env content
  const lines: string[] = [];
  for (const [category, entries] of categories) {
    lines.push(`# ${category}`);
    for (const entry of entries) {
      if (entry.comment) lines.push(`# ${entry.comment}`);
      lines.push(`${entry.key}="${entry.value}"`);
    }
    lines.push('');
  }

  const envContent = lines.join('\n');

  // Write .env and .env.example
  await writeFile(path.join(apiDir, '.env'), envContent);
  await writeFile(path.join(apiDir, '.env.example'), envContent);
}
