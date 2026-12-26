/**
 * Input validation + grounding rules (Phase 4).
 * Ported from the tested Python prototype (../src/copilot_engine.py).
 *
 * Core guardrail: owners, deadlines, decisions and commitments are NEVER
 * invented. Missing values use NOT_SPECIFIED and are flagged for a human.
 */
import type { AiModuleId, AiResult } from './types';

export const NOT_SPECIFIED = 'Not specified - needs confirmation';
export const MIN_INPUT_CHARS = 30;

/** Words that look like names at line start but are never task owners. */
export const OWNER_STOPWORDS = new Set([
  'the', 'we', 'it', 'this', 'team', 'all', 'note', 'action', 'decision',
  'subject', 'regards', 'dear', 'pending', 'completed', 'summary', 'update',
  // Pronouns are not people — "Someone should book…" is unassigned, not owned.
  'someone', 'anyone', 'everyone', 'nobody', 'somebody', 'anybody',
]);

export function invalidInputResult(
  module: AiModuleId,
  summary: string,
  guidance: string,
): AiResult {
  return {
    module,
    mode: 'demo',
    status: 'invalid_input',
    summary,
    sections: [{ title: 'Input needed', items: [guidance] }],
    missingInformation: [guidance],
    markdown: `## Input needed\n\n${guidance}`,
    structured: {},
  };
}

/** Returns an invalid_input result, or null if the input is usable. */
export function validateInput(
  text: string | null | undefined,
  module: AiModuleId,
  minChars: number = MIN_INPUT_CHARS,
): AiResult | null {
  if (text == null || !String(text).trim()) {
    return invalidInputResult(
      module,
      'No input provided.',
      'Input text is empty. Paste the office text to analyse.',
    );
  }
  if (String(text).trim().length < minChars) {
    return invalidInputResult(
      module,
      'Input too short to analyse reliably.',
      `Input is under ${minChars} characters. Provide the full notes/email/update so owners, deadlines and decisions are not guessed.`,
    );
  }
  return null;
}

/**
 * Output sanity check, applied to every result (demo and live):
 * - summary/sections present on ok results
 * - missing-information list always exists (may be empty = none)
 * - no owner/deadline cell is blank (blanks become NOT_SPECIFIED upstream)
 * Returns a list of problems; empty list means the result is sane.
 */
export function checkResultSanity(result: AiResult): string[] {
  const problems: string[] = [];
  if (result.status === 'ok') {
    if (!result.summary.trim()) problems.push('Summary is empty.');
    if (result.sections.length === 0) problems.push('No output sections.');
    for (const section of result.sections) {
      for (const row of section.table?.rows ?? []) {
        if (row.some((cell) => !String(cell).trim())) {
          problems.push(`Blank cell in table "${section.title}" — use "${NOT_SPECIFIED}".`);
        }
      }
    }
  }
  if (!Array.isArray(result.missingInformation)) {
    problems.push('missingInformation must always be a list.');
  }
  return problems;
}
