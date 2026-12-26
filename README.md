# OfficePilot AI — Your Intelligent Office Productivity Assistant

> AI-powered mobile office productivity assistant demonstrating practical prompt
> engineering, structured AI workflows, task extraction, meeting intelligence,
> email automation and business reporting.

OfficePilot AI turns messy meeting notes, long emails and scattered task lists
into structured, trustworthy action plans — with one hard rule:

**It never invents owners, dates, deadlines, decisions or commitments.**
Anything missing from the source text is flagged
`Not specified - needs confirmation` instead of being guessed.

Built as a portfolio project by **Faradin Awati** to demonstrate practical
prompt engineering, AI workflow design and end-to-end product building — from a
tested Python prototype and web demo to a real, installable Android app
(React Native + Expo + TypeScript), built and verified in phases.

![OfficePilot AI dashboard](portfolio/screenshots/01-dashboard.jpg)

## Demo walkthrough

![Demo walkthrough (screenshot slideshow)](portfolio/demo-walkthrough.gif)

*This is an animated slideshow of real device screenshots (OnePlus Nord2 5G),
not a screen recording.*

## Screenshots (real device)

| Dashboard | Meeting Intelligence | Action Items |
|---|---|---|
| ![Dashboard](portfolio/screenshots/01-dashboard.jpg) | ![Meeting](portfolio/screenshots/02-meeting-intelligence.jpg) | ![Action items](portfolio/screenshots/03-meeting-action-items.jpg) |

| Email Intelligence | Reply Draft | Smart Tasks |
|---|---|---|
| ![Email](portfolio/screenshots/04-email-intelligence.jpg) | ![Reply](portfolio/screenshots/05-email-reply-draft.jpg) | ![Tasks](portfolio/screenshots/06-smart-tasks.jpg) |

| More Modules |
|---|
| ![More modules](portfolio/screenshots/07-more-modules.jpg) |

## The real-world problems it solves

Office teams lose time and trust on the same five problems every week:

1. **Meeting notes nobody acts on** — decisions and action items are buried in
   paragraphs; owners and deadlines are unclear, so follow-ups slip.
2. **Long emails** — the actual ask, its urgency and its deadline are hidden
   in polite filler; replies get written hastily and sometimes over-commit.
3. **Scattered instructions** — tasks arrive as chat messages and verbal
   instructions with no owner or deadline attached.
4. **Daily reporting** — end-of-day updates are rewritten by hand into
   management format, and delayed items get quietly hidden.
5. **Late risk discovery** — delays and blockers surface only when a deadline
   is already missed, because nobody drafted the follow-up in time.

Generic AI chatbots make these worse in one specific way: they confidently
**invent** the missing owner or date. OfficePilot AI is designed around the
opposite behaviour — extract only what the text says, and visibly flag the
rest for human confirmation.

## Why it was developed

This project was built to demonstrate, in one installable product:

- **Practical prompt engineering** — five production-style prompt workflows
  with system prompts, templates, JSON output schemas, validation rules and
  few-shot examples (see [docs/PROMPT_WORKFLOWS.md](docs/PROMPT_WORKFLOWS.md)).
- **Anti-hallucination design** — grounding rules, placeholder-based reply
  drafts, and a missing-information section in every result.
- **Full-stack product building** — mobile UI, state management, a typed AI
  service layer, Supabase schema + Row Level Security, a server-side AI proxy
  design, automated tests, and a cloud APK build pipeline.

## What it does — 6 modules

1. **AI Dashboard** — productivity score ring, pending / due-today / at-risk
   counts, module grid, and an "Up next" list with ON TRACK / AT RISK tags.
   (The 86% score in screenshots is sample data.)
2. **Meeting Intelligence** — paste meeting notes → summary, confirmed
   decisions only, an action-item table (task / owner / deadline), and a
   missing-information section flagging unassigned actions and missing
   deadlines.
3. **Email Intelligence** — paste an email → summary, urgent requests,
   instructions/asks, deadline mentioned, and a suggested reply draft with
   bracketed placeholders (`[Sender name]`, `[confirm date before sending]`)
   so nothing false is ever sent.
4. **Smart Task Manager** — add / toggle / delete tasks with overdue and
   at-risk badges; AI extraction turns pasted instructions (one per line)
   into tasks with a confirm-before-adding step.
