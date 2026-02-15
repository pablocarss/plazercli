'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
}

export function CodeBlock({ code, language, title }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-bg-code overflow-hidden mb-6">
      {(title || language) && (
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-[#0a0a0a]">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#febc2e]/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-[#28c840]/60" />
            </div>
            {title && <span className="text-xs text-gray-500 font-mono">{title}</span>}
          </div>
          <div className="flex items-center gap-2">
            {language && (
              <span className="text-[10px] text-gray-600 font-mono uppercase">{language}</span>
            )}
            <button
              onClick={handleCopy}
              className="p-1 rounded text-gray-500 hover:text-accent transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}
      <pre className="p-4 overflow-x-auto">
        <code className="text-sm font-mono text-gray-300 leading-relaxed">{code}</code>
      </pre>
    </div>
  );
}
