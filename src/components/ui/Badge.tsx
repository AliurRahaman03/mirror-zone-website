export type BadgeVariant = 'neutral' | 'navy' | 'bronze';

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'border-mz-taupe bg-mz-ivory text-mz-charcoal',
  navy: 'border-mz-navy bg-mz-navy text-mz-white',
  bronze: 'border-mz-bronze/60 bg-mz-beige/40 text-mz-charcoal',
};

export function Badge({
  children,
  variant = 'neutral',
  className = '',
}: {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-sm border px-2.5 py-1 text-[11px] font-medium tracking-wide ${BADGE_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
