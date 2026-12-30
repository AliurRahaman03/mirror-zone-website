'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { MessageCircle, X } from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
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
  const panelRef = useRef<HTMLDivElement | null>(null);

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
        return;
      }
      if (event.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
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
        className="fixed inset-0 bg-[#172B42]/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className="fixed inset-y-0 end-0 flex h-[100dvh] w-full max-w-xs flex-col border-s border-[#D8D0C5] bg-[#F8F6F1] p-6 shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#A58C70]/35 pb-4">
          <BrandMark />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.a11y.closeMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D8D0C5] bg-[#FFFFFF] text-[#172B42] transition-colors hover:border-[#A58C70] hover:bg-[#E9DFD0]/50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="mt-6 flex flex-col" aria-label={t.a11y.mobileNav}>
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
                className={`flex items-center justify-between border-b border-[#D8D0C5]/60 px-2 py-3.5 text-start text-base transition-colors ${
                  active
                    ? 'font-medium text-[#172B42]'
                    : 'text-[#292724] hover:text-[#172B42]'
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#A58C70]"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto flex flex-col gap-4 border-t border-[#A58C70]/35 pt-5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs tracking-wider text-[#292724]/65 uppercase">
              Language
            </span>
            <div className="rounded-full border border-[#D8D0C5] bg-[#FFFFFF]/80 px-3 py-1.5">
              <LanguageToggle />
            </div>
          </div>
          <a
            href={buildWhatsAppUrl({})}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#172B42] px-5 py-3 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-[#243D59]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{t.nav.whatsappCta}</span>
          </a>
        </div>
      </div>
    </div>,
    document.body,
  );
}
