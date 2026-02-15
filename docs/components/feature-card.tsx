import {
  Server, Layout, Database, Shield, CreditCard, ShieldCheck,
  Building2, CheckCircle2, FileText, BarChart3, ShieldAlert,
  Zap, Palette, Rocket, Globe, ListTodo, Mail, HardDrive,
  CircleDot, Network, RefreshCw, Plug, Bot, Container,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Server, Layout, Database, Shield, CreditCard, ShieldCheck,
  Building2, CheckCircle2, FileText, BarChart3, ShieldAlert,
  Zap, Palette, Rocket, Globe, ListTodo, Mail, HardDrive,
  CircleDot, Network, RefreshCw, Plug, Bot, Container,
};

interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  tag?: string;
}

export function FeatureCard({ icon, title, description, tag }: FeatureCardProps) {
  const Icon = iconMap[icon] || Server;

  return (
    <div className="group relative bg-[#111]/50 border border-white/[0.06] rounded-2xl p-6 hover:border-accent/30 hover:-translate-y-1 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
          <Icon className="w-5 h-5 text-accent" />
        </div>
        {tag && (
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {tag}
          </span>
        )}
      </div>
      <h3 className="text-base font-semibold text-white mb-2 group-hover:text-accent transition-colors">
        {title}
      </h3>
      <p className="text-sm text-gray-400 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
