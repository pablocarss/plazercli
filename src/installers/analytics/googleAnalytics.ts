import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const googleAnalyticsInstaller: InstallerFn = async (opts) => {
  const { config, webDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(webDir, 'src', 'analytics'));

  envEntries.push(
    { key: 'NEXT_PUBLIC_GA_MEASUREMENT_ID', value: '', category: 'Google Analytics', comment: 'Obtenha em https://analytics.google.com' },
  );

  if (config.frontend === 'nextjs') {
    // Next.js: use @next/third-parties/google
    await writeFile(path.join(webDir, 'src', 'analytics', 'GoogleAnalytics.tsx'), `'use client';

import { GoogleAnalytics as GA } from '@next/third-parties/google';

/**
 * Componente Google Analytics para Next.js.
 *
 * Uso no layout principal (app/layout.tsx):
 *
 *   import { GoogleAnalyticsProvider } from '@/analytics/GoogleAnalytics';
 *
 *   export default function RootLayout({ children }) {
 *     return (
 *       <html>
 *         <body>
 *           {children}
 *           <GoogleAnalyticsProvider />
 *         </body>
 *       </html>
 *     );
 *   }
 */
export function GoogleAnalyticsProvider() {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  if (!gaId) return null;

  return <GA gaId={gaId} />;
}

/**
 * Envia um evento personalizado para o Google Analytics.
 */
export function trackEvent(eventName: string, params?: Record<string, string | number | boolean>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
}

// Declaracao global para o gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
  }
}
`);

    dependencies['@next/third-parties'] = deps['@next/third-parties'];
  } else {
    // Outros frameworks: utility com script tag injection
    await writeFile(path.join(webDir, 'src', 'analytics', 'analytics.ts'), `/**
 * Google Analytics 4 - Integracao para SPA.
 *
 * Uso:
 *   import { initGA, trackPageView, trackEvent } from './analytics/analytics';
 *
 *   // Na inicializacao do app:
 *   initGA();
 *
 *   // Em mudancas de rota:
 *   trackPageView('/pagina');
 *
 *   // Para eventos customizados:
 *   trackEvent('click_button', { label: 'signup' });
 */

const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || '';

/**
 * Injeta o script do Google Analytics 4 no documento.
 */
export function initGA(): void {
  if (!GA_MEASUREMENT_ID || typeof document === 'undefined') return;

  // gtag.js script
  const script = document.createElement('script');
  script.async = true;
  script.src = \`https://www.googletagmanager.com/gtag/js?id=\${GA_MEASUREMENT_ID}\`;
  document.head.appendChild(script);

  // gtag config
  const inlineScript = document.createElement('script');
  inlineScript.textContent = \`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '\${GA_MEASUREMENT_ID}');
  \`;
  document.head.appendChild(inlineScript);
}

/**
 * Registra uma visualizacao de pagina.
 */
export function trackPageView(pagePath: string): void {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('config', GA_MEASUREMENT_ID, { page_path: pagePath });
  }
}

/**
 * Envia um evento personalizado para o Google Analytics.
 */
export function trackEvent(eventName: string, params?: Record<string, string | number | boolean>): void {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params);
  }
}

// Declaracao global para o gtag
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}
`);
  }
};
