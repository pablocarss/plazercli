import { Info, AlertTriangle, Lightbulb, AlertCircle } from 'lucide-react';

const styles = {
  info: { icon: Info, color: 'text-blue-400', bg: 'callout-info' },
  warning: { icon: AlertTriangle, color: 'text-yellow-400', bg: 'callout-warning' },
  tip: { icon: Lightbulb, color: 'text-emerald-400', bg: 'callout-tip' },
  danger: { icon: AlertCircle, color: 'text-red-400', bg: 'callout-danger' },
};

interface CalloutProps {
  type: 'info' | 'warning' | 'tip' | 'danger';
  title?: string;
  children: React.ReactNode;
}

export function Callout({ type, title, children }: CalloutProps) {
  const { icon: Icon, color, bg } = styles[type];

  return (
    <div className={`callout ${bg}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 ${color} shrink-0 mt-0.5`} />
        <div>
          {title && <p className={`font-semibold text-sm ${color} mb-1`}>{title}</p>}
          <div className="text-sm text-gray-300 leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}
