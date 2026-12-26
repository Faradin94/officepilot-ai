# OfficePilot AI — Your Intelligent Office Productivity Assistant

An AI-assisted office productivity product that turns messy meeting notes,
emails, and task lists into structured, trustworthy action plans — with one
hard rule: **it never invents owners, dates, deadlines, or decisions.**
Anything missing from the source text is flagged
`Not specified - needs confirmation` instead of being guessed.

Built as a portfolio project by **Faradin Awati** to demonstrate practical
prompt engineering, AI workflow design, and end-to-end product building:
from a Python prototype and web demo to a real, installable Android app.

![Dashboard](screenshots/01-dashboard.jpg)

## Screenshots (real device, OnePlus Nord2 5G)

| Dashboard | Meeting Intelligence | Action Items |
|---|---|---|
| ![Dashboard](screenshots/01-dashboard.jpg) | ![Meeting](screenshots/02-meeting-intelligence.jpg) | ![Action items](screenshots/03-meeting-action-items.jpg) |

| Email Intelligence | Reply Draft | Smart Tasks |
|---|---|---|
| ![Email](screenshots/04-email-intelligence.jpg) | ![Reply](screenshots/05-email-reply-draft.jpg) | ![Tasks](screenshots/06-smart-tasks.jpg) |

![More modules](screenshots/07-more-modules.jpg)

## What it does — 6 modules

1. **AI Dashboard** — productivity score ring, pending / due-today / at-risk
   counts, module grid, "Up next" list with ON TRACK / AT RISK tags.
2. **Meeting Intelligence** — paste meeting notes → summary, confirmed
   decisions, action-item table (task / owner / deadline), and a
   missing-information section that flags unassigned actions and missing
   deadlines instead of inventing them.
3. **Email Intelligence** — paste an email → summary, urgent requests,
   instructions/asks, deadline mentioned, and a suggested reply draft with
   clear placeholders (`[Sender name]`, `[confirm date before sending]`)
   so nothing false is ever sent.
4. **Smart Task Manager** — add/toggle/delete tasks with overdue and
   at-risk badges; AI extraction turns pasted instructions into tasks with
   a confirm-before-adding step. Missing owner/deadline is flagged, never
   filled in.
5. **Daily Report Generator** — structured daily/weekly management report
   from raw updates (completed, in progress, blockers, next steps).
6. **Risk Intelligence** — delay/blocker detection with follow-up
   suggestions grounded only in the provided text.

Plus: splash + onboarding, login/register screens, profile, settings with
working light/dark/system themes, and a floating pill tab bar.

## Demo Mode vs Live AI — honest labelling

- **Demo Mode (working today, on-device):** a deterministic TypeScript
  engine (ported from the tested Python prototype) analyses your actual
  pasted text locally. Every result screen carries a
  "DEMO MODE — simulated AI output" badge. It is never presented as a
  live LLM.
- **Live AI (code complete, not yet switched on):** the app can call a
  Supabase Edge Function (`supabase/functions/ai-proxy`) that checks the
  user's JWT and calls an OpenAI-compatible LLM with the API key held
  only in server-side secrets. It needs the owner's Supabase project and
  an LLM API key to go live. If Live fails, the app shows an honest error
  — it **never silently falls back to Demo output**.
- **Supabase backend (code complete, not yet connected):** schema for
  7 tables (profiles, tasks, meetings, meeting action items, email
  drafts, reports, AI activity history) with Row Level Security —
  28 owner-only policies, no anonymous access. Auth/data services are
  wired in the app and activate once `.env` is configured; until then
  the app runs fully in Demo Mode and says so.

## Architecture

```
┌──────────────────────────── Mobile app (Expo / React Native / TS) ─┐
│  Screens (Expo Router)  →  aiService router                          │
│                              ├─ Demo Mode → on-device demoEngine     │
│                              └─ Live Mode → liveClient (HTTPS+JWT)   │
│  Zustand stores (settings/theme, auth) · AsyncStorage session       │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ (when configured)
┌──────────────────────────────────▼───────────────────────────────────┐
│  Supabase: Auth · Postgres (7 tables, RLS owner-only)                │
│  Edge Function ai-proxy: JWT check → LLM API (key in server secrets) │
└───────────────────────────────────────────────────────────────────────┘

Prototype layer (same repo): Python engine + 5 production prompts +
sample data/outputs + interactive web prototype + documentation + deck.
```

