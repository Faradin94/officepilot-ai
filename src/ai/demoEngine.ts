/**
 * OfficePilot AI — Demo Mode engine (Phase 4).
 *
 * Faithful TypeScript port of the tested Python prototype
 * (../src/copilot_engine.py, 10/10 test cases). Deterministic, on-device,
 * no network, no React Native imports — pure functions, Node-testable.
 *
 * Honesty: this is a rule-based extraction engine, NOT a live LLM.
 * Every result is labelled mode:'demo' and the UI badges it as
 * "simulated AI output". Live AI runs server-side (liveClient.ts).
 *
 * Guardrails: input validation, owners/deadlines never invented
 * (NOT_SPECIFIED + flagged), source line kept as evidence per item.
 */
import type { AiResult, AiSection, RiskItem, TaskItem } from './types';
import { NOT_SPECIFIED, OWNER_STOPWORDS, validateInput } from './validation';

export { NOT_SPECIFIED };

const DATE_PATTERN =
  /\b(\d{1,2}[-/ ](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[-/ ]\d{2,4}|\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2}(?:st|nd|rd|th)?(?:,? \d{4})?|(?:by |before |on )?(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)|tomorrow|today|end of day|EOD|end of week|EOW)\b/i;

// "Priya will prepare...", "Rahul to send...", "Action: Anita - update..."
const OWNER_PATTERNS = [
  /^\s*(?:action(?: item)?\s*[:\-]\s*)?([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s+(?:will|to|should|must|needs to|is to)\s+(.+)$/,
  /^\s*(?:action(?: item)?\s*[:\-]\s*)([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s*[-:]\s*(.+)$/,
  /^\s*[-*•]?\s*([A-Z][a-z]+(?: [A-Z][a-z]+)?)\s*[-:]\s*(.+)$/,
];

const DECISION_KEYWORDS = ['decided', 'agreed', 'approved', 'finalised', 'finalized',
  'confirmed that', 'decision:', 'resolved', 'go ahead'];
const URGENT_KEYWORDS = ['urgent', 'asap', 'immediately', 'priority', 'critical',
  'by eod', 'today itself', 'escalat', 'overdue'];
const INSTRUCTION_KEYWORDS = ['please', 'kindly', 'ensure', 'make sure', 'submit',
  'send', 'share', 'update', 'prepare', 'confirm', 'review'];
const COMPLETED_KEYWORDS = ['completed', 'done', 'finished', 'submitted', 'sent',
  'approved', 'closed', 'delivered', 'resolved'];
const PENDING_KEYWORDS = ['pending', 'in progress', 'ongoing', 'working on',
  'yet to', 'to be done', 'started'];
const DELAY_KEYWORDS = ['delayed', 'delay', 'blocked', 'waiting', 'overdue',
  'stuck', 'on hold', 'dependency', 'not received', 'pending approval'];

const hasAny = (text: string, keywords: string[]) =>
  keywords.some((k) => text.toLowerCase().includes(k));

function lines(text: string): string[] {
  return String(text)
    .split(/\r?\n/)
    .map((ln) => ln.replace(/^[\s\-*•\t]+|[\s\-*•\t]+$/g, ''))
    .filter((ln) => ln.trim().length > 0);
}

function sentences(text: string): string[] {
  const flat = String(text).split(/\s+/).join(' ');
  return flat.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 3);
}

function findDeadline(text: string): string {
  const m = DATE_PATTERN.exec(text);
  return m ? m[1].trim() : NOT_SPECIFIED;
}

function extractTask(line: string): TaskItem | null {
  for (const pat of OWNER_PATTERNS) {
    const m = pat.exec(line);
    if (m) {
      const owner = m[1].trim();
      const task = m[2].trim().replace(/\.+$/, '');
      if (OWNER_STOPWORDS.has(owner.toLowerCase())) continue;
      return {
        task: task.charAt(0).toUpperCase() + task.slice(1),
        owner,
        deadline: findDeadline(line),
        source: line,
      };
    }
  }
  return null;
}

function taskTable(tasks: TaskItem[], withStatus = false): AiSection {
  return {
    title: withStatus ? 'Task Tracking Table' : 'Action Items',
    items: tasks.length === 0 ? ['No tasks with a named owner were found in the input.'] : undefined,
    table: tasks.length
      ? {
          headers: withStatus ? ['#', 'Task', 'Owner', 'Deadline', 'Status'] : ['#', 'Task', 'Owner', 'Deadline'],
          rows: tasks.map((t, i) =>
            withStatus
              ? [String(i + 1), t.task, t.owner, t.deadline, t.status ?? '']
              : [String(i + 1), t.task, t.owner, t.deadline],
          ),
        }
      : undefined,
  };
}

function tableMarkdown(section: AiSection): string {
  if (!section.table) return (section.items ?? []).map((i) => `- ${i}`).join('\n') || '_None._';
  const { headers, rows } = section.table;
  return [
    `| ${headers.join(' | ')} |`,
    `|${headers.map(() => '---').join('|')}|`,
    ...rows.map((r) => `| ${r.join(' | ')} |`),
  ].join('\n');
}

function sectionsMarkdown(sections: AiSection[]): string {
  return sections
    .map((s) => {
      const body = s.block
        ? '```\n' + s.block + '\n```'
        : s.table
          ? tableMarkdown(s)
          : (s.items ?? []).length
            ? (s.items ?? []).map((i) => `- ${i}`).join('\n')
            : '_None._';
      return `## ${s.title}\n${body}`;
    })
    .join('\n\n');
}

function result(
  module: AiResult['module'],
  summary: string,
  sections: AiSection[],
  missingInformation: string[],
  structured: Record<string, unknown>,
): AiResult {
  const missingSection: AiSection = {
    title: 'Missing Information (needs confirmation)',
    items: missingInformation.length ? missingInformation : ['None.'],
  };
  const all = [...sections, missingSection];
  return {
    module, mode: 'demo', status: 'ok', summary,
    sections: all, missingInformation,
    markdown: sectionsMarkdown(all), structured,
  };
}

// ---------------------------------------------------------------------------
// Module 1 — Meeting Intelligence
// ---------------------------------------------------------------------------
export function meetingNotesAnalyzer(notes: string): AiResult {
  const bad = validateInput(notes, 'meeting_notes_analyzer');
  if (bad) return bad;
  const lineList = lines(notes);
  const sentenceList = sentences(notes);
  const decisions = sentenceList.filter((s) => hasAny(s, DECISION_KEYWORDS));
  const tasks: TaskItem[] = [];
  const unassigned: string[] = [];
  const seen = new Set<string>();
  // Scan both lines and sentences: notes arrive as bullet lists AND paragraphs.
  for (const ln of [...lineList, ...sentenceList]) {
    const t = extractTask(ln);
    if (t && !seen.has(`${t.owner}|${t.task}`)) {
      seen.add(`${t.owner}|${t.task}`);
      tasks.push(t);
    } else if (
      sentenceList.includes(ln) &&
      hasAny(ln, ['action:', 'follow up', 'follow-up', 'to be done']) &&
      !unassigned.includes(ln)
    ) {
      unassigned.push(ln);
    }
  }
  const missing: string[] = [];
  for (const t of tasks) {
    if (t.deadline === NOT_SPECIFIED) {
      missing.push(`Deadline missing for task owned by ${t.owner}: "${t.task}"`);
    }
  }
  for (const u of unassigned) missing.push(`Action mentioned without a named owner: "${u}"`);
  if (decisions.length === 0) {
    missing.push('No explicit decision recorded - confirm whether any decision was taken.');
  }
  const summary = sentenceList[0] ?? '';
  return result(
    'meeting_notes_analyzer',
    summary,
    [
      { title: 'Meeting Summary', items: [summary || 'No summary could be derived.'] },
      { title: 'Decisions (confirmed in notes)', items: decisions.length ? decisions : ['None recorded.'] },
      taskTable(tasks),
    ],
    missing,
    { decisions, actionItems: tasks, unassignedActions: unassigned },
  );
}

// ---------------------------------------------------------------------------
// Module 2 — Email Intelligence
// ---------------------------------------------------------------------------
export function emailIntelligence(email: string, replyTone = 'professional'): AiResult {
  const bad = validateInput(email, 'email_intelligence');
  if (bad) return bad;
  const sentenceList = sentences(email);
  const urgent = sentenceList.filter((s) => hasAny(s, URGENT_KEYWORDS));
  const instructions = sentenceList.filter(
    (s) => hasAny(s, INSTRUCTION_KEYWORDS) && !urgent.includes(s),
  );
  const deadline = findDeadline(email);
  const summary = sentenceList.slice(0, 2).join(' ');
  const missing: string[] = [];
  if (deadline === NOT_SPECIFIED && (urgent.length || instructions.length)) {
    missing.push('No deadline stated in the email - confirm the expected date before committing.');
  }
  const asks = [...urgent, ...instructions].slice(0, 5);
  const reply =
    'Subject: Re: [Original subject]\n\nDear [Sender name],\n\n' +
    'Thank you for your email. I have noted the points mentioned' +
    (urgent.length ? ' and understand this is urgent' : '') + '.\n' +
    (asks.length ? asks.map((i) => `- ${i}`).join('\n') + '\n' : '') +
    '\nI will update you by [confirm date before sending]. ' +
    'Please let me know if anything else is required from my side.\n\n' +
    'Regards,\n[Your name]\n[Your role / team]';
  return result(
    'email_intelligence',
    summary,
    [
      { title: 'Email Summary', items: [summary] },
      { title: 'Urgent Requests', items: urgent.length ? urgent : ['None detected.'] },
      { title: 'Instructions / Asks', items: instructions.length ? instructions : ['None detected.'] },
      { title: 'Deadline Mentioned', items: [deadline] },
      { title: 'Suggested Reply (review placeholders before sending)', block: reply },
    ],
    missing,
    { urgentRequests: urgent, instructions, deadline, suggestedReply: reply, replyTone },
  );
}

// ---------------------------------------------------------------------------
// Module 3 — Smart Task Manager (extraction)
// ---------------------------------------------------------------------------
export function taskManagementAssistant(instructions: string): AiResult {
  const bad = validateInput(instructions, 'task_management_assistant');
  if (bad) return bad;
  const tasks: TaskItem[] = [];
  const flagged: TaskItem[] = [];
  for (const ln of lines(instructions)) {
    const t = extractTask(ln);
    if (t) {
      t.status = t.deadline !== NOT_SPECIFIED ? 'Ready' : 'Missing deadline';
      tasks.push(t);
    } else if (ln.length > 12) {
      flagged.push({
        task: ln, owner: NOT_SPECIFIED, deadline: findDeadline(ln),
        status: 'Missing owner', source: ln,
      });
    }
  }
  const missing: string[] = [];
  for (const t of tasks) {
    if (t.deadline === NOT_SPECIFIED) missing.push(`"${t.task}" (${t.owner}) has no deadline.`);
  }
  for (const fItem of flagged) missing.push(`"${fItem.task}" has no named owner.`);
  const all = [...tasks, ...flagged];
  return result(
    'task_management_assistant',
    `${tasks.length} assigned task(s), ${flagged.length} unassigned item(s).`,
    [all.length ? taskTable(all, true) : { title: 'Task Tracking Table', items: ['No tasks found.'] }],
    missing,
    { tasks, unassigned: flagged },
  );
}

// ---------------------------------------------------------------------------
// Module 4 — Daily Report Generator
// ---------------------------------------------------------------------------
export function dailyReportGenerator(
  update: string,
  reportDate: string = NOT_SPECIFIED,
  author: string = NOT_SPECIFIED,
): AiResult {
  const bad = validateInput(update, 'daily_report_generator');
  if (bad) return bad;
  const completed: string[] = [];
  const pending: string[] = [];
  const delayed: string[] = [];
  const other: string[] = [];
  for (const ln of lines(update)) {
    if (hasAny(ln, DELAY_KEYWORDS)) delayed.push(ln);
    else if (hasAny(ln, COMPLETED_KEYWORDS)) completed.push(ln);
    else if (hasAny(ln, PENDING_KEYWORDS)) pending.push(ln);
    else other.push(ln);
  }
  const missing: string[] = [];
  if (reportDate === NOT_SPECIFIED) missing.push('Report date not provided - add it before circulating.');
  if (author === NOT_SPECIFIED) missing.push('Report author/team not provided.');
  if (other.length) {
    missing.push(`${other.length} line(s) could not be classified as completed/pending/delayed - review manually.`);
  }
  const mgmt = `${completed.length} item(s) completed, ${pending.length} in progress, ${delayed.length} delayed/blocked and needing attention.`;
  const block = (title: string, items: string[]): AiSection => ({
    title, items: items.length ? items : ['None reported.'],
  });
  const sections: AiSection[] = [
    { title: 'Daily Progress Report', items: [`Date: ${reportDate}`, `Prepared by: ${author}`] },
    block('Completed', completed),
    block('In Progress / Pending', pending),
    block('Delayed / Blocked (attention needed)', delayed),
    { title: 'Management Summary', items: [mgmt] },
  ];
  return result('daily_report_generator', mgmt, sections, missing,
    { completed, pending, delayed, unclassified: other });
}

// ---------------------------------------------------------------------------
// Module 5 — Risk Intelligence
// ---------------------------------------------------------------------------
export function riskFollowupAssistant(update: string): AiResult {
  const bad = validateInput(update, 'risk_followup_assistant');
  if (bad) return bad;
  const risks: RiskItem[] = [];
  for (const ln of lines(update)) {
    const hits = DELAY_KEYWORDS.filter((k) => ln.toLowerCase().includes(k));
    if (hits.length) {
      const level: RiskItem['riskLevel'] = hasAny(ln, ['overdue', 'blocked', 'escalat', 'critical'])
        ? 'High' : 'Medium';
      const t = extractTask(ln);
      risks.push({
        issue: ln, signals: hits, riskLevel: level,
        owner: t ? t.owner : NOT_SPECIFIED, deadline: findDeadline(ln),
      });
    }
  }
  const missing = risks
    .filter((r) => r.owner === NOT_SPECIFIED)
    .map((r) => `Owner not named for risk: "${r.issue}"`);
  const followups = risks.map((r) => {
    const who = r.owner !== NOT_SPECIFIED ? r.owner : '[Owner name]';
    return `Hi ${who}, following up on: "${r.issue}". Could you please share the current status and the expected completion date? If there is a blocker, please highlight it so it can be escalated in time. Thank you.`;
  });
  const high = risks.filter((r) => r.riskLevel === 'High');
  return result(
    'risk_followup_assistant',
    `${risks.length} risk item(s) detected.`,
    [
      {
        title: 'Risks & Unresolved Issues',
        items: risks.length ? undefined : ['No delay/risk signals detected.'],
        table: risks.length
          ? {
              headers: ['#', 'Issue', 'Risk', 'Owner', 'Deadline'],
              rows: risks.map((r, i) => [String(i + 1), r.issue, r.riskLevel, r.owner, r.deadline]),
            }
          : undefined,
      },
      { title: 'Needs Management Attention', items: high.length ? high.map((r) => r.issue) : ['No high-risk items detected.'] },
      { title: 'Suggested Follow-up Messages', items: followups.length ? followups : ['None needed.'] },
    ],
    missing,
    { risks, followupMessages: followups },
  );
}

export const demoEngine = {
  meeting_notes_analyzer: meetingNotesAnalyzer,
  email_intelligence: emailIntelligence,
  task_management_assistant: taskManagementAssistant,
  daily_report_generator: dailyReportGenerator,
  risk_followup_assistant: riskFollowupAssistant,
} as const;
