import path from 'path';
import type { ProjectConfig } from '../types/config.js';
import { writeFile } from '../helpers/filesystem.js';
import { readPackageJson, writePackageJson, sortDeps } from '../helpers/packages.js';
import { dependencyVersionMap as deps } from '../installers/dependencyVersionMap.js';

export async function setupTailwind(config: ProjectConfig, webDir: string): Promise<void> {
  // Add tailwind dependencies to web package.json
  const pkg = await readPackageJson(webDir);
  if (!pkg.devDependencies) pkg.devDependencies = {};
  pkg.devDependencies['tailwindcss'] = deps.tailwindcss;
  pkg.devDependencies['postcss'] = deps.postcss;
  pkg.devDependencies['autoprefixer'] = deps.autoprefixer;
  await writePackageJson(webDir, sortDeps(pkg));

  // Tailwind config
  const contentPaths = config.frontend === 'nextjs'
    ? `'./src/**/*.{js,ts,jsx,tsx,mdx}'`
    : config.frontend === 'vue'
    ? `'./src/**/*.{vue,js,ts,jsx,tsx}'`
    : config.frontend === 'angular'
    ? `'./src/**/*.{html,ts}'`
    : `'./src/**/*.{js,ts,jsx,tsx}'`;

  await writeFile(path.join(webDir, 'tailwind.config.js'), `/** @type {import('tailwindcss').Config} */
export default {
  content: [${contentPaths}],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
`);

  await writeFile(path.join(webDir, 'postcss.config.js'), `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`);

  // Rewrite the main CSS file with Tailwind directives
  const cssPath = getCssPath(config, webDir);
  await writeFile(cssPath, getTailwindCSS());

  // Generate SaaS layout pages based on frontend framework
  await generateSaaSPages(config, webDir);
}

function getCssPath(config: ProjectConfig, webDir: string): string {
  switch (config.frontend) {
    case 'nextjs':
      return path.join(webDir, 'src', 'app', 'globals.css');
    case 'react-vite':
      return path.join(webDir, 'src', 'index.css');
    case 'vue':
      return path.join(webDir, 'src', 'style.css');
    case 'angular':
      return path.join(webDir, 'src', 'styles.css');
  }
}

function getTailwindCSS(): string {
  return `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96.1%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --border: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --border: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 48%;
  }

  body {
    @apply bg-white text-gray-900 dark:bg-gray-950 dark:text-gray-100;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
}

@layer components {
  .btn-primary {
    @apply inline-flex items-center justify-center rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed;
  }

  .btn-secondary {
    @apply inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700;
  }

  .input {
    @apply block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500;
  }

  .card {
    @apply rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800;
  }
}
`;
}

async function generateSaaSPages(config: ProjectConfig, webDir: string): Promise<void> {
  switch (config.frontend) {
    case 'nextjs':
      await generateNextjsSaaSPages(config, webDir);
      break;
    case 'react-vite':
      await generateReactSaaSPages(config, webDir);
      break;
    case 'vue':
      await generateVueSaaSPages(config, webDir);
      break;
    case 'angular':
      await generateAngularSaaSPages(config, webDir);
      break;
  }
}

