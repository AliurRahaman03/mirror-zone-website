import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function listSourceFiles(dir: string): string[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listSourceFiles(rel));
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      out.push(rel);
    }
  }
  return out;
}

describe('repository-wide security & secret hygiene audit', () => {
  it('never references SUPABASE_SERVICE_ROLE_KEY inside Client Components or browser helpers', () => {
    const files = [...listSourceFiles('src/components'), 'src/lib/supabase/browser.ts'];
    for (const file of files) {
      const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(content, `${file} must never reference service-role key`).not.toContain(
        'SUPABASE_SERVICE_ROLE_KEY',
      );
    }
  });

  it('guards src/lib/supabase/server.ts with import server-only', () => {
    const content = fs.readFileSync(
      path.join(ROOT, 'src/lib/supabase/server.ts'),
      'utf8',
    );
    expect(content).toMatch(/import\s+['"]server-only['"];/);
  });

  it('contains no console.log/error/warn calls inside API route handlers', () => {
    for (const file of listSourceFiles('src/app/api')) {
      const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
      expect(content, `${file} must not log request/PII data`).not.toMatch(
        /\bconsole\.(log|info|warn|error|debug)\s*\(/,
      );
    }
  });

  it('contains no e-commerce routes (/cart, /checkout, /payment, /pricing, /orders)', () => {
    const appRoutes = listSourceFiles('src/app');
    for (const route of appRoutes) {
      expect(route).not.toMatch(/[\\/](cart|checkout|payment|payments|pricing|orders|calculator)[\\/]/i);
    }
  });
});
