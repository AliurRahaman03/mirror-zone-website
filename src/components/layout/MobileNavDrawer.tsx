'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { MessageCircle, X } from 'lucide-react';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export interface NavItem {
  href: string;
  label: string;
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  navItems,
  pathname,
}: {
  isOpen: boolean;
  onClose: () => void;
  navItems: readonly NavItem[];
  pathname: string;
}) {
  const { t } = useLanguage();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t.a11y.mobileNav}
    >
      <div
        className="fixed inset-0 bg-mz-navy/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="fixed inset-y-0 end-0 flex h-[100dvh] w-full max-w-xs flex-col border-s border-mz-taupe bg-mz-ivory p-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-mz-taupe pb-4">
          <span className="font-display text-xl font-medium tracking-wide text-mz-navy">
            Mirror Zone
          </span>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.a11y.closeMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-mz-taupe text-mz-navy transition-colors hover:border-mz-bronze hover:bg-mz-beige/50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-6 flex flex-col gap-1" aria-label={t.a11y.mobileNav}>
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`rounded-sm px-3 py-3 text-start text-base transition-colors ${
                  active
                    ? 'bg-mz-beige/65 font-medium text-mz-navy'
                    : 'text-mz-charcoal hover:bg-mz-beige/40 hover:text-mz-navy'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-3 border-t border-mz-taupe pt-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-mz-charcoal/70">EN / AR</span>
            <LanguageToggle />
          </div>
          <ButtonLink
            href={buildWhatsAppUrl({})}
            external
            variant="primary"
            size="md"
            className="w-full"
            onClick={onClose}
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.whatsappCta}</span>
          </ButtonLink>
        </div>
      </div>
    </div>,
    document.body,
  );
}
