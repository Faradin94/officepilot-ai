# OfficePilot AI — Technical Architecture

This document describes how OfficePilot AI is built: app layers, the AI
service routing (Demo Mode vs Live AI), the server-side AI proxy, the Supabase
database schema and Row Level Security model, and the end-to-end data flow.

**Status honesty:** the mobile app and Demo Mode are working and were tested
on a real Android device. Live AI and Supabase cloud sync are code-complete
but not yet connected to a live backend, so those paths are described as
designed/implemented-in-code, not as production-verified.

## 1. System overview

```mermaid
flowchart TD
    subgraph App["Mobile app — React Native + Expo + TypeScript"]
        UI["Screens (Expo Router)\nDashboard · Meetings · Email · Tasks · Reports · Risk · Profile · Settings"]
        STORE["State (Zustand)\nsettings store · auth store"]
        SVC["AI service router\nsrc/ai/aiService.ts"]
        DEMO["Demo engine (on-device)\nsrc/ai/demoEngine.ts"]
        LIVE["Live client\nsrc/ai/liveClient.ts"]
        DATA["Data services\nsrc/services/*"]
    end

    subgraph Backend["Supabase (code complete, not yet connected)"]
        AUTH["Supabase Auth"]
        DB["Postgres — 7 tables\n+ 28 RLS owner-only policies"]
        EDGE["Edge Function ai-proxy\nJWT check · LLM key in secrets"]
    end

    LLM["OpenAI-compatible LLM"]

    UI --> STORE
    UI --> SVC
    SVC -->|"Demo Mode"| DEMO
    SVC -->|"Live AI"| LIVE
    LIVE -->|"POST + user JWT"| EDGE
    EDGE -->|"server-side API key"| LLM
    UI --> DATA
    DATA --> AUTH
    DATA --> DB
```

## 2. App layers

| Layer | Location | Responsibility |
|---|---|---|
| Routing / screens | `src/app/` | Expo Router file-based routes: splash (`index.tsx`), onboarding, `(auth)/login|register`, `(tabs)/dashboard|meetings|email|tasks|more`, plus `reports`, `risk`, `profile`, `settings` |
| UI components | `src/components/` | Shared design system (`ui.tsx`: Screen, Card, Badge, GradientHero, ModuleCard), `ModuleScreen.tsx` (shared analyse-and-result screen), `AuthForm.tsx` |
| Theme | `src/theme/` | Design tokens (`tokens.ts`) and `useAppTheme` — "Pearl" light theme with matching dark theme, system/light/dark switching |
| State | `src/store/` | Zustand stores: `settings.ts` (theme, AI mode, notifications), `auth.ts` (session, demo-mode flag) |
| AI layer | `src/ai/` | Types, input validation, demo engine, prompt library, live client, service router (section 3) |
| Services | `src/services/` | Supabase client factory, auth service, data service (section 5) |
| Sample data | `src/data/sampleData.ts` | Fictional demo data only — no real people or organisations |

Design notes:

- Screens never call the demo engine or the network directly; everything goes
  through `runAiModule` so mode routing and labelling stay consistent.
- The shared `ModuleScreen` renders any module's structured result
  (sections, tables, blocks, missing-information badge) and always shows the
  Demo/Live badge that matches how the result was produced.
- Safe-area insets are applied in the shared `Screen` component so headers
  never sit under the phone status bar.

## 3. AI layer

### 3.1 Service router — `src/ai/aiService.ts`

Single entry point `runAiModule(module, input, options)`:

- `mode: 'demo'` → on-device demo engine, result labelled `mode: 'demo'`.
- `mode: 'live'` → live client; **never silently falls back to demo output**
  on failure — errors are returned explicitly so the UI can say what happened.

### 3.2 Demo engine — `src/ai/demoEngine.ts`

A deterministic TypeScript engine (ported from a tested Python prototype)
implementing the same five workflows as the prompt library:

- `meetingNotesAnalyzer`, `emailIntelligence`, `taskManagementAssistant`,
  `dailyReportGenerator`, `riskFollowupAssistant`.
- Pure functions, no React Native imports — directly unit-testable in Jest.
- Extraction is rule-based (sentence splitting, decision/urgency/delay
  wording, owner/deadline patterns) with owner stopwords so words like
  "Action" or "Someone" are never treated as people's names.
- Missing owners/deadlines are emitted as exactly
  `Not specified - needs confirmation` and listed under missing information.

### 3.3 Input validation — `src/ai/validation.ts`

- Empty input and fragments under the minimum length are rejected with
  guidance ("Input needed") instead of being analysed by guessing.
- Holds the shared `NOT_SPECIFIED` constant and owner stopwords.

### 3.4 Prompt library — `src/ai/promptLibrary.ts`

The five Live-AI prompt workflows: per-module system prompt, user template
with `{{input}}` inside XML delimiters, shared JSON output schema, validation
rules and a few-shot example. Documented in
[PROMPT_WORKFLOWS.md](PROMPT_WORKFLOWS.md).

### 3.5 Live client — `src/ai/liveClient.ts`

- POSTs `{ module, input, options }` to the Supabase Edge Function with the
  signed-in user's JWT; request timeout applied.
- Maps failures to honest, specific errors: not-configured, HTTP 401
  (sign-in), HTTP 429 (rate limit), HTTP 500, network failure.