async function generateNextjsSaaSPages(config: ProjectConfig, webDir: string): Promise<void> {
  // Layout with sidebar
  await writeFile(path.join(webDir, 'src', 'app', 'layout.tsx'), `import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '${config.projectName}',
  description: '${config.projectDescription}',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
`);

  // Landing page
  await writeFile(path.join(webDir, 'src', 'app', 'page.tsx'), `import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      {/* Navbar */}
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold text-primary-600">${config.projectName}</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100">
              Entrar
            </Link>
            <Link href="/register" className="btn-primary">
              Comecar gratis
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <main className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900 sm:text-6xl dark:text-white">
          ${config.projectDescription}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          Plataforma completa para gerenciar seu negocio. Rapido, seguro e escalavel.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link href="/register" className="btn-primary text-base px-8 py-3">
            Comecar agora
          </Link>
          <Link href="/login" className="btn-secondary text-base px-8 py-3">
            Ja tenho conta
          </Link>
        </div>

        {/* Features */}
        <div className="mt-24 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { title: 'Rapido', desc: 'Performance otimizada para a melhor experiencia do usuario' },
            { title: 'Seguro', desc: 'Autenticacao robusta e protecao de dados integrada' },
            { title: 'Escalavel', desc: 'Arquitetura pronta para crescer com seu negocio' },
          ].map((feature) => (
            <div key={feature.title} className="card text-left">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{feature.title}</h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 py-8 text-center text-sm text-gray-500 dark:border-gray-800">
        &copy; {new Date().getFullYear()} ${config.projectName}. Todos os direitos reservados.
      </footer>
    </div>
  );
}
`);

  // Login page
  await writeFile(path.join(webDir, 'src', 'app', 'login', 'page.tsx'), `'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.access_token) {
      localStorage.setItem('token', data.access_token);
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary-600">${config.projectName}</Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Entrar na sua conta</h1>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="seu@email.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-primary w-full">Entrar</button>
          <p className="text-center text-sm text-gray-500">
            Nao tem conta?{' '}
            <Link href="/register" className="text-primary-600 hover:text-primary-700 font-medium">Criar conta</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
`);

  // Register page
  await writeFile(path.join(webDir, 'src', 'app', 'register', 'page.tsx'), `'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3001/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.access_token) {
      localStorage.setItem('token', data.access_token);
      window.location.href = '/dashboard';
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="text-2xl font-bold text-primary-600">${config.projectName}</Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Criar sua conta</h1>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Seu nome" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="seu@email.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" placeholder="••••••••" minLength={6} required />
          </div>
          <button type="submit" className="btn-primary w-full">Criar conta</button>
          <p className="text-center text-sm text-gray-500">
            Ja tem conta?{' '}
            <Link href="/login" className="text-primary-600 hover:text-primary-700 font-medium">Entrar</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
`);

  // Dashboard page
  await writeFile(path.join(webDir, 'src', 'app', 'dashboard', 'page.tsx'), `'use client';

import Link from 'next/link';

const stats = [
  { name: 'Usuarios', value: '0', change: '+0%' },
  { name: 'Receita', value: 'R$ 0', change: '+0%' },
  { name: 'Pedidos', value: '0', change: '+0%' },
  { name: 'Conversao', value: '0%', change: '+0%' },
];

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-gray-200 bg-white p-6 lg:block dark:border-gray-800 dark:bg-gray-900">
        <Link href="/" className="text-xl font-bold text-primary-600">${config.projectName}</Link>
        <nav className="mt-8 space-y-1">
          {[
            { name: 'Dashboard', href: '/dashboard', active: true },
            { name: 'Usuarios', href: '/dashboard/users', active: false },
            { name: 'Configuracoes', href: '/dashboard/settings', active: false },
          ].map((item) => (
            <Link key={item.name} href={item.href}
              className={\`block rounded-lg px-3 py-2 text-sm font-medium transition-colors \${
                item.active
                  ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400'
                  : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
              }\`}>
              {item.name}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="mt-1 text-gray-500">Visao geral do seu projeto.</p>
        </div>

        {/* Stats */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.name} className="card">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.name}</p>
              <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-green-600">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Proximos passos</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">Conectar banco de dados</p>
                <p className="text-sm text-gray-500">Configure o .env com suas credenciais</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">API rodando</p>
                <p className="text-sm text-gray-500">
                  <a href="http://localhost:3001/api/health" className="text-primary-600 hover:underline" target="_blank" rel="noreferrer">
                    http://localhost:3001/api/health
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
`);

  // Settings page
  await writeFile(path.join(webDir, 'src', 'app', 'dashboard', 'settings', 'page.tsx'), `'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function SettingsPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <aside className="hidden w-64 border-r border-gray-200 bg-white p-6 lg:block dark:border-gray-800 dark:bg-gray-900">
        <Link href="/" className="text-xl font-bold text-primary-600">${config.projectName}</Link>
        <nav className="mt-8 space-y-1">
          <Link href="/dashboard" className="block rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800">Dashboard</Link>
          <Link href="/dashboard/settings" className="block rounded-lg px-3 py-2 text-sm font-medium bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">Configuracoes</Link>
        </nav>
      </aside>

      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configuracoes</h1>
        <p className="mt-1 text-gray-500 mb-8">Gerencie suas informacoes pessoais.</p>

        <div className="card max-w-2xl space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Seu nome" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="seu@email.com" />
          </div>
          <div className="flex justify-end">
            <button className="btn-primary">Salvar alteracoes</button>
          </div>
        </div>
      </main>
    </div>
  );
}
`);
}

