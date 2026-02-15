import { InstallerFn } from '../../types/installer.js';

export const supabaseInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, webDir, envEntries, dependencies } = opts;

  dependencies['@supabase/supabase-js'] = '^2.45.0';

  envEntries.push(
    '# Supabase',
    'SUPABASE_URL=https://your-project.supabase.co',
    'SUPABASE_ANON_KEY=your-anon-key',
    'SUPABASE_SERVICE_ROLE_KEY=your-service-role-key',
    ''
  );

  const isNest = config.backend === 'nestjs';

  if (isNest) {
    const serviceContent = `import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private client: SupabaseClient;

  constructor() {
    this.client = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
  }

  getClient(): SupabaseClient {
    return this.client;
  }

  async uploadFile(bucket: string, path: string, file: Buffer, contentType: string) {
    const { data, error } = await this.client.storage
      .from(bucket)
      .upload(path, file, { contentType });
    if (error) throw error;
    return data;
  }

  async getPublicUrl(bucket: string, path: string) {
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async from(table: string) {
    return this.client.from(table);
  }
}
`;

    const moduleContent = `import { Module, Global } from '@nestjs/common';
import { SupabaseService } from './supabase.service';

@Global()
@Module({
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class SupabaseModule {}
`;

    await opts.writeFile(`${apiDir}/src/integrations/supabase.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/integrations/supabase.module.ts`, moduleContent);
  } else {
    const serviceContent = `import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient;

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
  }
  return supabase;
}

export async function uploadFile(bucket: string, path: string, file: Buffer, contentType: string) {
  const client = getSupabaseClient();
  const { data, error } = await client.storage
    .from(bucket)
    .upload(path, file, { contentType });
  if (error) throw error;
  return data;
}

export async function getPublicUrl(bucket: string, path: string) {
  const client = getSupabaseClient();
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
`;

    await opts.writeFile(`${apiDir}/src/integrations/supabase.ts`, serviceContent);
  }

  // Frontend client
  if (config.frontend === 'nextjs' || config.frontend === 'react') {
    const clientContent = `import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
`;
    await opts.writeFile(`${webDir}/src/lib/supabase.ts`, clientContent);

    envEntries.push(
      '# Supabase (Frontend)',
      'NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key',
      ''
    );
  }
};