- A successful response is labelled `mode: 'live'`; anything else is an
  error result, never demo output in disguise.

## 4. Server-side AI proxy — `supabase/functions/ai-proxy/`

Deno Edge Function; the only place an LLM API key exists.

1. Verifies the caller's Supabase JWT — unauthenticated calls are rejected.
2. Reads `LLM_API_KEY`, `LLM_MODEL`, `LLM_BASE_URL` from **server-side
   secrets** (never from the app, never committed).
3. Builds the module prompt from the same contract as `promptLibrary.ts` and
   calls an OpenAI-compatible chat-completions endpoint requesting JSON.
4. Returns the structured result in the shared `AiResult` shape.

Deploy/configure steps: `supabase/functions/ai-proxy/README.md` and
`supabase/SETUP_GUIDE.md`.

## 5. Backend — Supabase schema, RLS, services

### 5.1 Schema — `supabase/schema.sql`

Seven tables, idempotent (`IF NOT EXISTS`), `user_id` indexes, `updated_at`
triggers, and a `handle_new_user` trigger that creates a profile row on
sign-up:

| Table | Purpose |
|---|---|
| `profiles` | One row per auth user (`id = auth.users.id`) |
| `tasks` | Smart Task Manager (owner/deadline kept in the user's own words; `deadline_date` only when a real date is known) |
| `meetings` | Meeting Intelligence inputs/results |
| `meeting_action_items` | Action items, FK to `meetings` with cascade delete |
| `email_drafts` | Email Intelligence analyses and reply drafts |
| `reports` | Daily Report Generator outputs |
| `ai_activity_history` | Audit log of AI runs (module, mode, timestamps) |

### 5.2 Row Level Security — `supabase/rls_policies.sql`

- RLS enabled on **all seven tables**.
- **28 owner-only policies** (select/insert/update/delete × 7 tables):
  `auth.uid() = user_id` (profiles: `auth.uid() = id`); meeting action items
  additionally check parent-meeting ownership via an `exists` subquery.
- **Zero** anon/public/permissive policies — an unauthenticated request sees
  nothing, and one user can never read another user's rows.
- Static tests assert these properties from the SQL files themselves
  (`__tests__/privacy.static.test.ts`).

### 5.3 App services — `src/services/`

- `supabaseClient.ts` — creates the client **only** when
  `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_ANON_KEY` are configured;
  otherwise exports `null` + `isSupabaseConfigured = false`. Session persisted
  via AsyncStorage. The anon key is public by design and safe only because
  RLS restricts every row to its owner.
- `authService.ts` — typed sign-in/sign-up/sign-out results; when not
  configured it returns an explicit error, never fake success.
- `dataService.ts` — user-scoped CRUD (tasks, save meeting/email/report
  results, AI activity log). Module results auto-save in the background when
  signed in; a save failure never blocks the result screen.

## 6. Security model

| Rule | How it is enforced |
|---|---|
| No LLM API key in the app | Key lives only in Edge Function secrets; static test greps for key patterns |
| No service-role key anywhere in app/repo | App uses anon key + RLS only; static test asserts it is never read |
| Users see only their own data | RLS owner-only policies on every table, no permissive policies |
| No invented facts | Grounding rules in prompts + demo engine; missing values flagged |
| No silent demo substitution | Live failures return explicit errors; results carry Demo/Live labels |
| No secrets in git | `.env` gitignored; `.env.example` placeholders only; pre-publish scan in [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) |
| No real user data in repo | All sample names/content are fictional (`src/data/sampleData.ts`) |

## 7. Data flow examples

**Demo Mode (working today):**
User pastes meeting notes → `ModuleScreen` → `runAiModule(mode:'demo')` →
validation → demo engine → structured `AiResult` → rendered sections/tables
with DEMO MODE badge → optional copy-to-clipboard. Nothing leaves the device.

**Live AI (designed, code complete):**
User pastes text → `runAiModule(mode:'live')` → live client POSTs to Edge
Function with JWT → function verifies JWT, applies prompt contract, calls LLM
with server-side key → JSON result validated into `AiResult` → rendered with
LIVE AI label → result + activity saved via `dataService` under RLS.

**Tasks:** local add/toggle/delete in Demo Mode; when signed in, tasks sync
through `dataService` to the `tasks` table with a local-fallback notice if
the cloud call fails.

## 8. Build and test pipeline

- `npm test` — Jest (jest-expo), 55 tests / 10 suites, non-interactive.
- `npm run typecheck` — `tsc --noEmit` (strict).
- `eas.json` — `preview` profile builds an installable Android **APK**
  (internal distribution); `production` builds an **AAB**. Android keystore
  is generated and held by EAS on the owner's account.
- Verified flow used for v1.0.0: typecheck clean → tests green → Android
  bundle export → EAS preview build → install + manual test on OnePlus
  Nord2 5G → screenshot review → UI fixes → rebuild.

## 9. Known architectural limitations

- Demo engine is rule-based: strong on clearly-worded text, weaker on nuance;
  the Live AI path exists precisely to lift that ceiling once connected.
- No offline queue for cloud writes yet; sync assumes connectivity when
  signed in.
- Single-user data model; team sharing would need membership tables and new
  RLS policies (roadmap).
