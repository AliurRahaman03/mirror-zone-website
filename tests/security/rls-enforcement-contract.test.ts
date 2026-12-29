import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

function loadMigrations(): string {
  const dir = path.join(ROOT, 'supabase/migrations');
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort()
    .map((f) => fs.readFileSync(path.join(dir, f), 'utf8'))
    .join('\n\n');
}

describe('Supabase RLS enforcement & storage policy contract (static audit)', () => {
  const sql = loadMigrations();

  it('enables RLS on every created public table', () => {
    const createdTables = [...sql.matchAll(/CREATE TABLE IF NOT EXISTS public\.(\w+)/gi)].map(
      (m) => m[1],
    );
    expect(createdTables.length).toBeGreaterThanOrEqual(3);

    for (const table of createdTables) {
      expect(sql, `RLS must be enabled on public.${table}`).toMatch(
        new RegExp(`ALTER TABLE\\s+public\\.${table}\\s+ENABLE ROW LEVEL SECURITY`, 'i'),
      );
    }
  });

  it('never grants SELECT, UPDATE, DELETE, or ALL to anon or public on enquiries or enquiry_attachments', () => {
    expect(sql).not.toMatch(
      /GRANT\s+(ALL|SELECT|UPDATE|DELETE)\b[^;]*ON\s+(?:TABLE\s+)?public\.(enquiries|enquiry_attachments)\s+TO\s+(anon|public)\b/i,
    );
    expect(sql).not.toMatch(
      /CREATE POLICY[\s\S]*?ON\s+public\.(enquiries|enquiry_attachments)\s+FOR\s+(ALL|SELECT|UPDATE|DELETE)\s+TO\s+(anon|public|authenticated)\b/i,
    );
  });

  it('never exposes public read/list/delete policies on private storage.objects', () => {
    expect(sql).toMatch(/'enquiry-references',\s*'enquiry-references',\s*false/i);
    expect(sql).not.toMatch(/CREATE POLICY[\s\S]*?ON\s+storage\.objects/i);
  });

  it('enforces valid measurement units, positive integer quantities, and status enum via CHECK constraints', () => {
    expect(sql).toMatch(/measurement_unit IN \('cm', 'mm', 'in'\)/i);
    expect(sql).toMatch(/quantity >= 1 AND quantity <= 10000/i);
    expect(sql).toMatch(
      /status IN \('New', 'Contacted', 'In Progress', 'Quoted', 'Completed', 'Cancelled'\)/i,
    );
    expect(sql).toMatch(/file_size > 0 AND file_size <= 5242880/i);
  });
});