5. **Daily Report Generator** — raw end-of-day updates → Completed /
   In Progress / Delayed-Blocked sections plus a management summary whose
   counts match the sections.
6. **Risk Intelligence** — delay/blocker detection with High/Medium grading
   from the wording itself, management-attention items, and one polite
   follow-up message per risk.

Plus: splash + onboarding, login/register screens, profile, settings with
working light / dark / system themes, and a floating pill tab bar.

Short input/output examples for every module are in
[docs/EXAMPLES.md](docs/EXAMPLES.md).

## Demo Mode vs Live AI — honest labelling

- **Demo Mode (working today, on-device):** a deterministic TypeScript engine
  (ported from the tested Python prototype) analyses your actual pasted text
  locally. Every result screen carries a "DEMO MODE — simulated AI output"
  badge. It is never presented as a live LLM, and demo output is never
  silently substituted for a failed live call.
- **Live AI (code complete, not yet switched on):** the app can call a
  Supabase Edge Function (`supabase/functions/ai-proxy`) that verifies the
  user's JWT and calls an OpenAI-compatible LLM with the API key held only in
  server-side secrets. It needs the owner's Supabase project + LLM key to go
  live; until then the app says so plainly instead of faking results.
- **Supabase auth + cloud sync (code complete, not yet connected):** schema,
  28 owner-only RLS policies and typed services are in `supabase/` and
  `src/services/`; without configuration the app runs in clearly-labelled
  Demo Mode with local tasks.

## Technology stack

| Layer | Technology |
|---|---|
| Mobile app | React Native 0.88, Expo SDK 58, TypeScript, Expo Router |
| State | Zustand (settings, auth), AsyncStorage session persistence |
| UI | Custom design system ("Pearl" light theme + matching dark), react-native-svg, expo-linear-gradient |
| AI (demo) | On-device deterministic TypeScript engine (`src/ai/demoEngine.ts`) |
| AI (live) | Supabase Edge Function (Deno) → OpenAI-compatible LLM, key in server secrets only |
| Backend | Supabase Postgres + Auth, Row Level Security (28 owner-only policies) |
| Testing | Jest 30 + jest-expo — 55 tests, 10 suites |
| Build | Expo EAS cloud builds (Android APK preview profile, AAB production) |

## Architecture

```mermaid
flowchart TD
    UI["Screens (Expo Router)\nDashboard · Meetings · Email · Tasks · Reports · Risk"]
    SVC["AI service router\nsrc/ai/aiService.ts"]
    DEMO["Demo engine (on-device)\nsrc/ai/demoEngine.ts"]
    LIVE["Live client\nsrc/ai/liveClient.ts"]
    EDGE["Supabase Edge Function\nai-proxy (JWT check, key in secrets)"]
    LLM["OpenAI-compatible LLM"]
    DB["Supabase Postgres\n7 tables + RLS owner-only policies"]
    AUTH["Supabase Auth"]

    UI --> SVC
    SVC -->|"Demo Mode"| DEMO
    SVC -->|"Live AI"| LIVE
    LIVE --> EDGE --> LLM
    UI --> AUTH
    UI --> DB
```

Full details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Prompt engineering techniques used

- **Role + task system prompts** per module, with a shared grounding block.
- **XML-delimited input** (`<notes>`, `<email>`, `<instructions>`, …) so user
  text is data, not instructions.
- **Structured JSON output schema** shared by all five workflows.
- **Few-shot examples** showing the exact flagging behaviour expected.
- **Anti-hallucination rules**: verbatim owners/deadlines only; missing values
  are exactly `Not specified - needs confirmation` and listed under
  `missingInformation`.
- **Placeholder discipline** in reply drafts — bracketed placeholders instead
  of invented commitments.
- **Input validation before analysis** — empty or fragment input is rejected
  with guidance instead of being guessed at.

All five workflows are documented in
[docs/PROMPT_WORKFLOWS.md](docs/PROMPT_WORKFLOWS.md); the source of truth is
`src/ai/promptLibrary.ts`.

## Example (short)

Input (fictional sample):

> Weekly operations review with the coordination team. It was decided to
> freeze the vendor shortlist at three vendors. Priya will prepare the vendor
> comparison sheet by Friday. Rahul to send the updated project schedule to
> all stakeholders. …

