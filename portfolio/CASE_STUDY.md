# OfficePilot AI — Portfolio Case Study

**Faradin Awati** · AI Office Productivity Assistant · 2026
React Native + Expo + TypeScript · Supabase (code-ready) · Prompt Engineering

![Dashboard](screenshots/01-dashboard.jpg)

## 1. The problem

Office work drowns in unstructured text: meeting notes nobody converts
into action items, long emails where the urgent ask is buried, task lists
with no owner or deadline, and daily updates that take longer to write
than the work itself.

Generic AI chatbots make this worse in one specific way: **they invent
details.** Ask a chatbot to summarise meeting notes and it may confidently
assign an owner or a deadline that was never agreed. In an office, a
fabricated commitment is worse than no summary at all.

**Design goal:** an assistant that structures office text into actions,
reports, and follow-ups — while treating the source text as the only
truth. Missing owners/dates are flagged for confirmation, never guessed.

## 2. The solution

**OfficePilot AI** — "Your Intelligent Office Productivity Assistant" —
a mobile app with six modules:

| Module | Input | Output |
|---|---|---|
| AI Dashboard | — | Productivity score, pending/due/at-risk, module grid |
| Meeting Intelligence | Meeting notes | Summary, confirmed decisions, action table, missing-info flags |
| Email Intelligence | Email text | Summary, urgent asks, deadline, reply draft with placeholders |
| Smart Task Manager | Tasks / instructions | Tracked tasks, overdue & at-risk flags, AI extraction |
| Daily Report Generator | Raw updates | Structured daily/weekly management report |
| Risk Intelligence | Status text | Delays, blockers, follow-up suggestions |

The product grew in layers, each one verified before the next:
a Python prototype engine with 5 production prompts and a fictional
sample dataset → an interactive web prototype → a real Android app
(Expo/React Native/TypeScript) with an on-device Demo engine, a
code-complete Supabase backend, and an installable APK running on a
real phone.

## 3. Design process — 8 templates to Template 5

Design was decided visually, not by assumption:

1. Eight dashboard design templates were produced and reviewed.
2. Feedback pushed toward a more premium, iPhone-like feel, then toward
   more colourful/easier variants (templates 7–8).
3. **Template 5 — "Pearl iOS (Premium Light)"** was approved as final:
   pearl background, white cards with soft shadows, blue→violet gradient
   hero with a productivity ring, green DEMO badge, search pill,
   two-column module grid with coloured icon tiles, "Up next" list with
   ON TRACK / AT RISK tags, and a floating pill tab bar.