async function generateReactSaaSPages(config: ProjectConfig, webDir: string): Promise<void> {
  await writeFile(path.join(webDir, 'src', 'App.tsx'), `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Home.tsx'), `import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      <nav className="border-b border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold text-primary-600">${config.projectName}</span>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400">Entrar</Link>
            <Link to="/register" className="btn-primary">Comecar gratis</Link>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-6 py-24 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900 dark:text-white">${config.projectDescription}</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">Plataforma completa para gerenciar seu negocio.</p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary text-base px-8 py-3">Comecar agora</Link>
          <Link to="/login" className="btn-secondary text-base px-8 py-3">Ja tenho conta</Link>
        </div>
      </main>
    </div>
  );
}
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Login.tsx'), `import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (data.access_token) { localStorage.setItem('token', data.access_token); window.location.href = '/dashboard'; }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-primary-600">${config.projectName}</Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Entrar</h1>
        </div>
        <form onSubmit={handleSubmit} className="card space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" required /></div>
          <button type="submit" className="btn-primary w-full">Entrar</button>
          <p className="text-center text-sm text-gray-500">Nao tem conta? <Link to="/register" className="text-primary-600 font-medium">Criar conta</Link></p>
        </form>
      </div>
    </div>
  );
}
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Register.tsx'), `import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('http://localhost:3001/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (data.access_token) { localStorage.setItem('token', data.access_token); window.location.href = '/dashboard'; }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="text-2xl font-bold text-primary-600">${config.projectName}</Link>
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Criar conta</h1>
        </div>
        <form onSubmit={handleSubmit} className="card space-y-4">
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label><input type="text" value={name} onChange={e => setName(e.target.value)} className="input" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="input" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label><input type="password" value={password} onChange={e => setPassword(e.target.value)} className="input" minLength={6} required /></div>
          <button type="submit" className="btn-primary w-full">Criar conta</button>
          <p className="text-center text-sm text-gray-500">Ja tem conta? <Link to="/login" className="text-primary-600 font-medium">Entrar</Link></p>
        </form>
      </div>
    </div>
  );
}
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Dashboard.tsx'), `import { Link } from 'react-router-dom';

export default function Dashboard() {
  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-950">
      <aside className="hidden w-64 border-r border-gray-200 bg-white p-6 lg:block dark:border-gray-800 dark:bg-gray-900">
        <Link to="/" className="text-xl font-bold text-primary-600">${config.projectName}</Link>
        <nav className="mt-8 space-y-1">
          <Link to="/dashboard" className="block rounded-lg px-3 py-2 text-sm font-medium bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">Dashboard</Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="mt-1 text-gray-500">Visao geral do seu projeto.</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[{ n: 'Usuarios', v: '0' }, { n: 'Receita', v: 'R$ 0' }, { n: 'Pedidos', v: '0' }, { n: 'Conversao', v: '0%' }].map(s => (
            <div key={s.n} className="card"><p className="text-sm text-gray-500">{s.n}</p><p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{s.v}</p></div>
          ))}
        </div>
      </main>
    </div>
  );
}
`);

  // Add react-router-dom dependency
  const pkg = await readPackageJson(webDir);
  if (!pkg.dependencies) pkg.dependencies = {};
  pkg.dependencies['react-router-dom'] = '^7.0.0';
  await writePackageJson(webDir, sortDeps(pkg));
}

async function generateVueSaaSPages(config: ProjectConfig, webDir: string): Promise<void> {
  await writeFile(path.join(webDir, 'src', 'App.vue'), `<template>
  <router-view />
</template>
`);

  await writeFile(path.join(webDir, 'src', 'main.ts'), `import { createApp } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';
import App from './App.vue';
import './style.css';

