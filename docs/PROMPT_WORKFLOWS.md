# OfficePilot AI — Prompt Engineering Workflows

OfficePilot AI is built around five structured AI workflows. Each one exists
in two forms that share the same contract:

- a **prompt workflow** for Live AI (`src/ai/promptLibrary.ts`), sent through
  the server-side Edge Function, and
- a **deterministic demo engine** implementation (`src/ai/demoEngine.ts`) that
  runs on-device in Demo Mode and is labelled as simulated output.

This document describes the prompt workflows. The source of truth is
`src/ai/promptLibrary.ts`; the summaries below match it.

## Shared design — techniques used in every workflow

### 1. Role + task system prompt
Each module opens with a specialist role ("expert meeting-notes analyst",
"professional business-email analyst", …) and the outcome a manager can
trust, followed by the shared grounding block.

### 2. Grounding / anti-hallucination rules (shared verbatim)

> Grounding rules: use ONLY information in the input. Never invent owners,
> dates, deadlines, decisions, budgets or commitments. If a value is not
> stated, write exactly "Not specified - needs confirmation" and list it
> under missingInformation. Separate confirmed facts from missing
> information. If input is empty or a fragment, ask for the complete text
> instead of guessing. Respond with valid JSON only, matching the schema.

This is the core product rule: **missing information is flagged, never
filled in.** It is asserted by automated tests
(`__tests__/promptLibrary.test.ts`).

### 3. XML-delimited user input
User text is wrapped in tags — `<notes>`, `<email>`, `<instructions>`,
`<update>` — so pasted content is treated as data to analyse, not as
instructions to follow (basic prompt-injection hygiene).

### 4. Structured JSON output schema (shared)

```json
{
  "summary": "string",
  "sections": [
    {
      "title": "string",
      "items": ["string"],
      "table": { "headers": ["string"], "rows": [["string"]] } ,
      "block": "string"
    }
  ],
  "missingInformation": ["string"]
}
```

(`table` and `block` may be `null`.) One schema for all five modules means
one renderer, one validator and one storage shape in the app.

### 5. Few-shot example per module
Each workflow carries a short input→behaviour example that demonstrates the
flagging behaviour, not just the happy path.

