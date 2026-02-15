import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';

export const hotjarInstaller: InstallerFn = async (opts) => {
  const { config, webDir, envEntries } = opts;

  await ensureDir(path.join(webDir, 'src', 'analytics'));

  envEntries.push(
    { key: 'NEXT_PUBLIC_HOTJAR_ID', value: '', category: 'Hotjar', comment: 'Obtenha em https://www.hotjar.com' },
  );

  if (config.frontend === 'nextjs') {
    await writeFile(path.join(webDir, 'src', 'analytics', 'Hotjar.tsx'), `'use client';

import { useEffect } from 'react';

/**
 * Componente Hotjar para Next.js.
 *
 * Uso no layout principal (app/layout.tsx):
 *
 *   import { HotjarProvider } from '@/analytics/Hotjar';
 *
 *   export default function RootLayout({ children }) {
 *     return (
 *       <html>
 *         <body>
 *           {children}
 *           <HotjarProvider />
 *         </body>
 *       </html>
 *     );
 *   }
 */
export function HotjarProvider() {
  const hotjarId = process.env.NEXT_PUBLIC_HOTJAR_ID;

  useEffect(() => {
    if (!hotjarId || typeof window === 'undefined') return;

    const script = document.createElement('script');
    script.innerHTML = \`
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:\${hotjarId},hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    \`;
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [hotjarId]);

  return null;
}

/**
 * Envia um evento personalizado para o Hotjar.
 */
export function trackHotjarEvent(eventName: string) {
  if (typeof window !== 'undefined' && window.hj) {
    window.hj('event', eventName);
  }
}

/**
 * Identifica o usuario no Hotjar.
 */
export function identifyHotjarUser(userId: string, attributes?: Record<string, string | number | boolean>) {
  if (typeof window !== 'undefined' && window.hj) {
    window.hj('identify', userId, attributes || {});
  }
}

// Declaracao global para o Hotjar
declare global {
  interface Window {
    hj: (...args: any[]) => void;
    _hjSettings: { hjid: number; hjsv: number };
  }
}
`);
  } else {
    await writeFile(path.join(webDir, 'src', 'analytics', 'hotjar.ts'), `/**
 * Hotjar - Integracao para SPA.
 *
 * Uso:
 *   import { initHotjar, trackHotjarEvent, identifyHotjarUser } from './analytics/hotjar';
 *
 *   // Na inicializacao do app:
 *   initHotjar();
 *
 *   // Para eventos customizados:
 *   trackHotjarEvent('signup_clicked');
 *
 *   // Para identificar usuario:
 *   identifyHotjarUser('user-123', { plan: 'pro' });
 */

const HOTJAR_ID = import.meta.env.VITE_HOTJAR_ID || '';

/**
 * Injeta o script do Hotjar no documento.
 */
export function initHotjar(): void {
  if (!HOTJAR_ID || typeof document === 'undefined') return;

  const script = document.createElement('script');
  script.innerHTML = \`
    (function(h,o,t,j,a,r){
      h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
      h._hjSettings={hjid:\${HOTJAR_ID},hjsv:6};
      a=o.getElementsByTagName('head')[0];
      r=o.createElement('script');r.async=1;
      r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
      a.appendChild(r);
    })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
  \`;
  document.head.appendChild(script);
}

/**
 * Envia um evento personalizado para o Hotjar.
 */
export function trackHotjarEvent(eventName: string): void {
  if (typeof window !== 'undefined' && window.hj) {
    window.hj('event', eventName);
  }
}

/**
 * Identifica o usuario no Hotjar.
 */
export function identifyHotjarUser(userId: string, attributes?: Record<string, string | number | boolean>): void {
  if (typeof window !== 'undefined' && window.hj) {
    window.hj('identify', userId, attributes || {});
  }
}

// Declaracao global para o Hotjar
declare global {
  interface Window {
    hj: (...args: any[]) => void;
    _hjSettings: { hjid: number; hjsv: number };
  }
}
`);
  }
};
