import { InstallerFn } from '../../types/installer.js';

export const neonDbInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  dependencies['@neondatabase/serverless'] = '^0.9.5';

  envEntries.push(
    '# Neon Database',
    'NEON_DATABASE_URL=postgres://user:password@ep-xxx.us-east-2.aws.neon.tech/dbname?sslmode=require',
    ''
  );

  const isNest = config.backend === 'nestjs';

  if (isNest) {
    const serviceContent = `import { Injectable } from '@nestjs/common';
import { neon, neonConfig, NeonQueryFunction } from '@neondatabase/serverless';

@Injectable()
export class NeonDbService {
  private sql: NeonQueryFunction<false, false>;

  constructor() {
    neonConfig.fetchConnectionCache = true;
    this.sql = neon(process.env.NEON_DATABASE_URL!);
  }

  async query<T = any>(query: string, params?: any[]): Promise<T[]> {
    const result = await this.sql(query, params);
    return result as T[];
  }

  async queryOne<T = any>(query: string, params?: any[]): Promise<T | null> {
    const result = await this.sql(query, params);
    return (result[0] as T) || null;
  }

  async execute(query: string, params?: any[]): Promise<void> {
    await this.sql(query, params);
  }
}
`;

    const moduleContent = `import { Module, Global } from '@nestjs/common';
import { NeonDbService } from './neon-db.service';

@Global()
@Module({
  providers: [NeonDbService],
  exports: [NeonDbService],
})
export class NeonDbModule {}
`;

    await opts.writeFile(`${apiDir}/src/database/neon-db.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/database/neon-db.module.ts`, moduleContent);
  } else {
    const serviceContent = `import { neon, neonConfig, NeonQueryFunction } from '@neondatabase/serverless';

neonConfig.fetchConnectionCache = true;

let sql: NeonQueryFunction<false, false>;

export function getNeonClient() {
  if (!sql) {
    sql = neon(process.env.NEON_DATABASE_URL!);
  }
  return sql;
}

export async function query<T = any>(queryStr: string, params?: any[]): Promise<T[]> {
  const client = getNeonClient();
  const result = await client(queryStr, params);
  return result as T[];
}

export async function queryOne<T = any>(queryStr: string, params?: any[]): Promise<T | null> {
  const client = getNeonClient();
  const result = await client(queryStr, params);
  return (result[0] as T) || null;
}
`;

    await opts.writeFile(`${apiDir}/src/database/neon-db.ts`, serviceContent);
  }
};
