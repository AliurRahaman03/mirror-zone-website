import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ar } from '@/lib/i18n/ar';
import { en } from '@/lib/i18n/en';

const ROOT = process.cwd();

function isValidWebp(buffer: Buffer): boolean {
  return (
    buffer.length >= 12 &&
    buffer[0] === 0x52 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x46 &&
    buffer[8] === 0x57 &&
    buffer[9] === 0x45 &&
    buffer[10] === 0x42 &&
    buffer[11] === 0x50
  );
}

describe('HeroSplit 3-slide architectural carousel', () => {
  it('provides three valid WebP hero slide assets under public/images/hero/', () => {
    for (const file of ['slide-1.webp', 'slide-2.webp', 'slide-3.webp']) {
      const fullPath = path.join(ROOT, 'public/images/hero', file);
      expect(fs.existsSync(fullPath), `${file} must exist`).toBe(true);
      const bytes = fs.readFileSync(fullPath);
      expect(isValidWebp(bytes), `${file} must be a valid WebP binary`).toBe(true);
      expect(bytes.length, `${file} must not be empty`).toBeGreaterThan(10_000);
    }
  });

  it('preserves exact Section 7 copy and style-only captions without pricing or claims', () => {
    expect(en.home.heroEyebrow).toBe('BESPOKE MIRROR COLLECTION');
    expect(en.home.heroHeading).toBe('Reflect Your Style. Define Your Space.');
    expect(en.home.heroSupporting).toBe('Beautifully Crafted. Exclusively Yours.');
    expect(en.home.heroPrimaryCta).toBe('Explore Collection');
    expect(en.home.heroSecondaryCta).toBe('Customise Your Mirror');
    expect(en.home.heroMicrocopy).toBe('DESIGNED FOR YOUR SPACE · MADE TO YOUR VISION');

    const captions = [
      en.home.heroSlide1Caption,
      en.home.heroSlide2Caption,
      en.home.heroSlide3Caption,
      ar.home.heroSlide1Caption,
      ar.home.heroSlide2Caption,
      ar.home.heroSlide3Caption,
    ];
    for (const caption of captions) {
      expect(caption.trim().length).toBeGreaterThan(0);
      expect(caption).not.toMatch(/\b(price|aed|usd|cm|mm|in|warranty|free|rating)\b|\$/i);
    }
  });

  it('wires accessibility, 700ms crossfade, 5.5s auto-advance, reduced motion, RTL rotation, keyboard, and swipe', () => {
    const src = fs.readFileSync(
      path.join(ROOT, 'src/components/home/HeroSplit.tsx'),
      'utf8',
    );
    expect(src).toContain('aria-roledescription="carousel"');
    expect(src).toContain('duration-700');
    expect(src).toContain('ease-out');
    expect(src).toContain('motion-reduce:transition-none');
    expect(src).toContain('5500');
    expect(src).toContain('prefers-reduced-motion: reduce');
    expect(src).toContain('rtl:rotate-180');
    expect(src).toContain('ArrowLeft');
    expect(src).toContain('ArrowRight');
    expect(src).toContain('onTouchStart');
    expect(src).toContain('onTouchEnd');
    expect(src).toContain('/images/hero/slide-1.webp');
    expect(src).toContain('/images/hero/slide-2.webp');
    expect(src).toContain('/images/hero/slide-3.webp');
    // Seamless full-bleed top alignment with transparent header clearance
    expect(src).toContain('min-h-[100svh]');
    expect(src).toContain('lg:h-[100svh] lg:min-h-[573px] lg:max-h-[753px]');
    expect(src).toContain('pt-[92px]');
    expect(src).toContain('lg:pt-[88px]');
    expect(src).toContain('from-[#F8F6F1]/75 via-[#F8F6F1]/35 to-transparent');
    expect(src).toContain('from-[#E9DFD0]/92 via-[#E9DFD0]/75 to-[#E9DFD0]/25 lg:hidden');
    expect(src).toContain('hidden flex-col items-start gap-3');
    expect(src).toContain('lg:flex');
    expect(src).toContain('lg:block');
  });

  it('uses seamless transparent fixed header with frosted scrolled/inner state and arched BrandMark', () => {
    const header = fs.readFileSync(
      path.join(ROOT, 'src/components/layout/SiteHeader.tsx'),
      'utf8',
    );
    const mainFrame = fs.readFileSync(
      path.join(ROOT, 'src/components/layout/MainContent.tsx'),
      'utf8',
    );
    expect(header).toContain('fixed inset-x-0 top-0 z-50 h-[73px]');
    expect(header).toContain('border-b border-[#A58C70]/35 bg-transparent');
    expect(header).toContain('bg-[#F8F6F1]/92 backdrop-blur-md');
    expect(header).toContain('BrandMark');
    expect(header).toContain('rounded-full bg-[#A58C70]');
    expect(header).toContain('https://wa.me/971528478251'.replace('https://wa.me/971528478251', 'buildWhatsAppUrl'));
    expect(mainFrame).toContain('pt-[73px]');
  });
});
