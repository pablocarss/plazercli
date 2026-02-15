import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile } from '../helpers/filesystem.js';
import { getRunCommand } from '../helpers/runtime.js';

export async function generateReadme(config: ProjectConfig, projectDir: string): Promise<void> {
  const runCmd = getRunCommand(config.runtime);
  const hasDocker = config.database !== 'none' || config.redis || config.queue === 'rabbitmq' || config.minio;

  const authMethods = [
    config.auth.jwt && 'JWT',
    config.auth.magicLink && 'Magic Link',
    config.auth.googleOAuth && 'Google OAuth',
  ].filter(Boolean);

  const integrations = [
    config.integrations.viacep && 'ViaCEP',
    config.integrations.whatsapp && 'WhatsApp',
    config.integrations.stripe && 'Stripe',
    config.integrations.mercadoPago && 'Mercado Pago',
    config.integrations.abacatePay && 'AbacatePay',
  ].filter(Boolean);

  const infra = [
    config.redis && 'Redis',
    config.smtp && 'SMTP',
    config.minio && 'MinIO',
    config.pm2 && 'PM2',
  ].filter(Boolean);

  let content = `# ${config.projectName}

${config.projectDescription}

> Projeto gerado com [PlazerCLI](https://github.com/pablocarss/plazercli) + Liz AI Agent

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | ${config.frontend} |
| Backend | ${config.backend} |
${config.database !== 'none' ? `| Banco de dados | ${config.database} ${config.usePrisma ? '(Prisma)' : '(Mongoose)'} |` : ''}
${authMethods.length > 0 ? `| Autenticacao | ${authMethods.join(', ')} |` : ''}
${config.queue !== 'none' ? `| Filas | ${config.queue} |` : ''}
${infra.length > 0 ? `| Infraestrutura | ${infra.join(', ')} |` : ''}
${integrations.length > 0 ? `| Integracoes | ${integrations.join(', ')} |` : ''}
| Runtime | ${config.runtime} |

## Estrutura

\`\`\`
${config.projectName}/
├── apps/
│   ├── api/                    # Backend ${config.backend}
│   │   ├── src/
${config.usePrisma ? '│   │   │   ├── database/        # Prisma service\n' : ''}${config.useMongoose ? '│   │   │   ├── database/        # Mongoose models\n' : ''}${config.hasAnyAuth ? '│   │   │   ├── auth/            # Autenticacao\n' : ''}${config.redis || config.smtp || config.minio ? '│   │   │   ├── infra/           # Redis, Email, Storage\n' : ''}${config.hasAnyQueue ? '│   │   │   ├── queue/           # Workers e jobs\n' : ''}${config.hasAnyIntegration ? '│   │   │   ├── integrations/    # APIs externas\n' : ''}${config.multiTenant ? '│   │   │   ├── tenant/          # Multi-tenant\n' : ''}│   │   │   ├── routes/
│   │   │   └── config/
${config.usePrisma ? '│   │   └── prisma/schema.prisma\n' : ''}│   │   └── .env
│   └── web/                    # Frontend ${config.frontend}
│       └── src/
├── docker-compose.yml
├── CLAUDE.md                   # Liz config (Claude Code)
├── AGENTS.md                   # Liz config (geral)
└── README.md
\`\`\`

## Quick Start

\`\`\`bash
# Pre-requisitos: Node.js >= 20, ${config.runtime}${hasDocker ? ', Docker' : ''}
`;

  let step = 1;

  if (hasDocker) {
    content += `
# ${step}. Subir infraestrutura
docker compose up -d
`;
    step++;
  }

  if (config.usePrisma) {
    content += `
# ${step}. Criar tabelas no banco
cd apps/api && npx prisma db push && cd ../..
`;
    step++;
  }

  content += `
# ${step}. Iniciar em modo desenvolvimento
${runCmd} dev
\`\`\`

Pronto! Frontend em **http://localhost:3000** e API em **http://localhost:3001**
`;

  // Auth endpoints documentation
  if (config.hasAnyAuth) {
    content += `
## Autenticacao

### Endpoints
`;
    if (config.auth.jwt) {
      content += `
**JWT:**
- \`POST /api/auth/register\` - Criar conta
  \`\`\`json
  { "email": "user@email.com", "password": "123456", "name": "Nome" }
  \`\`\`
- \`POST /api/auth/login\` - Login (retorna access_token)
  \`\`\`json
  { "email": "user@email.com", "password": "123456" }
  \`\`\`
- Header: \`Authorization: Bearer <token>\`
`;
    }
    if (config.auth.magicLink) {
      content += `
**Magic Link:**
- \`POST /api/auth/magic-link/send\` - Enviar link por email
  \`\`\`json
  { "email": "user@email.com" }
  \`\`\`
- \`GET /api/auth/magic-link/verify?token=xxx\` - Verificar token
`;
    }
    if (config.auth.googleOAuth) {
      content += `
**Google OAuth:**
- \`GET /api/auth/google\` - Redireciona para login Google
- \`GET /api/auth/google/callback\` - Callback (configurar no Google Console)
`;
    }
  }

  // Integrations documentation
  if (config.hasAnyIntegration) {
    content += `
## Integracoes
`;
    if (config.integrations.viacep) {
      content += `
### ViaCEP
Servico em \`apps/api/src/integrations/viacep/\`
\`\`\`typescript
import { fetchAddress } from './integrations/viacep/viacep.service';
const endereco = await fetchAddress('01001000');
\`\`\`
`;
    }
    if (config.integrations.stripe) {
      content += `
### Stripe
Configurar \`STRIPE_SECRET_KEY\` e \`STRIPE_WEBHOOK_SECRET\` no .env
\`\`\`typescript
import { createCheckoutSession } from './integrations/stripe/stripe.service';
\`\`\`
`;
    }
    if (config.integrations.mercadoPago) {
      content += `
### Mercado Pago
Configurar \`MERCADOPAGO_ACCESS_TOKEN\` no .env
\`\`\`typescript
import { createPreference } from './integrations/mercado-pago/mercado-pago.service';
\`\`\`
`;
    }
    if (config.integrations.whatsapp) {
      content += `
### WhatsApp
Configurar \`WHATSAPP_API_TOKEN\` e \`WHATSAPP_PHONE_ID\` no .env
\`\`\`typescript
import { sendMessage } from './integrations/whatsapp/whatsapp.service';
await sendMessage('5511999999999', 'Olá!');
\`\`\`
`;
    }
  }

  // Environment variables
  content += `
## Variaveis de Ambiente

Edite \`apps/api/.env\` com suas credenciais:

| Variavel | Descricao |
|----------|----------|
| \`PORT\` | Porta da API (default: 3001) |
`;

  if (config.database === 'postgresql' || config.database === 'mysql') {
    content += `| \`DATABASE_URL\` | URL de conexao do banco |
`;
  }
  if (config.database === 'mongodb') {
    content += `| \`MONGODB_URI\` | URL de conexao do MongoDB |
`;
  }
  if (config.auth.jwt) {
    content += `| \`JWT_SECRET\` | **Alterar em producao!** Secret para tokens |
`;
  }
  if (config.auth.googleOAuth) {
    content += `| \`GOOGLE_CLIENT_ID\` | ID do app no Google Console |
| \`GOOGLE_CLIENT_SECRET\` | Secret do app no Google Console |
`;
  }
  if (config.redis) {
    content += `| \`REDIS_HOST\` | Host do Redis (default: localhost) |
`;
  }
  if (config.smtp) {
    content += `| \`SMTP_HOST\`, \`SMTP_USER\`, \`SMTP_PASS\` | Credenciais SMTP |
`;
  }
  if (config.minio) {
    content += `| \`MINIO_ACCESS_KEY\`, \`MINIO_SECRET_KEY\` | Credenciais MinIO |
`;
  }
  if (config.integrations.stripe) {
    content += `| \`STRIPE_SECRET_KEY\` | Chave secreta do Stripe |
`;
  }
  if (config.integrations.mercadoPago) {
    content += `| \`MERCADOPAGO_ACCESS_TOKEN\` | Token do Mercado Pago |
`;
  }

  content += `
## Scripts

| Comando | Descricao |
|---------|----------|
| \`${runCmd} dev\` | Inicia todos os apps |
| \`${runCmd} build\` | Build de producao |
| \`${runCmd} dev:api\` | Inicia apenas a API |
| \`${runCmd} dev:web\` | Inicia apenas o frontend |
${config.usePrisma ? `| \`cd apps/api && npx prisma studio\` | Admin visual do banco |\n| \`cd apps/api && npx prisma db push\` | Sync schema com banco |` : ''}
${config.pm2 ? `| \`pm2 start ecosystem.config.cjs\` | Deploy com zero-downtime |` : ''}
${hasDocker ? `| \`docker compose up -d\` | Subir infraestrutura |` : ''}

## Liz - AI Agent

Este projeto vem com a **Liz**, uma assistente de IA configurada para conhecer a arquitetura do projeto.

- **Claude Code:** Liz carrega automaticamente via \`CLAUDE.md\`
- **Cursor:** Regras em \`.cursor/rules/liz.mdc\`
- **Outros:** Consulte \`AGENTS.md\` para contexto completo

---

Gerado com [PlazerCLI](https://github.com/pablocarss/plazercli)
`;

  await writeFile(path.join(projectDir, 'README.md'), content);
}