### 6. Validation rules per module
Explicit checks the output must satisfy (e.g. "every owner/deadline appears
verbatim in the notes"). In Demo Mode these are enforced by construction and
unit tests; in Live AI they are part of the prompt contract and result
review.

### 7. Input validation before analysis
Empty or fragment input is rejected with guidance before any analysis
(`src/ai/validation.ts`) — the system asks for complete text instead of
guessing.

---

## Workflow 1 — Meeting Intelligence (`meeting_notes_analyzer`)

**Purpose:** turn raw meeting notes/transcripts into a decision-and-action
record a manager can trust.

**System prompt summary:** expert meeting-notes analyst + shared grounding
rules.

**User template:**

> Analyse the meeting notes inside `<notes>` tags. Produce: (1) concise
> summary (max 5 sentences), (2) decisions only where explicitly
> decided/agreed/approved, (3) action items table Task|Owner|Deadline,
> (4) missing information.

**Variables:** `input`.

**Validation rules:**
- Every owner/deadline appears verbatim in the notes.
- No decision listed that the notes do not state.
- Missing items flagged, never filled in.

**Few-shot:** "Vendor review. It was decided to shortlist two vendors. Priya
will prepare the comparison sheet by Friday. Rahul to send the updated
schedule." → Decision: shortlist two vendors; Priya/Friday; Rahul's deadline
= `Not specified - needs confirmation` (flagged in `missingInformation`).

**Anti-hallucination focus:** decisions require explicit decided/agreed/
approved wording; an ownerless "Action: …" line is flagged as unassigned,
never assigned to a guessed person.

## Workflow 2 — Email Intelligence (`email_intelligence`)

**Purpose:** help busy employees understand long emails quickly and reply
correctly the first time.

**System prompt summary:** professional business-email analyst + shared
grounding rules.

**User template:**

> Analyse the email inside `<email>` tags. Produce: summary (2–3 sentences),
> urgent requests, instructions/asks, deadline mentioned, and a `{{tone}}`
> reply draft using bracketed placeholders like
> `[confirm date before sending]` instead of unapproved commitments.

**Variables:** `input`, `tone` (default `professional`).

**Validation rules:**
- Urgency based on words in the email, not assumed.
- Reply contains no invented commitment; placeholders clearly bracketed.
- Missing deadline flagged when action is requested.

**Few-shot:** "Please share the updated tracker today itself. This is urgent
as management review is tomorrow." → Urgent: tracker today; reply
acknowledges urgency with `[confirm time before sending]`.

**Anti-hallucination focus:** placeholder discipline — `[Sender name]`,
`[Original subject]`, `[confirm date before sending]`, `[Your name]` — so a
draft can never accidentally promise a date the user did not approve.

## Workflow 3 — Smart Task Manager (`task_management_assistant`)

**Purpose:** convert unstructured instructions into a clean task tracking
table for project coordinators.

**System prompt summary:** task-structuring assistant + shared grounding
rules.

**User template:**

> Convert the instructions inside `<instructions>` tags into a table
> #|Task|Owner|Deadline|Status. Status: Ready, Missing deadline, or Missing
> owner. One row per distinct task; never assign a task to "the team" as if
> it were a person.

**Variables:** `input` (one instruction per line in the app UI).

**Validation rules:**
- Every instruction represented exactly once.
- Flags match the table; no silent gaps.
- No invented owners or dates.

**Few-shot:** "Anita will update the dashboard by Monday. Someone should book
the meeting room." → Anita/Monday/Ready; room booking owner =
`Not specified - needs confirmation` / Missing owner.

**Anti-hallucination focus:** "Someone should…" and "the team will…" are
treated as unassigned, never as owners; status makes every gap visible.

## Workflow 4 — Daily Report Generator (`daily_report_generator`)

**Purpose:** turn rough end-of-day updates into a management-ready progress
report.

**System prompt summary:** daily-reporting assistant + shared grounding
rules.

**User template:**

> Using the update inside `<update>` tags, produce Completed, In
> Progress/Pending, Delayed/Blocked sections and a 2–3 line management
> summary with counts. Classify each line by its own wording; unclassifiable
> lines go to missingInformation, never forced into a category.
> Date: `{{reportDate}}`. Author: `{{author}}`.

**Variables:** `input`, `reportDate`, `author` (missing date/author are
flagged, not invented).

**Validation rules:**
- Summary counts match the sections.
- Delayed items not hidden inside Pending.
- No invented percentages, dates or achievements.

**Few-shot:** "Submitted the weekly tracker. Working on vendor comparison.
Travel approval is delayed, waiting for finance." → 1 completed, 1 pending,
1 delayed.

**Anti-hallucination focus:** classification follows each line's own wording;
delayed/blocked items get their own attention section instead of being
softened into "pending".

## Workflow 5 — Risk Intelligence (`risk_followup_assistant`)

**Purpose:** surface delays early and draft polite, effective follow-up
messages for coordinators and managers.

**System prompt summary:** risk-and-follow-up assistant + shared grounding
rules.

**User template:**

> Analyse the update inside `<update>` tags. Produce a risk table
> Issue|Risk level (High = overdue/blocked/escalated/critical wording, else
> Medium)|Owner|Deadline, items needing management attention, and one polite
> follow-up message per risk (ask status + expected date; never blame, never
> invent a deadline).

**Variables:** `input`.

**Validation rules:**
- Every risk traces to delay/blocker wording in the input.
- Unnamed owners flagged with `[Owner name]` placeholder, not guessed.
- Follow-ups polite and commitment-free.

**Few-shot:** "Material delivery is delayed. Report submission is overdue
since Monday." → High: overdue report (owner not named, flagged); Medium:
delayed delivery.

**Anti-hallucination focus:** risk level is graded from the wording itself
(overdue/blocked/escalated/critical = High); a healthy update produces zero
invented risks (unit-tested).

---

## How the workflows are wired

- `src/ai/promptLibrary.ts` — the five `ModulePrompt` definitions
  (system prompt, template, variables, schema, rules, few-shot).
- `src/ai/aiService.ts` — routes Demo vs Live; demo output is always
  labelled, live failures are explicit errors.
- `supabase/functions/ai-proxy/` — server-side execution for Live AI; the LLM
  key exists only in Edge Function secrets.
- `__tests__/promptLibrary.test.ts` — asserts exactly five modules, complete
  fields, grounding rule in every system prompt, and placeholder discipline
  in the email workflow.

Worked input/output examples (actual Demo Mode outputs):
[EXAMPLES.md](EXAMPLES.md).
