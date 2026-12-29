import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export type InlineAlertVariant = 'error' | 'info' | 'success';

const STYLES: Record<InlineAlertVariant, string> = {
  error: 'border-red-700/40 bg-red-50 text-red-900',
  info: 'border-mz-bronze/60 bg-mz-beige/40 text-mz-charcoal',
  success: 'border-emerald-800/35 bg-emerald-50 text-emerald-950',
};

const ICONS = {
  error: AlertCircle,
  info: Info,
  success: CheckCircle2,
};

export function InlineAlert({
  variant = 'info',
  title,
  children,
  className = '',
}: {
  variant?: InlineAlertVariant;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  const Icon = ICONS[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-sm border p-4 text-start ${STYLES[variant]} ${className}`.trim()}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-medium">{title}</p>
        <div className="mt-1 text-xs leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}
