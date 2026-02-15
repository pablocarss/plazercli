'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { navigation } from '@/content/navigation';

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const isActive = (slug: string) => {
    const path = slug ? `/docs/${slug}/` : '/docs/';
    return pathname === path || pathname === path.slice(0, -1);
  };

  const toggleSection = (title: string) => {
    setCollapsed((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const sidebarContent = (
    <div className="space-y-5">
      {navigation.map((section) => (
        <div key={section.title}>
          <button
            onClick={() => toggleSection(section.title)}
            className="flex items-center justify-between w-full px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gray-500 hover:text-gray-300 transition-colors"
          >
            {section.title}
            <ChevronDown
              className={`w-3 h-3 transition-transform ${
                collapsed[section.title] ? '-rotate-90' : ''
              }`}
            />
          </button>
          {!collapsed[section.title] && (
            <ul className="mt-1 space-y-0.5">
              {section.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.slug ? `/docs/${item.slug}/` : '/docs/'}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                      isActive(item.slug)
                        ? 'bg-accent/10 text-accent font-medium'
                        : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
                    }`}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <>
      <button
        className="lg:hidden fixed bottom-6 right-6 z-50 bg-accent text-black w-12 h-12 rounded-full shadow-lg shadow-accent/20 flex items-center justify-center"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setMobileOpen(false)}>
          <div
            className="w-72 h-full bg-bg-primary border-r border-white/[0.06] p-6 pt-20 overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </div>
        </div>
      )}

      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/[0.06] p-6 pt-8 overflow-y-auto sticky top-16 h-[calc(100vh-64px)]">
        {sidebarContent}
      </aside>
    </>
  );
}
