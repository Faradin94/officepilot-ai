# Phase 1 — OfficePilot AI Mobile Architecture

## Stack (as instructed)
- **React Native + Expo + TypeScript** — genuine native app, not a web wrapper.
- **Expo Router** — file-based navigation (tabs + stack).
- **Supabase** — Auth (email/password) + Postgres + Row Level Security.
- **Secure server-side AI** — LLM calls go through a Supabase Edge Function;
  the API key lives only in server secrets, never in the app bundle.
- **Expo EAS** — cloud Android builds (APK for demo/install, AAB for Play Store later).

## Two Modes (never silently substituted)
| | Demo Mode | Live AI Mode |
|---|-----------|--------------|
| Engine | On-device TypeScript extraction engine (ported from tested Python prototype) | Real LLM via Supabase Edge Function |
| Credentials | None needed | Owner's LLM API key in server secrets only |
| Labelling | Every output badged "Demo Mode — simulated AI output" | Badged "Live AI" |
| Data | Fictional sample data + user's own pasted text, stored locally/Supabase | Same, processed server-side |
| Errors | Validation guidance | API error/limit handling with retry + fallback message (never fake demo output) |

Mode is a visible toggle in Settings + a badge on every AI result.

## Layered Architecture
```
Screens (Expo Router)  →  Hooks / state (Zustand)  →  Services
                                                        ├─ aiService (demo | live)
                                                        ├─ supabaseService (auth + data)
                                                        └─ storageService (local cache)
AI layer: promptLibrary (system prompt + schema per module)
          → validation (input rules, JSON schema check, no-invented-data rules)
          → structured result { confirmed, suggestions, missingInformation }
```

## AI Module Contract (all six modules)
Each module defines: system instructions · input structure · context ·
JSON output schema · validation rules · error handling · test cases.
Grounding rule everywhere: never invent owners, dates, deadlines, decisions,
commitments or business facts. Missing = `null` + listed in
`missingInformation`. Consequential actions (save tasks, send-ready drafts)
require explicit user confirmation.

## Database (Supabase Postgres, Phase 5)
Tables: `profiles`, `tasks`, `meetings`, `meeting_action_items`,
`email_drafts`, `reports`, `ai_activity_history`.
Every table: `id uuid`, `user_id uuid → auth.users`, timestamps.
**RLS on every table:** `user_id = auth.uid()` for select/insert/update/delete.
No shared-workspace access in v1 — private by default.

## Security Rules
- No secret keys in app code or repo. Only Supabase anon key (public, RLS-protected) ships in the app.
- LLM key only in Edge Function secrets.
- `.env` git-ignored; `.env.example` documents variable names only.

## Theming & UX
Light + dark themes (system-aware, manual override), consistent spacing
scale, card-based dashboard, bottom tab navigation:
Dashboard · Meetings · Email · Tasks · Reports · Risk (+ Profile/Settings).
