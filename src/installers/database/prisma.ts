import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const prismaInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies, devDependencies, scripts } = opts;
  const provider = config.database === 'postgresql' ? 'postgresql' : 'mysql';
  const dbName = config.projectName.replace(/-/g, '_');

  await ensureDir(path.join(apiDir, 'prisma'));
  await ensureDir(path.join(apiDir, 'src', 'database'));

  // Schema
  let schema = `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "${provider}"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String?
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
`;

  if (config.multiTenant) {
    schema += `  tenantId  String   @map("tenant_id")
  tenant    Tenant   @relation(fields: [tenantId], references: [id])
`;
  }

  schema += `
  @@map("users")
}
`;

  if (config.multiTenant) {
    schema += `
model Tenant {
  id        String   @id @default(cuid())
  name      String
  slug      String   @unique
  users     User[]
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("tenants")
}
`;
  }

  await writeFile(path.join(apiDir, 'prisma', 'schema.prisma'), schema);

  // Prisma service
  if (config.backend === 'nestjs') {
    await writeFile(path.join(apiDir, 'src', 'database', 'prisma.service.ts'), `import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
`);

    await writeFile(path.join(apiDir, 'src', 'database', 'prisma.module.ts'), `import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
`);
  } else {
    await writeFile(path.join(apiDir, 'src', 'database', 'prisma.ts'), `import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
`);
  }

  // Dependencies
  dependencies['@prisma/client'] = deps['@prisma/client'];
  devDependencies['prisma'] = deps.prisma;

  // Scripts
  scripts['db:push'] = 'prisma db push';
  scripts['db:migrate'] = 'prisma migrate dev';
  scripts['db:studio'] = 'prisma studio';
  scripts['db:seed'] = 'prisma db seed';
  scripts['db:generate'] = 'prisma generate';
};