Key design decisions:

- **Grounding over fluency:** prompts and the demo engine share one rule —
  extract only what the source says; flag gaps. Validation rejects empty
  or too-short input with guidance instead of hallucinating output.
- **No secrets in the app:** only the Supabase URL + anon key (public by
  design, protected by RLS) can live in `.env`; LLM keys exist only as
  Edge Function secrets. A test greps the source to keep it that way.
- **Prompt library as code:** each module has a registered system prompt,
  template, JSON output schema, validation rules, and few-shot example
  (`mobile-app/src/ai/promptLibrary.ts`, mirrored in `prompts/`).

## Tech stack

- **Mobile:** React Native 0.88, Expo SDK 58, TypeScript, Expo Router,
  Zustand, expo-linear-gradient, react-native-svg
- **Backend (code-ready):** Supabase (Postgres, Auth, RLS, Edge Functions/Deno)
- **AI:** on-device demo engine; Live via OpenAI-compatible API through
  the Edge Function proxy
- **Prototype:** Python engine, prompt library, fictional sample dataset
- **Build:** Expo EAS (preview APK built and installed on a real device;
  production profile produces an AAB)
- **Tests:** Jest + jest-expo

## Run it

```bash
cd mobile-app
npm install
npx expo start          # dev server (Expo Go / dev client)
npm test                # 55 Jest tests
npx tsc --noEmit        # typecheck
```

Android APK (EAS cloud build, free Expo account):

```bash
npx eas-cli build --platform android --profile preview
```

Optional live backend: follow `mobile-app/supabase/SETUP_GUIDE.md`
(create a free Supabase project, run `schema.sql` + `rls_policies.sql`,
put URL + anon key in `.env`, optionally deploy the `ai-proxy` Edge
Function with your LLM key as a server secret).

Python prototype:

```bash
python3 -m pytest tests/   # 10 engine tests
```

## Testing

- **55/55 Jest tests, 10 suites** — demo engine (meeting/email/tasks/
  report/risk), validation & grounding rules, prompt library, Live client
  error handling with mocked fetch, "no fake success" service behaviour
  when unconfigured, and static RLS/secret-hygiene checks.
- **10/10 Python tests** for the original engine.
- TypeScript clean; Android Metro bundle verified; APK installed and
  manually tested on a OnePlus Nord2 5G.
- Not yet tested (honest gaps): live Supabase/RLS enforcement and a real
  LLM call — both pending backend setup.

## Roadmap

- [ ] Connect Supabase (auth, cloud sync, RLS self-test with two accounts)
- [ ] Enable Live AI via Edge Function + LLM key; compare Demo vs Live quality
- [ ] iOS build + web build from the same codebase
- [ ] Calendar/email integrations (only with explicit user consent)
- [ ] Play Store internal testing track

## Project structure

```
AI_OFFICE_WORKFLOW_COPILOT/
├── mobile-app/        # OfficePilot AI Android app (Expo/RN/TS)
│   ├── src/ai/        # demo engine, prompt library, live client, validation
│   ├── src/app/       # screens (Expo Router)
│   ├── supabase/      # schema.sql, rls_policies.sql, Edge Function, setup guide
│   └── docs/          # architecture, phase plan, test report, status, changelog
├── prompts/           # 5 production prompt templates
├── src/               # Python prototype engine
├── sample_data/       # fictional sample dataset + generated outputs
├── docs/              # product documentation (overview → limitations)
├── presentation/      # portfolio deck (PPTX/PDF)
└── portfolio/         # this README, case study, interview prep, screenshots
```

## Author

**Faradin Awati** — AI productivity & automation enthusiast, Belagavi, India.

- LinkedIn: https://www.linkedin.com/in/mr-fardin-a-47b167175
- GitHub: https://github.com/Faradin94
- Website: https://mr-fardin-algo-website.vercel.app/

*Status note: this is a portfolio project. Demo Mode is fully functional
on-device; Live AI and cloud sync are implemented in code and awaiting
backend configuration. No user metrics are claimed.*
