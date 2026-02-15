import Link from 'next/link';
import { Terminal, Github, ExternalLink } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-bg-secondary/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center">
                <Terminal className="w-4 h-4 text-accent" />
              </div>
              <span className="text-lg font-bold text-white">
                Plazer<span className="text-accent">CLI</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Gerador de projetos fullstack SaaS prontos para produção.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Produto</h4>
            <ul className="space-y-2.5">
              <li><Link href="/docs/" className="text-sm text-gray-400 hover:text-accent transition-colors">Documentação</Link></li>
              <li><Link href="/docs/quick-start/" className="text-sm text-gray-400 hover:text-accent transition-colors">Quick Start</Link></li>
              <li><Link href="/docs/presets/" className="text-sm text-gray-400 hover:text-accent transition-colors">Presets</Link></li>
              <li><Link href="/docs/cli/" className="text-sm text-gray-400 hover:text-accent transition-colors">CLI Flags</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Recursos</h4>
            <ul className="space-y-2.5">
              <li><Link href="/docs/auth/" className="text-sm text-gray-400 hover:text-accent transition-colors">Autenticação</Link></li>
              <li><Link href="/docs/rbac/" className="text-sm text-gray-400 hover:text-accent transition-colors">RBAC</Link></li>
              <li><Link href="/docs/stripe-billing/" className="text-sm text-gray-400 hover:text-accent transition-colors">Billing</Link></li>
              <li><Link href="/docs/liz/" className="text-sm text-gray-400 hover:text-accent transition-colors">Liz AI</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Comunidade</h4>
            <ul className="space-y-2.5">
              <li>
                <a href="https://github.com/pablocarss/plazercli" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-accent transition-colors">
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                </a>
              </li>
              <li>
                <a href="https://www.npmjs.com/package/plazercli" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-accent transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                  npm
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.04] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-600">
            &copy; 2025 PlazerCLI. Feito por{' '}
            <a href="https://github.com/pablocarss" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-accent transition-colors">
              @pablocarss
            </a>
          </p>
          <p className="text-sm text-gray-600">MIT License</p>
        </div>
      </div>
    </footer>
  );
}
