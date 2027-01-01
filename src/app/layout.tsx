import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Cormorant_Garamond, Inter, Noto_Sans_Arabic } from 'next/font/google';
import { MainContent } from '@/components/layout/MainContent';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SkipLink } from '@/components/layout/SkipLink';
import { LanguageProvider } from '@/lib/i18n/LanguageContext';
import {
  getLocaleDirection,
  LOCALE_COOKIE_NAME,
  normalizeLocale,
} from '@/lib/i18n/locale';
import {
  buildLocalBusinessJsonLd,
  getSiteUrl,
  serializeJsonLd,
} from '@/lib/seo';
import './globals.css';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant-garamond',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-sans-arabic',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: 'Mirror Emirates — Custom-Made Mirrors in Dubai | Dragon Mart 1',
    template: '%s',
  },
  description:
    'Custom-made decorative, LED, backlit, wavy, round, bathroom, salon, and commercial mirrors in Dubai. Visit Mirror Emirates, Shop No. FAD06, Dragon Mart 1, Near FB Gate.',
  keywords: [
    'Custom Mirrors Dubai',
    'Custom Made Mirrors UAE',
    'Decorative Mirrors Dubai',
    'Wall Mirrors Dubai',
    'Bathroom Mirrors Dubai',
    'Backlit Mirrors Dubai',
    'Round Mirrors Dubai',
    'Wavy Mirrors Dubai',
    'Salon Mirrors Dubai',
    'Mirror Installation Dubai',
    'Wholesale Mirrors Dubai',
    'Mirror Shop Dragon Mart',
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const initialLocale = normalizeLocale(cookieStore.get(LOCALE_COOKIE_NAME)?.value);
  const initialDir = getLocaleDirection(initialLocale);
  const jsonLd = buildLocalBusinessJsonLd();

  return (
    <html
      lang={initialLocale}
      dir={initialDir}
      className={`${cormorantGaramond.variable} ${inter.variable} ${notoSansArabic.variable}`}
    >
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
        <LanguageProvider initialLocale={initialLocale}>
          <SkipLink />
          <SiteHeader />
          <MainContent>{children}</MainContent>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
