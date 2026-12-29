'use client';

import Link from 'next/link';
import { MapPin, MessageCircle, Phone, User } from 'lucide-react';
import { BUSINESS_INFO } from '@/lib/constants/business';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { buildWhatsAppUrl } from '@/lib/whatsapp';

export function SiteFooter() {
  const { t } = useLanguage();

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/collections', label: t.nav.collections },
    { href: '/quote', label: t.nav.quote },
    { href: '/showroom', label: t.nav.showroom },
    { href: '/contact', label: t.nav.contact },
  ];

  const collectionLinks = [
    { href: '/collections?category=Wavy', label: t.footer.catWavy },
    { href: '/collections?category=Round', label: t.footer.catRound },
    { href: '/collections?category=LED', label: t.footer.catBacklit },
    { href: '/collections?category=Window', label: t.footer.catWindow },
    { href: '/collections?category=Framed', label: t.footer.catFramed },
    { href: '/collections?category=Frameless', label: t.footer.catFrameless },
    { href: '/collections?category=Decorative', label: t.footer.catDecorative },
    { href: '/collections?category=Bathroom', label: t.footer.catBathroom },
  ];

  return (
    <footer className="border-t border-mz-bronze/35 bg-mz-navy text-mz-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="text-start">
            <div className="inline-flex items-center gap-2.5">
              <span
                className="inline-flex h-7 w-7 items-center justify-center border border-mz-bronze text-[11px] font-medium tracking-widest text-mz-ivory"
                aria-hidden="true"
              >
                MZ
              </span>
              <span className="font-display text-2xl font-medium tracking-[0.06em] text-mz-white">
                {BUSINESS_INFO.name}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-mz-ivory/75">
              {t.footer.description}
            </p>
          </div>

          <div className="text-start">
            <h2 className="text-xs font-medium tracking-[0.16em] text-mz-bronze uppercase">
              {t.footer.navigationHeading}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-mz-ivory/80 transition-colors hover:text-mz-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-start">
            <h2 className="text-xs font-medium tracking-[0.16em] text-mz-bronze uppercase">
              {t.footer.collectionsHeading}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-1">
              {collectionLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-mz-ivory/80 transition-colors hover:text-mz-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-start">
            <h2 className="text-xs font-medium tracking-[0.16em] text-mz-bronze uppercase">
              {t.footer.showroomHeading}
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm text-mz-ivory/85">
              <li className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
                <span>
                  <span className="block text-xs text-mz-ivory/60">
                    {t.footer.contactPersonLabel}
                  </span>
                  <span className="mz-ltr-inline">{BUSINESS_INFO.contactPerson}</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
                <span>
                  <span className="block">
                    {t.footer.shopLabel}{' '}
                    <span className="mz-ltr-inline font-medium text-mz-white">
                      {BUSINESS_INFO.shopNumber}
                    </span>
                  </span>
                  <span className="mz-ltr-inline block">{BUSINESS_INFO.locationLine1}</span>
                  <span className="block">{BUSINESS_INFO.locationLine2}</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-mz-bronze" aria-hidden="true" />
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="mz-ltr-inline text-mz-white underline-offset-4 hover:underline"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl({})}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-2 rounded-sm border border-mz-bronze px-4 py-2 text-xs font-medium tracking-wide text-mz-white transition-colors hover:bg-mz-navy-hover"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-mz-bronze" aria-hidden="true" />
                  <span>{t.footer.whatsappLink}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-mz-ivory/15 pt-6 text-xs text-mz-ivory/65 sm:flex-row sm:items-center">
          <p>{t.footer.copyright}</p>
          <p className="mz-ltr-inline">{BUSINESS_INFO.fullAddress}</p>
        </div>
      </div>
    </footer>
  );
}
