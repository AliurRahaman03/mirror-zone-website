import type { InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optionalLabel?: string;
  requiredMark?: string;
}

export function Input({
  id,
  label,
  error,
  hint,
  optionalLabel,
  requiredMark = '*',
  required,
  className = '',
  ...props
}: InputProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5 text-start">
      <label htmlFor={id} className="text-sm font-medium text-mz-navy">
        {label}{' '}
        {required ? (
          <span className="text-mz-bronze" aria-hidden="true">
            {requiredMark}
          </span>
        ) : optionalLabel ? (
          <span className="text-xs font-normal text-mz-charcoal/60">{optionalLabel}</span>
        ) : null}
      </label>
      <input
        id={id}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-sm border bg-mz-white px-3.5 py-2.5 text-sm text-mz-charcoal placeholder:text-mz-charcoal/45 transition-colors duration-150 focus:border-mz-navy focus:outline-none ${
          error ? 'border-red-700' : 'border-mz-taupe hover:border-mz-bronze'
        } ${className}`.trim()}
        {...props}
      />
      {hint ? (
        <p id={hintId} className="text-xs text-mz-charcoal/65">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
