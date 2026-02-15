import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';

export const plausibleInstaller: InstallerFn = async (opts) => {
  const { config, webDir, envEntries } = opts;

  await ensureDir(path.join(webDir, 'src', 'analytics'));

  envEntries.push(
    { key: 'NEXT_PUBLIC_PLAUSIBLE_DOMAIN', value: '', category: 'Plausible', comment: 'Seu dominio registrado no Plausible (ex: meusite.com.br)' },
  );

  if (config.frontend === 'nextjs') {
    await writeFile(path.join(webDir, 'src', 'analytics', 'PlausibleAnalytics.tsx'), `'use client';

import Script from 'next/script';

/**
 * Componente Plausible Analytics para Next.js.
 *
 * Uso no layout principal (app/layout.tsx):
 *
 *   import { PlausibleAnalytics } from '@/analytics/PlausibleAnalytics';
 *
 *   export default function RootLayout({ children }) {
 *     return (
 *       <html>
 *         <body>
 *           {children}
 *           <PlausibleAnalytics />
 *         </body>
 *       </html>
 *     );
 *   }
 */
export function PlausibleAnalytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  if (!domain) return null;

  return (
    <Script
      defer
      data-domain={domain}
      src="https://plausible.io/js/script.js"
      strategy="afterInteractive"
    />
  );
}

/**
 * Envia um evento personalizado para o Plausible.
 */
export function trackEvent(eventName: string, props?: Record<string, string | number | boolean>) {
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible(eventName, { props });
  }
}

// Declaracao global para o plausible
declare global {
  interface Window {
    plausible: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  }
}
`);
  } else {
    await writeFile(path.join(webDir, 'src', 'analytics', 'plausible.ts'), `/**
 * Plausible Analytics - Integracao para SPA.
 *
 * Uso:
 *   import { initPlausible, trackEvent } from './analytics/plausible';
 *
 *   // Na inicializacao do app:
 *   initPlausible();
 *
 *   // Para eventos customizados:
 *   trackEvent('signup', { plan: 'pro' });
 */

const PLAUSIBLE_DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN || '';

/**
 * Injeta o script do Plausible Analytics no documento.
 */
export function initPlausible(): void {
  if (!PLAUSIBLE_DOMAIN || typeof document === 'undefined') return;

  const script = document.createElement('script');
  script.defer = true;
  script.setAttribute('data-domain', PLAUSIBLE_DOMAIN);
  script.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(script);
}

/**
 * Envia um evento personalizado para o Plausible.
 */
export function trackEvent(eventName: string, props?: Record<string, string | number | boolean>): void {
  if (typeof window !== 'undefined' && window.plausible) {
    window.plausible(eventName, { props });
  }
}

// Declaracao global para o plausible
declare global {
  interface Window {
    plausible: (eventName: string, options?: { props?: Record<string, string | number | boolean> }) => void;
  }
}
`);
  }
};
