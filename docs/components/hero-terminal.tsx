'use client';

export function HeroTerminal() {
  const lines = [
    { text: '$ npx plazercli', type: 'command', delay: 0 },
    { text: '', type: 'blank', delay: 0.3 },
    { text: '  Qual o nome do projeto?  meu-saas', type: 'prompt', delay: 0.6 },
    { text: '  Runtime: pnpm', type: 'prompt', delay: 1.0 },
    { text: '  Banco de dados: PostgreSQL', type: 'prompt', delay: 1.4 },
    { text: '  Frontend: Next.js', type: 'prompt', delay: 1.8 },
    { text: '  Backend: NestJS', type: 'prompt', delay: 2.2 },
    { text: '  Auth: JWT, Magic Link, Google OAuth', type: 'prompt', delay: 2.6 },
    { text: '  SaaS: RBAC, Organizations, Stripe Billing', type: 'prompt', delay: 3.0 },
    { text: '  API: Zod, Rate Limiting, Pino, Swagger', type: 'prompt', delay: 3.4 },
    { text: '', type: 'blank', delay: 3.8 },
    { text: '  Projeto criado com sucesso!', type: 'success', delay: 4.0 },
    { text: '  Liz AI Agent configurada e pronta!', type: 'success', delay: 4.4 },
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="rounded-2xl border border-white/[0.06] bg-[#0d0d0d] shadow-2xl shadow-black/40 overflow-hidden">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.06] bg-[#0a0a0a]">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
            <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
            <div className="w-3 h-3 rounded-full bg-[#28c840]" />
          </div>
          <span className="ml-2 text-xs text-gray-500 font-mono">~/projetos</span>
        </div>

        <div className="p-5 font-mono text-sm leading-7 min-h-[340px]">
          {lines.map((line, i) => {
            if (line.type === 'blank') {
              return (
                <div
                  key={i}
                  className="h-4 opacity-0 animate-terminal-line"
                  style={{ animationDelay: `${line.delay}s`, animationFillMode: 'forwards' }}
                />
              );
            }

            let colorClass = 'text-gray-300';
            if (line.type === 'command') colorClass = 'text-accent';
            if (line.type === 'success') colorClass = 'text-emerald-400';

            return (
              <div
                key={i}
                className={`opacity-0 animate-terminal-line ${colorClass}`}
                style={{ animationDelay: `${line.delay}s`, animationFillMode: 'forwards' }}
              >
                {line.text}
                {line.type === 'command' && (
                  <span className="inline-block w-2 h-4 bg-accent ml-1 animate-blink align-middle" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
