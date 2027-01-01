import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function walkTsxFiles(dir: string): string[] {
  const fullDir = path.join(ROOT, dir);
  if (!fs.existsSync(fullDir)) {
    return [];
  }
  const entries = fs.readdirSync(fullDir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTsxFiles(rel));
    } else if (entry.name.endsWith('.tsx') || entry.name.endsWith('.css')) {
      files.push(rel);
    }
  }
  return files;
}

// Match physical directional Tailwind utility classes and CSS properties.
const PHYSICAL_DIRECTIONAL_CLASS_REGEX =
  /\b(?:ml|mr|pl|pr|left|right|border-l|border-r|rounded-l|rounded-r|rounded-tl|rounded-tr|rounded-bl|rounded-br|space-x)-|\btext-(?:left|right)\b/;

const PHYSICAL_CSS_PROP_REGEX =
  /\b(?:margin-left|margin-right|padding-left|padding-right|border-left|border-right)\s*:/;

const FORBIDDEN_ECOMMERCE_REGEX =
  /\b(price|pricing|aed|usd|dirham|cart|checkout|payment|calculator|add to cart)\b|\$\s*\d/i;

describe('design system logical CSS & business compliance', () => {
  it('uses ONLY logical CSS properties across all components and app stylesheets', () => {
    const files = [...walkTsxFiles('src/components'), 'src/app/globals.css'];
    expect(files.length).toBeGreaterThan(5);

    for (const file of files) {
      const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(content, `${file} contains physical directional Tailwind utility`).not.toMatch(
        PHYSICAL_DIRECTIONAL_CLASS_REGEX,
      );
      expect(content, `${file} contains physical directional CSS property`).not.toMatch(
        PHYSICAL_CSS_PROP_REGEX,
      );
    }
  });

  it('uses exact Mirror Emirates brand hex tokens in globals.css and Noto Sans Arabic font in layout.tsx', () => {
    const css = fs.readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8').toLowerCase();
    for (const token of [
      '#172b42',
      '#e9dfd0',
      '#f8f6f1',
      '#a58c70',
      '#292724',
      '#d8d0c5',
      '#243d59',
      '#ffffff',
    ]) {
      expect(css).toContain(token);
    }

    const layout = fs.readFileSync(path.join(ROOT, 'src/app/layout.tsx'), 'utf8');
    expect(layout).toContain('Cormorant_Garamond');
    expect(layout).toContain('Inter');
    expect(layout).toContain('Noto_Sans_Arabic');
  });

  it('keeps UI components and translations completely free of pricing, cart, checkout, and invented social links', () => {
    const targets = [
      ...walkTsxFiles('src/components'),
      'src/lib/i18n/en.ts',
      'src/lib/i18n/ar.ts',
    ];

    for (const file of targets) {
      const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(content, `${file} must not include pricing or e-commerce copy`).not.toMatch(
        FORBIDDEN_ECOMMERCE_REGEX,
      );
      expect(content, `${file} must not invent social media links`).not.toMatch(
        /\b(instagram\.com|facebook\.com|tiktok\.com|twitter\.com|x\.com|linkedin\.com|youtube\.com)\b/i,
      );
    }
  });
});
