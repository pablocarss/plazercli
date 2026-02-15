import { InstallerFn } from '../../types/installer.js';

export const upstashRedisInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  dependencies['@upstash/redis'] = '^1.34.3';

  envEntries.push(
    '# Upstash Redis',
    'UPSTASH_REDIS_REST_URL=https://your-endpoint.upstash.io',
    'UPSTASH_REDIS_REST_TOKEN=your-token',
    ''
  );

  const isNest = config.backend === 'nestjs';

  if (isNest) {
    const serviceContent = `import { Injectable } from '@nestjs/common';
import { Redis } from '@upstash/redis';

@Injectable()
export class UpstashRedisService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }

  getClient(): Redis {
    return this.redis;
  }

  async get<T = any>(key: string): Promise<T | null> {
    return this.redis.get<T>(key);
  }

  async set(key: string, value: any, ttlSeconds?: number) {
    if (ttlSeconds) {
      return this.redis.set(key, value, { ex: ttlSeconds });
    }
    return this.redis.set(key, value);
  }

  async del(key: string) {
    return this.redis.del(key);
  }

  async incr(key: string) {
    return this.redis.incr(key);
  }

  async hset(key: string, field: string, value: any) {
    return this.redis.hset(key, { [field]: value });
  }

  async hget<T = any>(key: string, field: string): Promise<T | null> {
    return this.redis.hget<T>(key, field);
  }

  async hgetall<T = Record<string, any>>(key: string): Promise<T | null> {
    return this.redis.hgetall<T>(key);
  }
}
`;

    const moduleContent = `import { Module, Global } from '@nestjs/common';
import { UpstashRedisService } from './upstash-redis.service';

@Global()
@Module({
  providers: [UpstashRedisService],
  exports: [UpstashRedisService],
})
export class UpstashRedisModule {}
`;

    await opts.writeFile(`${apiDir}/src/infra/upstash-redis.service.ts`, serviceContent);
    await opts.writeFile(`${apiDir}/src/infra/upstash-redis.module.ts`, moduleContent);
  } else {
    const serviceContent = `import { Redis } from '@upstash/redis';

let redis: Redis;

export function getUpstashRedis(): Redis {
  if (!redis) {
    redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  }
  return redis;
}

export async function get<T = any>(key: string): Promise<T | null> {
  return getUpstashRedis().get<T>(key);
}

export async function set(key: string, value: any, ttlSeconds?: number) {
  const client = getUpstashRedis();
  if (ttlSeconds) {
    return client.set(key, value, { ex: ttlSeconds });
  }
  return client.set(key, value);
}

export async function del(key: string) {
  return getUpstashRedis().del(key);
}

export async function incr(key: string) {
  return getUpstashRedis().incr(key);
}
`;

    await opts.writeFile(`${apiDir}/src/infra/upstash-redis.ts`, serviceContent);
  }
};
