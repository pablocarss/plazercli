import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { readPackageJson, writePackageJson, sortDeps } from '../../helpers/packages.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

// ── Shared translation files ───────────────────────────────────────────────

const ptBR = JSON.stringify({
  common: {
    welcome: 'Bem-vindo',
    login: 'Entrar',
    register: 'Criar conta',
    dashboard: 'Painel',
    settings: 'Configurações',
    logout: 'Sair',
    save: 'Salvar',
    cancel: 'Cancelar',
    delete: 'Excluir',
    edit: 'Editar',
    loading: 'Carregando...',
    error: 'Ocorreu um erro',
    success: 'Operação realizada com sucesso',
  },
  auth: {
    loginTitle: 'Faça login na sua conta',
    registerTitle: 'Crie sua conta',
    forgotPassword: 'Esqueceu a senha?',
    emailPlaceholder: 'seu@email.com',
    passwordPlaceholder: 'Sua senha',
  },
}, null, 2) + '\n';

const en = JSON.stringify({
  common: {
    welcome: 'Welcome',
    login: 'Sign in',
    register: 'Sign up',
    dashboard: 'Dashboard',
    settings: 'Settings',
    logout: 'Sign out',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    loading: 'Loading...',
    error: 'An error occurred',
    success: 'Operation completed successfully',
  },
  auth: {
    loginTitle: 'Sign in to your account',
    registerTitle: 'Create your account',
    forgotPassword: 'Forgot password?',
    emailPlaceholder: 'you@email.com',
    passwordPlaceholder: 'Your password',
  },
}, null, 2) + '\n';

// ── Installer ───────────────────────────────────────────────────────────────

export const i18nInstaller: InstallerFn = async (opts) => {
  const { config, webDir } = opts;

  switch (config.frontend) {
    case 'nextjs':
      await installNextIntl(webDir);
      break;
    case 'vue':
      await installVueI18n(webDir);
      break;
    case 'react-vite':
      await installReactI18next(webDir);
      break;
    case 'angular':
      await installAngularI18n(webDir);
      break;
  }
};

// ── Next.js (next-intl) ────────────────────────────────────────────────────

async function installNextIntl(webDir: string): Promise<void> {
  const pkg = await readPackageJson(webDir);
  if (!pkg.dependencies) pkg.dependencies = {};
  pkg.dependencies['next-intl'] = deps['next-intl'];
  await writePackageJson(webDir, sortDeps(pkg));

  await ensureDir(path.join(webDir, 'src', 'i18n'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'request.ts'), `import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    messages: (await import(\`../messages/\${locale}.json\`)).default,
  };
});
`);

  await writeFile(path.join(webDir, 'src', 'i18n', 'routing.ts'), `import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['pt-BR', 'en'],
  defaultLocale: 'pt-BR',
});

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
`);

  await ensureDir(path.join(webDir, 'src', 'messages'));
  await writeFile(path.join(webDir, 'src', 'messages', 'pt-BR.json'), ptBR);
  await writeFile(path.join(webDir, 'src', 'messages', 'en.json'), en);

  await writeFile(path.join(webDir, 'src', 'middleware.ts'), `import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  matcher: ['/', '/(pt-BR|en)/:path*'],
};
`);
}

// ── Vue (vue-i18n) ─────────────────────────────────────────────────────────

async function installVueI18n(webDir: string): Promise<void> {
  const pkg = await readPackageJson(webDir);
  if (!pkg.dependencies) pkg.dependencies = {};
  pkg.dependencies['vue-i18n'] = deps['vue-i18n'];
  await writePackageJson(webDir, sortDeps(pkg));

  await ensureDir(path.join(webDir, 'src', 'i18n'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'index.ts'), `import { createI18n } from 'vue-i18n';
import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

export const i18n = createI18n({
  legacy: false,
  locale: 'pt-BR',
  fallbackLocale: 'en',
  messages: {
    'pt-BR': ptBR,
    en,
  },
});

export default i18n;
`);

  await ensureDir(path.join(webDir, 'src', 'i18n', 'locales'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'pt-BR.json'), ptBR);
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'en.json'), en);
}

// ── React-Vite (i18next + react-i18next) ───────────────────────────────────

async function installReactI18next(webDir: string): Promise<void> {
  const pkg = await readPackageJson(webDir);
  if (!pkg.dependencies) pkg.dependencies = {};
  pkg.dependencies['i18next'] = deps['i18next'];
  pkg.dependencies['react-i18next'] = deps['react-i18next'];
  await writePackageJson(webDir, sortDeps(pkg));

  await ensureDir(path.join(webDir, 'src', 'i18n'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'index.ts'), `import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

i18n.use(initReactI18next).init({
  resources: {
    'pt-BR': { translation: ptBR },
    en: { translation: en },
  },
  lng: 'pt-BR',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
`);

  await ensureDir(path.join(webDir, 'src', 'i18n', 'locales'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'pt-BR.json'), ptBR);
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'en.json'), en);
}

// ── Angular (simple translation helper) ────────────────────────────────────

async function installAngularI18n(webDir: string): Promise<void> {
  await ensureDir(path.join(webDir, 'src', 'i18n'));

  await writeFile(path.join(webDir, 'src', 'i18n', 'translations.ts'), `import ptBR from './locales/pt-BR.json';
import en from './locales/en.json';

type Locale = 'pt-BR' | 'en';

const messages: Record<Locale, Record<string, any>> = {
  'pt-BR': ptBR,
  en,
};

let currentLocale: Locale = 'pt-BR';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
}

export function getLocale(): Locale {
  return currentLocale;
}

/**
 * Translate a dot-notation key for the given (or current) locale.
 *
 * Example: t('common.welcome') => 'Bem-vindo'
 */
export function t(key: string, locale?: Locale): string {
  const lang = locale ?? currentLocale;
  const parts = key.split('.');
  let result: any = messages[lang];

  for (const part of parts) {
    if (result == null) return key;
    result = result[part];
  }

  return typeof result === 'string' ? result : key;
}

export default { t, setLocale, getLocale };
`);

  await ensureDir(path.join(webDir, 'src', 'i18n', 'locales'));
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'pt-BR.json'), ptBR);
  await writeFile(path.join(webDir, 'src', 'i18n', 'locales', 'en.json'), en);
}
