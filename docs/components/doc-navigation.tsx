import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getPrevNext } from '@/content/navigation';

interface DocNavigationProps {
  slug: string;
}

export function DocNavigation({ slug }: DocNavigationProps) {
  const { prev, next } = getPrevNext(slug);

  return (
    <div className="flex items-stretch gap-4 mt-16 pt-8 border-t border-white/[0.06]">
      {prev ? (
        <Link
          href={`/docs/${prev.slug || ''}/`}
          className="flex-1 group flex items-center gap-3 p-4 rounded-xl border border-white/[0.06] hover:border-accent/20 transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-gray-500 group-hover:text-accent transition-colors" />
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Anterior</p>
            <p className="text-sm font-medium text-gray-300 group-hover:text-accent transition-colors">{prev.title}</p>
          </div>
        </Link>
      ) : (
        <div className="flex-1" />
      )}
      {next ? (
        <Link
          href={`/docs/${next.slug}/`}
          className="flex-1 group flex items-center justify-end gap-3 p-4 rounded-xl border border-white/[0.06] hover:border-accent/20 transition-colors text-right"
        >
          <div>
            <p className="text-xs text-gray-500 mb-0.5">Próximo</p>
            <p className="text-sm font-medium text-gray-300 group-hover:text-accent transition-colors">{next.title}</p>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-500 group-hover:text-accent transition-colors" />
        </Link>
      ) : (
        <div className="flex-1" />
      )}
    </div>
  );
}