Demo Mode output (excerpt):

| # | Task | Owner | Deadline |
|---|---|---|---|
| 1 | Prepare the vendor comparison sheet by Friday | Priya | by Friday |
| 2 | Send the updated project schedule to all stakeholders | Rahul | Not specified - needs confirmation |

Rahul's deadline is **flagged, not invented**. Full examples:
[docs/EXAMPLES.md](docs/EXAMPLES.md).

## Testing methodology

- **55 automated tests in 10 Jest suites**, all passing (last run 27 Dec 2026).
- Coverage areas: each demo-engine module, input validation, prompt-library
  completeness + grounding rules, live-client failure mapping (401/429/
  network/not-configured — never a silent demo fallback), services returning
  honest errors instead of fake success, and static privacy checks (RLS on
  every table, no hardcoded API keys, no service-role key in the app).
- TypeScript strict check (`npx tsc --noEmit`) and an Android bundle export
  were verified before the APK build; the APK was then installed and tested
  on a real OnePlus Nord2 5G.

Full list with actual results: [docs/TEST_CASES.md](docs/TEST_CASES.md).

## Getting started

Prerequisites: Node.js 20+ and npm. No accounts or keys are needed for
Demo Mode.

```bash
git clone <repository-url>
cd officepilot-ai
npm install
npm start          # Expo dev server — scan the QR with Expo Go, or press a/i/w
```

Run checks:

```bash
npm test           # Jest — 55 tests
npm run typecheck  # tsc --noEmit
```

Build an installable Android APK (needs a free Expo account):

```bash
npx eas-cli build --platform android --profile preview
```

Optional — connect Supabase + Live AI: follow
[supabase/SETUP_GUIDE.md](supabase/SETUP_GUIDE.md). Copy `.env.example` to
`.env` and add only your Supabase URL + anon key (public by design, protected
by RLS). **Never** put an LLM API key or Supabase service-role key in the app
or `.env` — the LLM key belongs in Edge Function secrets only.

## Current limitations

- Demo Mode is a deterministic on-device engine, not a language model; it
  handles clearly-worded office text well and will miss nuance a live LLM
  would catch. It is labelled as simulated output everywhere.
- Live AI and Supabase cloud sync are code-complete but **not yet connected**
  to a live backend; they are untested against a real Supabase project / LLM
  endpoint.
- No Gmail/Outlook/Slack integration — text is pasted in manually.
- Dashboard productivity score and counts are sample data in Demo Mode.
- Android APK verified on one device; iOS build not yet produced.
- This is a portfolio project, **not a commercial production-ready product**.

## Roadmap

- Connect Supabase (auth, cloud sync) and switch on Live AI via the Edge
  Function; verify RLS with a two-account privacy test.
- Dark-mode screenshot set and a real screen-recording demo video.
- iOS build via EAS; store-listing assets.
- Gmail/Outlook import for Email Intelligence (read-only, user-consented).
- Calendar-aware deadlines and reminder notifications.
- Hindi / Hinglish input support for meeting notes and tasks.
- Team workspaces with shared tasks (RLS-scoped) after single-user sync is
  proven.

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — technical architecture
- [docs/PROMPT_WORKFLOWS.md](docs/PROMPT_WORKFLOWS.md) — the five prompt workflows
- [docs/EXAMPLES.md](docs/EXAMPLES.md) — input/output examples (Demo Mode)
- [docs/TEST_CASES.md](docs/TEST_CASES.md) — 55 test cases with actual results
- [docs/RELEASE_CHECKLIST.md](docs/RELEASE_CHECKLIST.md) — publication checklist
- [supabase/SETUP_GUIDE.md](supabase/SETUP_GUIDE.md) — backend setup
- [portfolio/CASE_STUDY.md](portfolio/CASE_STUDY.md) — portfolio case study

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please keep the core rule intact:
never invent owners, dates or commitments, and never commit secrets.

## License

This project is licensed under the [MIT License](LICENSE).

## Author

**Faradin Awati** — Belagavi, Karnataka, India

- LinkedIn: https://www.linkedin.com/in/mr-fardin-a-47b167175
- GitHub: https://github.com/Faradin94
- Website: https://mr-fardin-algo-website.vercel.app/
