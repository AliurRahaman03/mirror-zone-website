import type { SelectHTMLAttributes } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  id: string;
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: string;
  hint?: string;
  optionalLabel?: string;
  requiredMark?: string;
}

export function Select({
  id,
  label,
  options,
  placeholder,
  error,
  hint,
  optionalLabel,
  requiredMark = '*',
  required,
  className = '',
  ...props
}: SelectProps) {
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
      <select
        id={id}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={`w-full rounded-sm border bg-mz-white px-3.5 py-2.5 text-sm text-mz-charcoal transition-colors duration-150 focus:border-mz-navy focus:outline-none ${
          error ? 'border-red-700' : 'border-mz-taupe hover:border-mz-bronze'
        } ${className}`.trim()}
        {...props}
      >
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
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
