import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const graphqlInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'graphql'));

  if (config.backend === 'nestjs') {
    // Resolver (code-first)
    await writeFile(path.join(apiDir, 'src', 'graphql', 'app.resolver.ts'), `import { Query, Resolver, Mutation, Args, ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class HealthResponse {
  @Field()
  status!: string;

  @Field()
  timestamp!: string;

  @Field()
  uptime!: number;
}

@ObjectType()
export class Message {
  @Field(() => ID)
  id!: string;

  @Field()
  content!: string;

  @Field()
  createdAt!: string;
}

@Resolver()
export class AppResolver {
  @Query(() => HealthResponse, { description: 'Health check da aplicacao' })
  health(): HealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  @Query(() => String, { description: 'Retorna uma saudacao' })
  hello(@Args('name', { defaultValue: 'World' }) name: string): string {
    return \`Hello, \${name}!\`;
  }

  @Mutation(() => Message, { description: 'Cria uma mensagem de exemplo' })
  createMessage(@Args('content') content: string): Message {
    return {
      id: Date.now().toString(),
      content,
      createdAt: new Date().toISOString(),
    };
  }
}
`);

    // GraphQL Module
    await writeFile(path.join(apiDir, 'src', 'graphql', 'graphql.module.ts'), `import { Module } from '@nestjs/common';
import { GraphQLModule as NestGraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { AppResolver } from './app.resolver';

@Module({
  imports: [
    NestGraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/graphql/schema.gql'),
      sortSchema: true,
      playground: process.env.NODE_ENV !== 'production',
      introspection: process.env.NODE_ENV !== 'production',
    }),
  ],
  providers: [AppResolver],
})
export class GraphQLModule {}
`);

    dependencies['@nestjs/graphql'] = deps['@nestjs/graphql'];
    dependencies['@nestjs/apollo'] = deps['@nestjs/apollo'];
    dependencies['@apollo/server'] = deps['@apollo/server'];
    dependencies['graphql'] = deps.graphql;

  } else {
    // Schema
    await writeFile(path.join(apiDir, 'src', 'graphql', 'schema.ts'), `export const typeDefs = \`#graphql
  type Query {
    health: HealthResponse!
    hello(name: String = "World"): String!
  }

  type Mutation {
    createMessage(content: String!): Message!
  }

  type HealthResponse {
    status: String!
    timestamp: String!
    uptime: Float!
  }

  type Message {
    id: ID!
    content: String!
    createdAt: String!
  }
\`;
`);

    // Resolvers
    await writeFile(path.join(apiDir, 'src', 'graphql', 'resolvers.ts'), `export const resolvers = {
  Query: {
    health: () => ({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    }),
    hello: (_: unknown, { name }: { name: string }) => {
      return \`Hello, \${name}!\`;
    },
  },
  Mutation: {
    createMessage: (_: unknown, { content }: { content: string }) => ({
      id: Date.now().toString(),
      content,
      createdAt: new Date().toISOString(),
    }),
  },
};
`);

    // Server setup
    if (config.backend === 'express') {
      await writeFile(path.join(apiDir, 'src', 'graphql', 'apollo.ts'), `import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';
import type { Express } from 'express';

/**
 * Configura o Apollo Server com Express.
 *
 * Uso:
 *   import { setupGraphQL } from './graphql/apollo.js';
 *
 *   const app = express();
 *   await setupGraphQL(app);
 */
export async function setupGraphQL(app: Express): Promise<void> {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: process.env.NODE_ENV !== 'production',
  });

  await server.start();

  app.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => ({
        headers: req.headers,
      }),
    }) as any,
  );

  console.log('GraphQL disponivel em /graphql');
}
`);
    } else {
      // Fastify
      await writeFile(path.join(apiDir, 'src', 'graphql', 'apollo.ts'), `import { ApolloServer } from '@apollo/server';
import { fastifyApolloDrainPlugin, fastifyApolloHandler } from '@as-integrations/fastify';
import { typeDefs } from './schema.js';
import { resolvers } from './resolvers.js';
import type { FastifyInstance } from 'fastify';

/**
 * Configura o Apollo Server com Fastify.
 *
 * Uso:
 *   import { setupGraphQL } from './graphql/apollo.js';
 *
 *   const app = Fastify();
 *   await setupGraphQL(app);
 */
export async function setupGraphQL(app: FastifyInstance): Promise<void> {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    introspection: process.env.NODE_ENV !== 'production',
    plugins: [fastifyApolloDrainPlugin(app)],
  });

  await server.start();

  app.route({
    url: '/graphql',
    method: ['POST', 'GET'],
    handler: fastifyApolloHandler(server),
  });

  console.log('GraphQL disponivel em /graphql');
}
`);
    }

    dependencies['@apollo/server'] = deps['@apollo/server'];
    dependencies['graphql'] = deps.graphql;
  }
};
