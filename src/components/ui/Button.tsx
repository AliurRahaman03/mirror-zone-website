import type { ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react';
import Link from 'next/link';

export type ButtonVariant = 'primary' | 'secondary' | 'bronze' | 'whatsapp' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-sm font-medium tracking-wide transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mz-navy disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-mz-navy text-mz-white hover:bg-mz-navy-hover',
  secondary:
    'border border-mz-navy bg-transparent text-mz-navy hover:bg-mz-navy hover:text-mz-white',
  bronze:
    'border border-mz-bronze bg-transparent text-mz-charcoal hover:border-mz-navy hover:bg-mz-beige/60',
  whatsapp:
    'border border-mz-bronze bg-mz-white text-mz-navy hover:bg-mz-beige/50 hover:border-mz-navy',
  ghost: 'bg-transparent text-mz-navy hover:bg-mz-beige/50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-7 py-3.5 text-sm',
};

export function getButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className = '',
): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim();
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={getButtonClasses(variant, size, className)}
      {...props}
    />
  );
}

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  className = '',
  external = false,
  ...props
}: ButtonLinkProps) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={getButtonClasses(variant, size, className)}
        {...props}
      />
    );
  }

  return (
    <Link
      href={href}
      className={getButtonClasses(variant, size, className)}
      {...props}
    />
  );
}
