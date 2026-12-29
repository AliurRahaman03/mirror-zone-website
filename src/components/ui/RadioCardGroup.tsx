'use client';

export interface RadioCardOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export interface RadioCardGroupProps<T extends string> {
  name: string;
  legend: string;
  options: readonly RadioCardOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function RadioCardGroup<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  className = '',
}: RadioCardGroupProps<T>) {
  return (
    <fieldset className={`text-start ${className}`.trim()}>
      <legend className="mb-2.5 text-sm font-medium text-mz-navy">{legend}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {options.map((option) => {
          const checked = option.value === value;
          const inputId = `${name}-${option.value}`;
          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={`flex cursor-pointer flex-col gap-1 rounded-sm border p-4 transition-colors duration-150 ${
                checked
                  ? 'border-mz-navy bg-mz-beige/55'
                  : 'border-mz-taupe bg-mz-white hover:border-mz-bronze'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <input
                  id={inputId}
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={checked}
                  onChange={() => onChange(option.value)}
                  className="h-4 w-4 accent-mz-navy"
                />
                <span className="text-sm font-medium text-mz-navy">{option.label}</span>
              </span>
              {option.description ? (
                <span className="ps-6.5 text-xs leading-relaxed text-mz-charcoal/70">
                  {option.description}
                </span>
              ) : null}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
