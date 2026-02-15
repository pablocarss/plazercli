import Link from 'next/link';
import { FeatureCard } from '@/components/feature-card';
import { HeroTerminal } from '@/components/hero-terminal';
import { PresetCard } from '@/components/preset-card';
import { features } from '@/content/features';
import { presets } from '@/content/presets';
import { ArrowRight, Bot, Sparkles, Terminal, Cpu, Layers } from 'lucide-react';

const stats = [
  { value: '4', label: 'Frontends' },
  { value: '3', label: 'Backends' },
  { value: '3', label: 'Databases' },
  { value: '93', label: 'Installers' },
  { value: '12', label: 'Presets' },
  { value: '106+', label: 'Integrações' },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-28 pb-8 md:pt-36 md:pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(0,212,255,0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(124,58,237,0.05)_0%,transparent_40%)]" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent/5 border border-accent/10 text-sm text-accent mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            PlazerCLI v3.1 — 106+ integrações · 12 presets · Liz AI Agent
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-6 leading-[1.1]">
            Crie seu{' '}
            <span className="gradient-text-accent">SaaS</span>
            <br />
            em minutos
          </h1>

          <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            CLI que gera projetos fullstack SaaS prontos para produção com 106+ integrações. Autenticação, billing, RBAC, AI, pagamentos, analytics e muito mais.
            Responda as perguntas e a <strong className="text-white">Liz</strong> monta tudo pra você.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
            <Link
              href="/docs/quick-start/"
              className="inline-flex items-center justify-center gap-2 bg-accent text-black font-bold px-8 py-3.5 rounded-xl hover:bg-white transition-all animate-glow-pulse"
            >
              Começar agora
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/docs/"
              className="inline-flex items-center justify-center gap-2 border border-white/[0.1] text-gray-300 font-medium px-8 py-3.5 rounded-xl hover:border-accent/40 hover:text-accent transition-colors"
            >
              Documentação
            </Link>
          </div>

          {/* Terminal demo */}
          <HeroTerminal />
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-white/[0.06] bg-bg-secondary/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-3 md:grid-cols-6 gap-6 md:gap-4">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-accent">{s.value}</div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">
            Tudo que você precisa pra um SaaS
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Escolha o que quer e a Liz configura, conecta e gera tudo automaticamente.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      <div className="section-divider" />

      {/* Presets */}
      <section id="presets" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Presets</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Configurações prontas pra começar rápido. Use{' '}
            <code className="text-accent bg-bg-code px-2 py-0.5 rounded font-mono text-sm">--preset nome</code>{' '}
            e crie em segundos.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {presets.map((p) => (
            <PresetCard key={p.name} {...p} />
          ))}
        </div>
      </section>

      <div className="section-divider" />

      {/* Quick Start */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="text-center mb-14">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-3">Quick Start</h2>
          <p className="text-gray-400 text-lg">3 formas de começar.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Terminal,
              title: 'Modo Interativo',
              desc: 'Responda as 31 perguntas e customize tudo.',
              cmd: 'npx plazercli',
            },
            {
              icon: Layers,
              title: 'Preset Rápido',
              desc: 'Use um preset pra criar em segundos.',
              cmd: 'npx plazercli --preset saas-starter',
            },
            {
              icon: Cpu,
              title: 'Zero Perguntas',
              desc: 'Defaults inteligentes, sem perguntas.',
              cmd: 'npx plazercli --yes --name meu-saas',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-[#111]/50 border border-white/[0.06] rounded-2xl p-6 hover:border-accent/20 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                <item.icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="text-white font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm mb-4">{item.desc}</p>
              <div className="bg-bg-code border border-white/[0.06] rounded-lg px-4 py-3">
                <code className="text-sm font-mono text-accent">{item.cmd}</code>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="section-divider" />

      {/* Liz AI */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
        <div className="bg-[#111]/30 border border-white/[0.06] rounded-3xl p-8 md:p-12">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-accent/10 flex items-center justify-center">
              <Bot className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Liz — AI Agent</h2>
              <p className="text-sm text-gray-500">Integrada em todo projeto gerado</p>
            </div>
          </div>

          <p className="text-gray-400 text-lg mb-8 max-w-2xl">
            Todo projeto gerado vem com a Liz, uma agente IA que conhece toda a arquitetura do seu código. Ela funciona com os principais editores.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {[
              { editor: 'Claude Code', file: 'CLAUDE.md', note: 'Carrega automaticamente' },
              { editor: 'Cursor', file: '.cursor/rules/liz.mdc', note: 'Regras contextuais' },
              { editor: 'Copilot / Outros', file: 'AGENTS.md', note: 'Referência completa' },
            ].map((e) => (
              <div
                key={e.editor}
                className="bg-bg-code border border-white/[0.06] rounded-xl p-5 text-center hover:border-accent/20 transition-colors"
              >
                <div className="text-white font-bold mb-1">{e.editor}</div>
                <div className="font-mono text-sm text-accent mb-1">{e.file}</div>
                <div className="text-xs text-gray-500">{e.note}</div>
              </div>
            ))}
          </div>

          <div className="bg-bg-code border border-white/[0.06] rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/[0.06] bg-[#0a0a0a]">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/60" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]/60" />
              </div>
              <span className="text-xs text-gray-500 font-mono">Exemplos de prompts</span>
            </div>
            <pre className="p-5 font-mono text-sm leading-relaxed">
              <code className="text-gray-400">{`"Liz, cria um endpoint de listagem de produtos"
"Liz, adiciona um model de Order no Prisma"
"Liz, cria um job para enviar email de boas-vindas"
"Liz, integra o webhook do Stripe"`}</code>
            </pre>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* CTA */}
      <section className="py-20 md:py-28 px-4 sm:px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(0,212,255,0.06)_0%,transparent_60%)]" />
        <div className="relative max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">
            Pronto pra começar?
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Um comando e seu SaaS está pronto para produção.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/docs/quick-start/"
              className="inline-flex items-center justify-center gap-2 bg-accent text-black font-bold px-8 py-3.5 rounded-xl hover:bg-white transition-all"
            >
              Começar agora
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://github.com/pablocarss/plazercli"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-white/[0.1] text-gray-300 font-medium px-8 py-3.5 rounded-xl hover:border-accent/40 hover:text-accent transition-colors"
            >
              Star no GitHub
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
