/**
 * Shared AI types for OfficePilot AI (Phase 4).
 * One result shape for Demo Mode (on-device engine) and Live AI Mode
 * (server-side LLM via Supabase Edge Function), so screens never care
 * which engine produced the output — only the `mode` label differs.
 */

export type AiModuleId =
  | 'meeting_notes_analyzer'
  | 'email_intelligence'
  | 'task_management_assistant'
  | 'daily_report_generator'
  | 'risk_followup_assistant';

export type AiMode = 'demo' | 'live';
export type AiStatus = 'ok' | 'invalid_input' | 'error';

export type AiTable = {
  headers: string[];
  rows: string[][];
};

export type AiSection = {
  title: string;
  /** Bullet lines. Empty array renders an explicit "none" line in UI. */
  items?: string[];
  /** Optional structured table (action items, tasks, risks). */
  table?: AiTable;
  /** Optional preformatted block (e.g. email reply draft). */
  block?: string;
};

export type TaskItem = {
  task: string;
  owner: string;
  deadline: string;
  status?: string;
  /** Source line the item was extracted from (evidence link). */
  source: string;
};

export type RiskItem = {
  issue: string;
  signals: string[];
  riskLevel: 'High' | 'Medium';
  owner: string;
  deadline: string;
};

export type AiResult = {
  module: AiModuleId;
  mode: AiMode;
  status: AiStatus;
  summary: string;
  sections: AiSection[];
  /** Gaps a human must confirm. Never filled in by guessing. */
  missingInformation: string[];
  /** Full result as copy-ready Markdown. */
  markdown: string;
  /** Machine-readable detail (decisions, tasks, risks…) per module. */
  structured: Record<string, unknown>;
};

export type AiRunOptions = {
  mode?: AiMode;
  /** Email reply tone (email_intelligence). */
  replyTone?: 'professional' | 'friendly' | 'formal';
  /** Daily report metadata (daily_report_generator). */
  reportDate?: string;
  author?: string;
  /** Live mode: signed-in user's JWT, if available (Phase 5 auth). */
  accessToken?: string;
  timeoutMs?: number;
};
