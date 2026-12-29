export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'start' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'start',
  as = 'h2',
  className = '',
}: SectionHeadingProps) {
  const HeadingTag = as;
  const alignmentClass = align === 'center' ? 'text-center mx-auto' : 'text-start';

  return (
    <div className={`max-w-2xl ${alignmentClass} ${className}`.trim()}>
      {eyebrow ? (
        <p className="text-xs font-medium tracking-[0.18em] text-mz-bronze uppercase">
          {eyebrow}
        </p>
      ) : null}
      <HeadingTag className="mt-3 font-display text-3xl font-medium leading-tight text-mz-navy sm:text-4xl">
        {title}
      </HeadingTag>
      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-mz-charcoal/80 sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
