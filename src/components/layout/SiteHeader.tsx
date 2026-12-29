'use client';

import { useCallback, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, MessageCircle } from 'lucide-react';
import { LanguageToggle } from '@/components/layout/LanguageToggle';
import { MobileNavDrawer, type NavItem } from '@/components/layout/MobileNavDrawer';
import { ButtonLink } from '@/components/ui/Button';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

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
    <header className="sticky top-0 z-40 border-b border-mz-taupe/80 bg-mz-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-2.5 text-mz-navy transition-opacity hover:opacity-85"
        >
          <span
            className="inline-flex h-7 w-7 items-center justify-center border border-mz-bronze bg-mz-white text-[11px] font-medium tracking-widest text-mz-navy"
            aria-hidden="true"
          >
            MZ
          </span>
          <span className="font-display text-xl font-medium tracking-[0.06em] whitespace-nowrap sm:text-2xl">
            Mirror Zone
          </span>
        </Link>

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
                className={`relative py-1 text-sm whitespace-nowrap transition-colors duration-150 ${
                  active
                    ? 'font-medium text-mz-navy after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-mz-bronze'
                    : 'text-mz-charcoal/80 hover:text-mz-navy'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <LanguageToggle />
          <ButtonLink
            href={buildWhatsAppUrl({})}
            external
            variant="primary"
            size="sm"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.whatsappCta}</span>
          </ButtonLink>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <LanguageToggle />
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-expanded={menuOpen}
            aria-label={t.a11y.openMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-mz-taupe bg-mz-white text-mz-navy transition-colors hover:border-mz-bronze hover:bg-mz-beige/50"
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
