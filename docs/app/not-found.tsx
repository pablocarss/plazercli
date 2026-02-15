import Link from 'next/link';
import { ArrowLeft, BookOpen, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-accent/20 mb-4">404</div>
        <h1 className="text-2xl font-bold text-white mb-3">Página não encontrada</h1>
        <p className="text-gray-400 mb-8">
          A página que você procura não existe ou foi movida.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-black font-medium hover:bg-white transition-colors"
          >
            <Home className="w-4 h-4" />
            Home
          </Link>
          <Link
            href="/docs/"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.1] text-gray-300 font-medium hover:border-accent/40 hover:text-accent transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Documentação
          </Link>
        </div>
      </div>
    </div>
  );
}
