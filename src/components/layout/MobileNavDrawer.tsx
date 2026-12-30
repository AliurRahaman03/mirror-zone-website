'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Phone, X } from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export interface NavItem {
  href: string;
  label: string;
}

function WhatsAppIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.6 8.7c.2-.3.5-.3.7-.3h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .4-.1.6l-.4.4c-.1.1-.2.3-.1.5a5.2 5.2 0 0 0 2.6 2.6c.2.1.4 0 .5-.1l.4-.4c.2-.1.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .2 0 .5-.3.7-.4.4-1.1.6-1.9.4-1.3-.3-2.9-1.2-4.2-2.5s-2.2-2.9-2.5-4.2c-.2-.8 0-1.5.4-1.9z" />
    </svg>
  );
}

export function MobileNavDrawer({
  isOpen,
  onClose,
  onRouteChange,
  navItems,
  pathname,
}: {
  isOpen: boolean;
  onClose: () => void;
  onRouteChange: () => void;
  navItems: readonly NavItem[];
  pathname: string;
}) {
  const { t } = useLanguage();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousPathnameRef = useRef(pathname);

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      if (isOpen) {
        onRouteChange();
      }
    }
  }, [pathname, isOpen, onRouteChange]);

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
        className="fixed inset-0 bg-[#172B42]/60 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        ref={panelRef}
        className="fixed inset-y-0 end-0 flex h-[100dvh] w-full max-w-sm flex-col border-s border-[#A58C70]/35 bg-[#172B42]/98 backdrop-blur-lg shadow-2xl"
      >
        {/* Top bar mirroring the 73px Deep Navy header */}
        <div className="flex h-[73px] shrink-0 items-center justify-between border-b border-[#A58C70]/70 px-5">
          <BrandMark />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t.a11y.closeMenu}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#A58C70]/45 text-[#F8F6F1] transition-colors duration-150 hover:border-[#A58C70] hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Editorial vertical navigation list */}
        <nav className="flex flex-1 flex-col overflow-y-auto px-6 py-6" aria-label={t.a11y.mobileNav}>
          {navItems.map((item, index) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const numeral = String(index + 1).padStart(2, '0');
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`group flex items-baseline justify-between gap-4 border-b border-[#A58C70]/25 py-4 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none ${
                  active ? 'text-[#F8F6F1]' : 'text-[#F8F6F1]/85 hover:text-[#F8F6F1]'
                }`}
              >
                <span className="flex items-baseline gap-4">
                  <span className="mz-ltr-inline font-sans text-[11px] font-medium tracking-[0.18em] text-[#A58C70]">
                    {numeral}
                  </span>
                  <span className="font-display text-[26px] font-normal leading-tight tracking-[0.02em]">
                    {item.label}
                  </span>
                </span>
                {active ? (
                  <span
                    className="h-1.5 w-1.5 shrink-0 self-center rounded-full bg-[#A58C70]"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Pinned bottom showroom info + dual actions */}
        <div className="shrink-0 border-t border-[#A58C70]/35 px-6 pt-5 pb-6">
          <p className="text-start text-[10px] font-medium tracking-[0.16em] text-[#D8D0C5]/80 uppercase">
            {t.nav.drawerLocation}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={buildWhatsAppUrl({})}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 bg-[#F8F6F1] px-3 py-3 text-xs font-medium tracking-wide text-[#172B42] whitespace-nowrap transition-colors duration-150 hover:bg-[#E9DFD0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
              <span>{t.nav.whatsappCta}</span>
            </a>
            <a
              href="tel:+971528478251"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 border border-[#A58C70]/75 px-3 py-3 text-xs font-medium tracking-wide text-[#F8F6F1] whitespace-nowrap transition-colors duration-150 hover:border-[#A58C70] hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#A58C70]" aria-hidden="true" />
              <span>{t.nav.callShowroom}</span>
            </a>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