4. The app was built to that contract, with a matching dark mode, and
   verified on a real device (screenshots in this folder are from the
   owner's OnePlus Nord2 5G, not mockups).

## 4. Phased build (1–8)

Work was split into phases with a strict rule: **nothing is claimed
complete until implemented and tested.**

1. **Audit + architecture** — existing prototype audited and preserved;
   mobile architecture, folder structure, phase plan, dependencies
   documented. Environment verified (no local Android SDK → EAS cloud
   builds).
2. **Scaffold** — Expo SDK 58 / React Native 0.88 / TypeScript /
   Expo Router; app identity `com.officepilot.ai`; typecheck + Android
   bundle verified.
3. **Screens** — splash, onboarding, login/register UI, dashboard to
   Template 5, all module screens, tasks CRUD, profile, settings with
   working light/dark/system themes.
4. **AI layer** — demo engine (faithful TypeScript port of the tested
   Python engine), prompt library (system prompt + template + JSON
   schema + validation + few-shot per module), Live client with honest
   error mapping, Supabase Edge Function proxy written.
5. **Supabase (code-first)** — 7-table schema, 28 owner-only RLS
   policies, auth/data services wired with honest "not configured"
   behaviour. Live connection pending owner project setup.
6. **Testing** — Jest suite: **55/55 tests, 10 suites**, plus the
   original 10/10 Python tests.
7. **APK** — custom app icon; Expo account + EAS preview build;
   APK installed and manually tested on the owner's phone; real
   screenshots captured.
8. **Portfolio package** — this case study, GitHub-ready README,
   interview talking points, resume bullets.

## 5. Key engineering decisions

- **Never invent owners/dates.** The grounding rule is enforced in three
  places: prompt instructions, input validation (empty/<30-char input
  rejected with guidance), and the demo engine's extraction logic
  (pronoun stopwords so "Someone should…" is flagged as unassigned, not
  assigned to "Someone"). Output uses
  `Not specified - needs confirmation`.
- **Honest Demo vs Live labelling.** Demo Mode is a deterministic
  on-device engine and every result says so. Live AI goes through a
  server proxy; if it fails, the app shows the error — it never silently
  substitutes demo output. This mirrors how production AI features
  should behave when a model call fails.
- **No secrets in the app.** The LLM API key exists only as a Supabase
  Edge Function secret. The app holds at most the Supabase URL + anon
  key, which is safe only because Row Level Security restricts every
  row to its owner (28 policies, zero anonymous access, meeting action
  items also verify parent ownership). A static test greps the codebase
  for leaked secrets.
- **Prompts as versioned code.** Each module's prompt, output schema,
  validation rules, and few-shot example live in a registry, so prompt
  changes are reviewable and testable — the same discipline as any
  other code.
- **Code-first backend.** Schema, RLS, services, and setup guide were
  completed and reviewed before any cloud account existed, so going
  live is a configuration step, not a rewrite. Until then the app is
  fully usable in Demo Mode and clearly says cloud features are off.

## 6. Testing

- 55/55 Jest tests across 10 suites: demo engine behaviour per module,
  validation/grounding, prompt library integrity, Live client failure
  modes (401/429/500/network, mocked), services refusing to fake success
  when unconfigured, static SQL/RLS and secret-hygiene checks.
- 10/10 Python tests on the prototype engine; 20/20 Node assertions
  during the TypeScript port (which caught and fixed the "Someone as
  owner" bug).
- TypeScript strict-clean; Android bundle export verified each phase;
  APK manually tested on a physical device.
- Honest gaps: live Supabase RLS enforcement and a real LLM round-trip
  are untested until the backend is connected; no automated UI/device
  test suite yet.

## 7. Results

- A working, installable Android app demonstrating six AI-assisted
  office workflows, built end-to-end at **₹0 cost** (free tiers only;
  no paid service started).
- A reusable prompt library + grounding/validation pattern applicable to
  any "AI over business text" feature.
- Full documentation trail: architecture, phase plan, test report,
  status tracker, changelog, setup guides.
- No users/revenue/metrics are claimed — this is a portfolio product,
  and the case study says so plainly. The productivity score shown in
  the app (86%) is sample/demo data.

## 8. What I learned

- **Grounding is a product feature, not a prompt trick.** The most
  valuable behaviour — flagging what's missing — needed rules in
  prompts, validation, extraction logic, and UI copy working together.
- **Labelling builds trust.** Clearly separating Demo from Live, and
  refusing silent fallbacks, made the product more credible, not less.
- **Design approval before build saves rework.** Eight templates and one
  explicit approval meant the UI was built once, to a contract.
- **Phased, verified delivery beats big-bang.** Each phase ended with a
  runnable check (typecheck, bundle, tests, device), so problems
  surfaced while they were small.
- **Security is architecture.** Keeping keys server-side and enforcing
  ownership with RLS had to be designed in from Phase 1, not bolted on.

## 9. Target roles this project supports

- **Prompt Engineer** — production prompt library with schemas,
  validation, few-shot examples, and grounding rules.
- **Junior AI Engineer** — LLM integration architecture (proxy, JWT,
  error handling), TypeScript app development, testing.
- **AI Automation Specialist** — end-to-end office workflow automation
  design (meetings → actions → tasks → reports → risk follow-ups).
- **AI Operations Associate** — AI feature operations: demo/live modes,
  failure handling, documentation, status tracking.
- **AI Productivity Specialist** — applying AI to real office workflows
  with measurable structure (owners, deadlines, blockers) instead of
  generic chat.

## Links

- LinkedIn: https://www.linkedin.com/in/mr-fardin-a-47b167175
- GitHub: https://github.com/Faradin94
- Website: https://mr-fardin-algo-website.vercel.app/
