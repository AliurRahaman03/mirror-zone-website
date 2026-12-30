'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { MobileNavDrawer, type NavItem } from '@/components/layout/MobileNavDrawer';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

function WhatsAppIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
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

export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
    };
  }, [pathname]);

  const navItems: readonly NavItem[] = [
    { href: '/', label: t.nav.home },
    { href: '/collections', label: t.nav.collections },
    { href: '/quote', label: t.nav.quote },
    { href: '/showroom', label: t.nav.showroom },
    { href: '/contact', label: t.nav.contact },
  ];

  const handleClose = useCallback(() => {
    setMenuOpen(false);
    triggerRef.current?.focus();
  }, []);

  const handleAutoClose = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <header
      data-header-surface={isScrolled ? 'scrolled' : 'default'}
      className={`sticky top-0 z-50 border-b border-[#A58C70]/70 transition-[background-color,box-shadow,backdrop-filter] duration-300 motion-reduce:transition-none ${
        isScrolled
          ? 'bg-[#172B42]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(23,43,66,0.18)]'
          : 'bg-[#172B42]'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:justify-start lg:gap-0 lg:px-10 xl:px-14">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
        >
          <BrandMark />
        </Link>

        {/* Vertical Antique Bronze hairline divider (desktop only) */}
        <span
          aria-hidden="true"
          className="ms-6 me-6 hidden h-7 w-px shrink-0 bg-[#A58C70]/45 lg:block xl:ms-8 xl:me-8"
        />

        {/* Desktop Navigation (start-aligned beside brand divider) */}
        <nav
          className="hidden items-center gap-6 lg:flex xl:gap-8"
          aria-label={t.a11y.primaryNav}
        >
          {navItems.map((item) => {
            const active =
              item.href === '/'
                ? pathname === '/'
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group relative py-2 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A58C70] motion-reduce:transition-none ${
                  active
                    ? 'font-medium text-[#F8F6F1]'
                    : 'font-normal text-[#F8F6F1]/85 hover:text-[#F8F6F1]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-[1.5px] bg-[#A58C70] transition-[width,opacity] duration-200 motion-reduce:transition-none ${
                    active ? 'w-6 opacity-100' : 'w-0 opacity-0 group-hover:w-5 group-hover:opacity-75'
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop End Actions */}
        <div className="ms-auto hidden items-center gap-5 lg:flex xl:gap-6">
          <LanguageToggle />
          <a
            href={buildWhatsAppUrl({})}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 border border-[#A58C70]/75 px-4 py-2 text-xs font-medium tracking-wide text-[#F8F6F1] whitespace-nowrap transition-colors duration-200 hover:border-[#A58C70] hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0 text-[#A58C70]" />
            <span>{t.nav.whatsappCta}</span>
          </a>
        </div>

        {/* Compact Mobile Controls (< lg) */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 lg:hidden">
          <LanguageToggle compactOnMobile />
          <span className="h-4 w-px bg-[#A58C70]/40 sm:hidden" aria-hidden="true" />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label={t.a11y.openMenu}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border border-[#A58C70]/45 text-[#F8F6F1] transition-colors duration-150 hover:border-[#A58C70] hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A58C70] motion-reduce:transition-none"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileNavDrawer
        isOpen={menuOpen}
        onClose={handleClose}
        onRouteChange={handleAutoClose}
        navItems={navItems}
        pathname={pathname}
      />
    </header>
  );
}
