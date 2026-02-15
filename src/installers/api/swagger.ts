import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const swaggerInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies, devDependencies } = opts;

  const projectName = config.projectName;

  if (config.backend === 'nestjs') {
    // ── NestJS: src/common/swagger/swagger.config.ts ──
    await ensureDir(path.join(apiDir, 'src', 'common', 'swagger'));

    await writeFile(path.join(apiDir, 'src', 'common', 'swagger', 'swagger.config.ts'), `import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Configures Swagger / OpenAPI documentation for the NestJS application.
 * Accessible at /api/docs once the app is running.
 */
export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('${projectName}')
    .setDescription('API documentation for ${projectName}')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter your JWT token',
        in: 'header',
      },
      'access-token',
    )
    .addTag('health', 'Health check endpoints')
    .addTag('auth', 'Authentication endpoints')
    .addTag('users', 'User management endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
      syntaxHighlight: {
        activate: true,
        theme: 'monokai',
      },
    },
    customSiteTitle: '${projectName} - API Docs',
  });
}
`);

    dependencies['@nestjs/swagger'] = deps['@nestjs/swagger'];

  } else if (config.backend === 'express') {
    // ── Express: src/config/swagger.ts ──
    await ensureDir(path.join(apiDir, 'src', 'config'));

    await writeFile(path.join(apiDir, 'src', 'config', 'swagger.ts'), `import type { Express } from 'express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

/**
 * Swagger / OpenAPI configuration for Express.
 *
 * Route handlers are documented using JSDoc comments with the @openapi tag.
 * Example:
 *
 * \`\`\`ts
 * /**
 *  * @openapi
 *  * /api/health:
 *  *   get:
 *  *     tags:
 *  *       - health
 *  *     summary: Health check
 *  *     responses:
 *  *       200:
 *  *         description: Service is healthy
 *  *         content:
 *  *           application/json:
 *  *             schema:
 *  *               type: object
 *  *               properties:
 *  *                 status:
 *  *                   type: string
 *  *                   example: ok
 *  * /
 * \`\`\`
 */

const swaggerDefinition: swaggerJsdoc.Options['definition'] = {
  openapi: '3.0.3',
  info: {
    title: '${projectName}',
    description: 'API documentation for ${projectName}',
    version: '1.0.0',
    contact: {
      name: 'API Support',
    },
  },
  servers: [
    {
      url: process.env.API_URL || 'http://localhost:{port}',
      description: 'API Server',
      variables: {
        port: {
          default: process.env.PORT || '3000',
        },
      },
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT token',
      },
    },
  },
  tags: [
    { name: 'health', description: 'Health check endpoints' },
    { name: 'auth', description: 'Authentication endpoints' },
    { name: 'users', description: 'User management endpoints' },
  ],
};

const swaggerOptions: swaggerJsdoc.Options = {
  definition: swaggerDefinition,
  // Scan route files for @openapi JSDoc comments
  apis: [
    './src/routes/**/*.ts',
    './src/routes/**/*.js',
    './src/**/*.routes.ts',
    './src/**/*.routes.js',
  ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

/**
 * Sets up Swagger UI middleware on the Express app.
 * Documentation is served at /api/docs.
 */
export function setupSwagger(app: Express): void {
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true,
        showRequestDuration: true,
        syntaxHighlight: {
          activate: true,
          theme: 'monokai',
        },
      },
      customSiteTitle: '${projectName} - API Docs',
    }),
  );

  // Expose raw OpenAPI spec as JSON
  app.get('/api/docs/json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
}
`);

    dependencies['swagger-jsdoc'] = deps['swagger-jsdoc'];
    dependencies['swagger-ui-express'] = deps['swagger-ui-express'];
    devDependencies['@types/swagger-jsdoc'] = deps['@types/swagger-jsdoc'];
    devDependencies['@types/swagger-ui-express'] = deps['@types/swagger-ui-express'];

  } else {
    // ── Fastify: src/plugins/swagger.ts ──
    await ensureDir(path.join(apiDir, 'src', 'plugins'));

    await writeFile(path.join(apiDir, 'src', 'plugins', 'swagger.ts'), `import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';

/**
 * Fastify plugin that registers @fastify/swagger and @fastify/swagger-ui.
 * Documentation is served at /api/docs.
 */
async function swaggerPlugin(app: FastifyInstance): Promise<void> {
  await app.register(swagger, {
    openapi: {
      openapi: '3.0.3',
      info: {
        title: '${projectName}',
        description: 'API documentation for ${projectName}',
        version: '1.0.0',
      },
      servers: [
        {
          url: process.env.API_URL || 'http://localhost:{port}',
          description: 'API Server',
          variables: {
            port: {
              default: process.env.PORT || '3000',
            },
          },
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'Enter your JWT token',
          },
        },
      },
      tags: [
        { name: 'health', description: 'Health check endpoints' },
        { name: 'auth', description: 'Authentication endpoints' },
        { name: 'users', description: 'User management endpoints' },
      ],
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
    uiConfig: {
      persistAuthorization: true,
      docExpansion: 'none',
      filter: true,
      showRequestDuration: true,
      syntaxHighlight: {
        activate: true,
        theme: 'monokai',
      },
    },
    staticCSP: true,
    transformStaticCSP: (header: string) => header,
  });
}

export default fp(swaggerPlugin, {
  name: 'swagger',
  fastify: '5.x',
});
`);

    dependencies['@fastify/swagger'] = deps['@fastify/swagger'];
    dependencies['@fastify/swagger-ui'] = deps['@fastify/swagger-ui'];
  }
};