import Home from './pages/Home.vue';
import Login from './pages/Login.vue';
import Register from './pages/Register.vue';
import Dashboard from './pages/Dashboard.vue';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/login', component: Login },
    { path: '/register', component: Register },
    { path: '/dashboard', component: Dashboard },
  ],
});

createApp(App).use(router).mount('#app');
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Home.vue'), `<template>
  <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
    <nav class="border-b border-gray-200 bg-white/80 backdrop-blur-sm dark:border-gray-800 dark:bg-gray-950/80">
      <div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <span class="text-xl font-bold text-primary-600">${config.projectName}</span>
        <div class="flex items-center gap-4">
          <router-link to="/login" class="text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-400">Entrar</router-link>
          <router-link to="/register" class="btn-primary">Comecar gratis</router-link>
        </div>
      </div>
    </nav>
    <main class="mx-auto max-w-7xl px-6 py-24 text-center">
      <h1 class="text-5xl font-bold tracking-tight text-gray-900 dark:text-white">${config.projectDescription}</h1>
      <p class="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">Plataforma completa para gerenciar seu negocio.</p>
      <div class="mt-10 flex items-center justify-center gap-4">
        <router-link to="/register" class="btn-primary text-base px-8 py-3">Comecar agora</router-link>
        <router-link to="/login" class="btn-secondary text-base px-8 py-3">Ja tenho conta</router-link>
      </div>
    </main>
  </div>
</template>
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Login.vue'), `<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <router-link to="/" class="text-2xl font-bold text-primary-600">${config.projectName}</router-link>
        <h1 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Entrar</h1>
      </div>
      <form @submit.prevent="handleSubmit" class="card space-y-4">
        <div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><input v-model="email" type="email" class="input" required /></div>
        <div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label><input v-model="password" type="password" class="input" required /></div>
        <button type="submit" class="btn-primary w-full">Entrar</button>
        <p class="text-center text-sm text-gray-500">Nao tem conta? <router-link to="/register" class="text-primary-600 font-medium">Criar conta</router-link></p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const email = ref('');
const password = ref('');
const handleSubmit = async () => {
  const res = await fetch('http://localhost:3001/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value, password: password.value }) });
  const data = await res.json();
  if (data.access_token) { localStorage.setItem('token', data.access_token); window.location.href = '/dashboard'; }
};
</script>
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Register.vue'), `<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <router-link to="/" class="text-2xl font-bold text-primary-600">${config.projectName}</router-link>
        <h1 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Criar conta</h1>
      </div>
      <form @submit.prevent="handleSubmit" class="card space-y-4">
        <div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome</label><input v-model="name" type="text" class="input" required /></div>
        <div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label><input v-model="email" type="email" class="input" required /></div>
        <div><label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Senha</label><input v-model="password" type="password" class="input" minlength="6" required /></div>
        <button type="submit" class="btn-primary w-full">Criar conta</button>
        <p class="text-center text-sm text-gray-500">Ja tem conta? <router-link to="/login" class="text-primary-600 font-medium">Entrar</router-link></p>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
const name = ref('');
const email = ref('');
const password = ref('');
const handleSubmit = async () => {
  const res = await fetch('http://localhost:3001/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: name.value, email: email.value, password: password.value }) });
  const data = await res.json();
  if (data.access_token) { localStorage.setItem('token', data.access_token); window.location.href = '/dashboard'; }
};
</script>
`);

  await writeFile(path.join(webDir, 'src', 'pages', 'Dashboard.vue'), `<template>
  <div class="flex min-h-screen bg-gray-50 dark:bg-gray-950">
    <aside class="hidden w-64 border-r border-gray-200 bg-white p-6 lg:block dark:border-gray-800 dark:bg-gray-900">
      <router-link to="/" class="text-xl font-bold text-primary-600">${config.projectName}</router-link>
      <nav class="mt-8 space-y-1">
        <router-link to="/dashboard" class="block rounded-lg px-3 py-2 text-sm font-medium bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">Dashboard</router-link>
      </nav>
    </aside>
    <main class="flex-1 p-8">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
      <p class="mt-1 text-gray-500">Visao geral do seu projeto.</p>
      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="s in stats" :key="s.name" class="card"><p class="text-sm text-gray-500">{{ s.name }}</p><p class="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{{ s.value }}</p></div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
const stats = [
  { name: 'Usuarios', value: '0' },
  { name: 'Receita', value: 'R$ 0' },
  { name: 'Pedidos', value: '0' },
  { name: 'Conversao', value: '0%' },
];
</script>
`);
}

async function generateAngularSaaSPages(config: ProjectConfig, webDir: string): Promise<void> {
  await writeFile(path.join(webDir, 'src', 'app', 'app.component.ts'), `import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet></router-outlet>',
})
export class AppComponent {}
`);

  await writeFile(path.join(webDir, 'src', 'app', 'app.routes.ts'), `import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { LoginComponent } from './pages/login.component';
