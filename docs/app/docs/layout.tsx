import { Sidebar } from '@/components/sidebar';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex pt-16 min-h-screen">
      <Sidebar />
      <main className="flex-1 max-w-4xl px-6 md:px-12 py-10 overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
