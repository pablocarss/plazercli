import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const nextAuthInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'auth'));

  envEntries.push(
    { key: 'NEXTAUTH_SECRET', value: 'change-me-in-production', category: 'NextAuth' },
    { key: 'NEXTAUTH_URL', value: 'http://localhost:3000', category: 'NextAuth' },
  );

  // ── Configuração NextAuth para todos os backends ──

  const prismaImports = config.usePrisma
    ? `import { PrismaAdapter } from '@auth/prisma-adapter';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
`
    : '';

  const adapterConfig = config.usePrisma
    ? `  adapter: PrismaAdapter(prisma),`
    : '';

  await writeFile(path.join(apiDir, 'src', 'auth', 'auth.config.ts'), `${prismaImports}import NextAuth from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

/**
 * Configuração do NextAuth.
 *
 * Para adicionar novos providers (Google, GitHub, etc.), consulte:
 * https://authjs.dev/getting-started/providers
 *
 * Se estiver usando Prisma, o adapter já está configurado para
 * persistir sessões e contas no banco de dados.
 */
export const authOptions = {
${adapterConfig}
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email', placeholder: 'email@exemplo.com' },
        password: { label: 'Senha', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // TODO: Buscar usuario no banco e validar senha
        // Exemplo com Prisma:
        // const user = await prisma.user.findUnique({
        //   where: { email: credentials.email },
        // });
        // if (!user || !await bcrypt.compare(credentials.password, user.password)) {
        //   return null;
        // }
        // return { id: user.id, email: user.email, name: user.name };

        // Placeholder - remova e implemente a lógica real
        return {
          id: '1',
          email: credentials.email,
          name: 'Usuário Exemplo',
        };
      },
    }),
  ],
  session: {
    strategy: 'jwt' as const,
  },
  pages: {
    signIn: '/auth/signin',
    // signOut: '/auth/signout',
    // error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, user }: { token: any; user: any }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }: { session: any; token: any }) {
      if (session.user) {
        session.user.id = token.id;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export const { handlers, auth, signIn, signOut } = NextAuth(authOptions);
`);

  dependencies['next-auth'] = deps['next-auth'];

  if (config.usePrisma) {
    dependencies['@auth/prisma-adapter'] = deps['@auth/prisma-adapter'];
  }
};
