/**
 * STATIC privacy checks (Phase 6).
 * These read the SQL + source files and assert the security posture on
 * paper. They do NOT replace a live RLS test against the owner's real
 * Supabase project (Phase 5 live connection still pending).
 */
import * as fs from 'fs';
import * as path from 'path';

const root = path.join(__dirname, '..');
const schema = fs.readFileSync(path.join(root, 'supabase/schema.sql'), 'utf8');
const rls = fs.readFileSync(path.join(root, 'supabase/rls_policies.sql'), 'utf8');

const TABLES = [
  'profiles',
  'tasks',
  'meetings',
  'meeting_action_items',
  'email_drafts',
  'reports',
  'ai_activity_history',
];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

describe('Database privacy (static SQL checks)', () => {
  it('schema creates all seven tables', () => {
    for (const t of TABLES) {
      expect(schema).toMatch(new RegExp(`create table if not exists public\\.${t}\\b`));
    }
  });

  it('Row Level Security is enabled on every table', () => {
    for (const t of TABLES) {
      expect(rls).toMatch(new RegExp(`alter table public\\.${t}\\s+enable row level security`));
    }
  });

  it('has at least 28 owner-only policies (4 per table)', () => {
    const policies = rls.match(/create policy/g) ?? [];
    expect(policies.length).toBeGreaterThanOrEqual(28);
  });

  it('every policy is authenticated + auth.uid() scoped, none permissive', () => {
    expect(rls).not.toMatch(/using\s*\(\s*true\s*\)/i);
    expect(rls).not.toMatch(/to\s+(anon|public)\b/i);
    const policyBlocks = rls.split(/create policy/).slice(1);
    for (const block of policyBlocks) {
      expect(block).toContain('to authenticated');
      expect(block).toContain('auth.uid()');
    }
  });
});

describe('App source secret hygiene (static checks)', () => {
  const srcFiles = walk(path.join(root, 'src')).filter((f) => /\.tsx?$/.test(f));
  const srcText = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

  it('contains no hardcoded LLM API key pattern', () => {
    expect(srcText).not.toMatch(/\bsk-[A-Za-z0-9_-]{20,}\b/);
  });

  it('never reads a service-role key in the app', () => {
    expect(srcText).not.toMatch(/SERVICE_ROLE/);
    expect(srcText).not.toMatch(/process\.env\.[A-Z_]*SECRET/);
  });
});
