import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

const FORBIDDEN_PATTERN =
  /\b(price|pricing|unit_price|cost|currency|subtotal|total_amount|cart|checkout|payment|stripe|moq|discount|order_total)\b/i;

function readRel(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), 'utf8');
}

function getAllMigrations(): { name: string; content: string }[] {
  const dir = path.join(ROOT, 'supabase/migrations');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((name) => ({ name, content: fs.readFileSync(path.join(dir, name), 'utf8') }));
}

describe('strict non-e-commerce and no-pricing compliance', () => {
  it('contains zero pricing, cart, checkout, or payment fields in TypeScript domain types', () => {
    const typeFiles = [
      'src/types/product.ts',
      'src/types/enquiry.ts',
      'src/types/database.ts',
    ];

    for (const file of typeFiles) {
      expect(readRel(file), `${file} must not define forbidden terms`).not.toMatch(
        FORBIDDEN_PATTERN,
      );
    }
  });

  it('contains zero pricing, cart, checkout, or payment columns in all SQL migrations and seed', () => {
    for (const migration of getAllMigrations()) {
      expect(migration.content, migration.name).not.toMatch(FORBIDDEN_PATTERN);
    }
    expect(readRel('supabase/seed.sql')).not.toMatch(FORBIDDEN_PATTERN);
  });
});

describe('Supabase schema security & RLS invariants', () => {
  it('enables RLS on products, enquiries, and enquiry_attachments', () => {
    const sql = readRel('supabase/migrations/0001_initial_schema.sql');

    expect(sql).toMatch(/ALTER TABLE\s+public\.products\s+ENABLE ROW LEVEL SECURITY/i);
    expect(sql).toMatch(/ALTER TABLE\s+public\.enquiries\s+ENABLE ROW LEVEL SECURITY/i);
    expect(sql).toMatch(
      /ALTER TABLE\s+public\.enquiry_attachments\s+ENABLE ROW LEVEL SECURITY/i,
    );
  });

  it('allows public SELECT on active products excluding supplier_reference', () => {
    const sql = readRel('supabase/migrations/0001_initial_schema.sql');

    expect(sql).toMatch(/REVOKE SELECT ON public\.products FROM anon, authenticated;/i);
    const grantMatch = sql.match(
      /GRANT SELECT \(([\s\S]*?)\) ON public\.products TO anon, authenticated;/i,
    );
    expect(grantMatch).not.toBeNull();
    expect(grantMatch?.[1] ?? '').not.toContain('supplier_reference');
    expect(sql).toMatch(/CREATE POLICY[\s\S]*?ON\s+public\.products[\s\S]*?USING\s*\(active = true\)/i);
  });

  it('allows constrained anonymous INSERT on enquiries/enquiry_attachments while strictly blocking SELECT, UPDATE, DELETE', () => {
    const m001 = readRel('supabase/migrations/0001_initial_schema.sql');
    const m002 = readRel('supabase/migrations/0002_rls_anon_insert_and_hardening.sql');
    const combined = `${m001}\n${m002}`;

    expect(combined).toMatch(
      /REVOKE ALL ON public\.enquiries, public\.enquiry_attachments FROM anon, authenticated;/i,
    );

    // Explicit constrained anon INSERT policies
    expect(m002).toMatch(/GRANT INSERT ON public\.enquiries TO anon;/i);
    expect(m002).toMatch(
      /CREATE POLICY[\s\S]*?ON\s+public\.enquiries\s+FOR\s+INSERT\s+TO\s+anon\s+WITH CHECK\s*\([\s\S]*status\s*=\s*'New'/i,
    );
    expect(m002).toMatch(/GRANT INSERT ON public\.enquiry_attachments TO anon;/i);
    expect(m002).toMatch(
      /CREATE POLICY[\s\S]*?ON\s+public\.enquiry_attachments\s+FOR\s+INSERT\s+TO\s+anon\s+WITH CHECK\s*\([\s\S]*5242880/i,
    );

    // Strictly NO SELECT, UPDATE, or DELETE policies for anon/public/authenticated
    expect(combined).not.toMatch(
      /CREATE POLICY[\s\S]*?ON\s+public\.(enquiries|enquiry_attachments)\s+FOR\s+(SELECT|UPDATE|DELETE)\s+TO\s+(anon|public|authenticated)/i,
    );
  });

  it('hardens set_updated_at search_path and custom dimension unit null invariant', () => {
    const m002 = readRel('supabase/migrations/0002_rls_anon_insert_and_hardening.sql');

    expect(m002).toMatch(/SET search_path\s*=\s*''/i);
    expect(m002).toMatch(
      /custom_width IS NULL AND custom_height IS NULL AND measurement_unit IS NULL/i,
    );
  });

  it('creates a private enquiry-references storage bucket with 5MB limit and image MIME whitelist', () => {
    const sql = readRel('supabase/migrations/0001_initial_schema.sql');

    expect(sql).toMatch(
      /VALUES\s*\(\s*'enquiry-references',\s*'enquiry-references',\s*false,\s*5242880,/is,
    );
    expect(sql).toContain("'image/jpeg'");
    expect(sql).toContain("'image/png'");
    expect(sql).toContain("'image/webp'");
  });

  it('preserves M0-M3 exact supplier sizes with NULL unit in seed.sql', () => {
    const seed = readRel('supabase/seed.sql');

    expect(seed).toContain("'M0'");
    expect(seed).toContain("'M1'");
    expect(seed).toContain("'M2'");
    expect(seed).toContain("'M3'");
    expect(seed).toContain('90 × 180');
    expect(seed).toContain('40 × 40');
    expect(seed).toContain('120 × 120');
    expect(seed).toContain('50 × 70');
    expect(seed).toContain('70 × 90');
    expect(seed).not.toMatch(/\b(40 × 40|50 × 70|90 × 180)\s*(cm|mm|in)\b/i);
  });
});