import { DashboardComponent } from './pages/dashboard.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'dashboard', component: DashboardComponent },
];
`);

  await writeFile(path.join(webDir, 'src', 'app', 'pages', 'home.component.ts'), `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  template: \`
    <div class="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <nav class="border-b bg-white/80 backdrop-blur-sm"><div class="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <span class="text-xl font-bold text-primary-600">${config.projectName}</span>
        <div class="flex items-center gap-4">
          <a routerLink="/login" class="text-sm font-medium text-gray-600 hover:text-gray-900">Entrar</a>
          <a routerLink="/login" class="btn-primary">Comecar gratis</a>
        </div>
      </div></nav>
      <main class="mx-auto max-w-7xl px-6 py-24 text-center">
        <h1 class="text-5xl font-bold text-gray-900">${config.projectDescription}</h1>
        <p class="mt-6 text-lg text-gray-600">Plataforma completa para gerenciar seu negocio.</p>
      </main>
    </div>
  \`,
})
export class HomeComponent {}
`);

  await writeFile(path.join(webDir, 'src', 'app', 'pages', 'login.component.ts'), `import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: \`
    <div class="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div class="w-full max-w-md">
        <div class="text-center mb-8"><a routerLink="/" class="text-2xl font-bold text-primary-600">${config.projectName}</a><h1 class="mt-4 text-2xl font-bold text-gray-900">Entrar</h1></div>
        <form (ngSubmit)="onSubmit()" class="card space-y-4">
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Email</label><input [(ngModel)]="email" name="email" type="email" class="input" required /></div>
          <div><label class="block text-sm font-medium text-gray-700 mb-1">Senha</label><input [(ngModel)]="password" name="password" type="password" class="input" required /></div>
          <button type="submit" class="btn-primary w-full">Entrar</button>
        </form>
      </div>
    </div>
  \`,
})
export class LoginComponent {
  email = '';
  password = '';
  async onSubmit() {
    const res = await fetch('http://localhost:3001/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: this.email, password: this.password }) });
    const data = await res.json();
    if (data.access_token) { localStorage.setItem('token', data.access_token); window.location.href = '/dashboard'; }
  }
}
`);

  await writeFile(path.join(webDir, 'src', 'app', 'pages', 'dashboard.component.ts'), `import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgFor } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, NgFor],
  template: \`
    <div class="flex min-h-screen bg-gray-50">
      <aside class="hidden w-64 border-r bg-white p-6 lg:block">
        <a routerLink="/" class="text-xl font-bold text-primary-600">${config.projectName}</a>
        <nav class="mt-8"><a routerLink="/dashboard" class="block rounded-lg px-3 py-2 text-sm font-medium bg-primary-50 text-primary-700">Dashboard</a></nav>
      </aside>
      <main class="flex-1 p-8">
        <h1 class="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div *ngFor="let s of stats" class="card"><p class="text-sm text-gray-500">{{s.name}}</p><p class="mt-1 text-3xl font-bold text-gray-900">{{s.value}}</p></div>
        </div>
      </main>
    </div>
  \`,
})
export class DashboardComponent {
  stats = [{ name: 'Usuarios', value: '0' }, { name: 'Receita', value: 'R$ 0' }, { name: 'Pedidos', value: '0' }, { name: 'Conversao', value: '0%' }];
}
`);

  // Angular needs main.ts with routing
  await writeFile(path.join(webDir, 'src', 'main.ts'), `import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [provideRouter(routes)],
}).catch((err) => console.error(err));
`);
}
