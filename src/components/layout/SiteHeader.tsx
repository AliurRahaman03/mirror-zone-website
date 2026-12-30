'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, MessageCircle } from 'lucide-react';
import { BrandMark } from '@/components/layout/BrandMark';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { MobileNavDrawer, type NavItem } from '@/components/layout/MobileNavDrawer';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [isScrolled, setIsScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncScroll = () => {
      setIsScrolled(window.scrollY >= 24);
    };
    syncScroll();
    window.addEventListener('scroll', syncScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
    };
  }, [pathname]);

  const useSolidSurface = !isHome || isScrolled;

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

  return (
    <header
      data-header-surface={useSolidSurface ? 'solid' : 'transparent'}
      className={`fixed inset-x-0 top-0 z-50 h-[73px] transition-[background-color,border-color,backdrop-filter] duration-300 ${
        useSolidSurface
          ? 'border-b border-[#D8D0C5] bg-[#F8F6F1]/92 backdrop-blur-md'
          : 'border-b border-[#A58C70]/35 bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:px-10 xl:px-14">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172B42]"
        >
          <BrandMark />
        </Link>

        {/* Center Desktop Navigation */}
        <nav
          className="hidden items-center gap-7 lg:flex xl:gap-9"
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
                className={`relative py-2 text-sm whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#172B42] ${
                  active
                    ? 'font-medium text-[#172B42]'
                    : 'font-normal text-[#292724] hover:text-[#172B42]'
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute start-1/2 bottom-0 h-1 w-1 -translate-x-1/2 rounded-full bg-[#A58C70] rtl:translate-x-1/2"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* End Desktop Frosted Capsule Cluster */}
        <div className="hidden items-center gap-3 rounded-full border border-[#D8D0C5]/90 bg-[#F8F6F1]/80 px-3 py-1 backdrop-blur-md lg:flex">
          <LanguageToggle className="ps-1" />
          <a
            href={buildWhatsAppUrl({})}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#172B42] px-4 py-1.5 text-xs font-medium tracking-wide text-[#FFFFFF] whitespace-nowrap transition-colors duration-200 hover:bg-[#243D59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B42]"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t.nav.whatsappCta}</span>
          </a>
        </div>

        {/* Minimal Mobile Controls (< lg) */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2 lg:hidden">
          <div className="flex items-center rounded-full border border-[#D8D0C5]/90 bg-[#F8F6F1]/80 px-2 py-1 backdrop-blur-md sm:px-2.5 sm:py-1.5">
            <LanguageToggle />
          </div>
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label={t.a11y.openMenu}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D8D0C5]/90 bg-[#F8F6F1]/80 text-[#172B42] backdrop-blur-md transition-colors hover:border-[#A58C70] hover:bg-[#E9DFD0]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#172B42] sm:h-9 sm:w-9"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <MobileNavDrawer
        isOpen={menuOpen}
        onClose={handleClose}
        navItems={navItems}
        pathname={pathname}
      />
    </header>
  );
}
