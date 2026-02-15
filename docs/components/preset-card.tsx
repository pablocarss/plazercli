'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface PresetCardProps {
  name: string;
  title: string;
  description: string;
  stack: string;
  features: string[];
  useCase: string;
}

export function PresetCard({ name, title, description, stack, features, useCase }: PresetCardProps) {
  const [copied, setCopied] = useState(false);
  const command = `npx plazercli --preset ${name}`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="group bg-[#111]/50 border border-white/[0.06] rounded-2xl overflow-hidden hover:border-accent/20 transition-all duration-300">
      <div className="h-0.5 bg-gradient-to-r from-accent to-purple-500" />
      <div className="p-6">
        <h3 className="text-lg font-bold text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-400 mb-4">{description}</p>

        <div className="font-mono text-xs text-accent mb-4">{stack}</div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {features.map((f) => (
            <span
              key={f}
              className="text-[11px] px-2 py-0.5 rounded-md bg-accent/5 text-gray-400 border border-white/[0.04]"
            >
              {f}
            </span>
          ))}
        </div>

        <p className="text-xs text-gray-500 mb-4">{useCase}</p>

        <div className="flex items-center gap-2 bg-bg-code rounded-lg px-3 py-2 border border-white/[0.06]">
          <code className="text-xs text-gray-300 font-mono flex-1 truncate">{command}</code>
          <button
            onClick={handleCopy}
            className="shrink-0 p-1 rounded text-gray-500 hover:text-accent transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
