import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
});

export const metadata: Metadata = {
  title: 'PlazerCLI - Gerador de Projetos Fullstack SaaS',
  description: 'Crie projetos fullstack SaaS prontos para produção em minutos. Frontend, backend, banco, auth, billing, RBAC, AI agent e mais.',
  keywords: ['saas', 'boilerplate', 'cli', 'nextjs', 'nestjs', 'fullstack', 'typescript', 'plazercli'],
  authors: [{ name: 'pablocarss' }],
  openGraph: {
    title: 'PlazerCLI - Gerador de Projetos Fullstack SaaS',
    description: 'Crie projetos fullstack SaaS prontos para produção em minutos.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="font-sans bg-bg-primary text-gray-200 min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
