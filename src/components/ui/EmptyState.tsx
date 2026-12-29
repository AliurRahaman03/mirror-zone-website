import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-mz-taupe bg-mz-white px-6 py-16 text-center">
      <span className="inline-flex h-12 w-12 items-center justify-center rounded-sm border border-mz-bronze/55 bg-mz-ivory text-mz-bronze">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-2xl font-medium text-mz-navy">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-mz-charcoal/75">
        {description}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {actionLabel && onAction ? (
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        {secondaryAction}
      </div>
    </div>
  );
}
