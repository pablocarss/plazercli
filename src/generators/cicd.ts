import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile, ensureDir } from '../helpers/filesystem.js';

export async function generateCICD(config: ProjectConfig, projectDir: string): Promise<void> {
  await ensureDir(path.join(projectDir, '.github', 'workflows'));

  // GitHub Actions CI workflow
  await writeFile(path.join(projectDir, '.github', 'workflows', 'ci.yml'), generateCIWorkflow(config));

  // Dockerfile for API
  await writeFile(path.join(projectDir, 'apps', 'api', 'Dockerfile'), generateApiDockerfile(config));

  // Dockerfile for Web (if not Next.js on Vercel)
  await writeFile(path.join(projectDir, 'apps', 'web', 'Dockerfile'), generateWebDockerfile(config));

  // .dockerignore
  await writeFile(path.join(projectDir, '.dockerignore'), `node_modules
dist
.git
.env
.env.local
*.log
.next
.nuxt
.output
coverage
.turbo
`);
}

function generateCIWorkflow(config: ProjectConfig): string {
  const installCmd = config.runtime === 'pnpm' ? 'pnpm install --frozen-lockfile' :
    config.runtime === 'bun' ? 'bun install --frozen-lockfile' : 'npm ci';
  const setupRuntime = config.runtime === 'pnpm' ? `
      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9` : config.runtime === 'bun' ? `
      - name: Setup Bun
        uses: oven-sh/setup-bun@v2` : '';

  return `name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint-and-build:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [20.x]

    steps:
      - name: Checkout
        uses: actions/checkout@v4
${setupRuntime}
      - name: Setup Node.js \${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node-version }}
          cache: '${config.runtime === 'bun' ? 'bun' : config.runtime}'

      - name: Install dependencies
        run: ${installCmd}

      - name: Lint API
        run: cd apps/api && ${config.runtime} run lint
        continue-on-error: true

      - name: Build API
        run: cd apps/api && ${config.runtime} run build

      - name: Build Web
        run: cd apps/web && ${config.runtime} run build
${config.usePrisma ? `
      - name: Validate Prisma Schema
        run: cd apps/api && npx prisma validate` : ''}

  docker-build:
    runs-on: ubuntu-latest
    needs: lint-and-build
    if: github.ref == 'refs/heads/main'

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build API image
        uses: docker/build-push-action@v6
        with:
          context: .
          file: apps/api/Dockerfile
          push: false
          tags: \${{ github.repository }}-api:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max

      - name: Build Web image
        uses: docker/build-push-action@v6
        with:
          context: .
          file: apps/web/Dockerfile
          push: false
          tags: \${{ github.repository }}-web:latest
          cache-from: type=gha
          cache-to: type=gha,mode=max
`;
}

function generateApiDockerfile(config: ProjectConfig): string {
  const installCmd = config.runtime === 'pnpm'
    ? 'RUN corepack enable && corepack prepare pnpm@latest --activate\nCOPY pnpm-lock.yaml* ./\nRUN pnpm install --frozen-lockfile --prod'
    : config.runtime === 'bun'
    ? 'COPY bun.lockb* ./\nRUN bun install --frozen-lockfile --production'
    : 'COPY package-lock.json* ./\nRUN npm ci --omit=dev';

  const buildInstall = config.runtime === 'pnpm'
    ? 'RUN pnpm install --frozen-lockfile'
    : config.runtime === 'bun'
    ? 'RUN bun install --frozen-lockfile'
    : 'RUN npm ci';

  return `# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

COPY apps/api/package.json ./
${buildInstall}

COPY apps/api/ ./
${config.usePrisma ? 'RUN npx prisma generate\n' : ''}RUN npm run build

# Production stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 api

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./
${config.usePrisma ? 'COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma\n' : ''}
${installCmd}

USER api
EXPOSE 3001

CMD ["node", "dist/index.js"]
`;
}

function generateWebDockerfile(config: ProjectConfig): string {
  if (config.frontend === 'nextjs') {
    return `# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

COPY apps/web/package.json ./
RUN npm ci

COPY apps/web/ ./
RUN npm run build

# Production stage
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

ENV PORT=3000
CMD ["node", "server.js"]
`;
  }

  return `# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

COPY apps/web/package.json ./
RUN npm ci

COPY apps/web/ ./
RUN npm run build

# Production stage
FROM nginx:alpine AS runner

COPY --from=builder /app/dist /usr/share/nginx/html

COPY <<EOF /etc/nginx/conf.d/default.conf
server {
    listen 3000;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files \\$uri \\$uri/ /index.html;
    }

    location /api {
        proxy_pass http://api:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \\$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \\$host;
        proxy_cache_bypass \\$http_upgrade;
    }
}
EOF

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
`;
}
