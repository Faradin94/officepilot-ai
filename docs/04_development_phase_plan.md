# Phase 1 — Development Phase Plan

| Phase | Work | Exit criteria (tested, not claimed) | Needs owner input? |
|-------|------|--------------------------------------|--------------------|
| 1 ✅ | Audit, architecture, folder structure, phase plan, dependencies | This docs set reviewed | No |
| 2 | Scaffold Expo + TypeScript + Expo Router; theme system; navigation shell | App boots in Expo Go / web preview; tabs navigate; light/dark works | No |
| 3 | All screens: splash, onboarding, login, register, dashboard, 6 modules, profile, settings | Every screen renders with sample data; no dead buttons | Design approval on screenshots (owner's standing rule) |
| 4 | AI layer: prompt library, Demo Mode engine port, validation, Live AI client + Edge Function code | Demo outputs match Python engine behaviour on sample data; mode badge on every result | Live AI only: owner's LLM API key (server-side) — optional, Demo works without |
| 5 | Supabase schema + RLS + auth integration | Register/login works; user sees only own rows (RLS test) | **Yes:** owner creates free Supabase project, shares URL + anon key |
| 6 | 30+ test cases (Jest): modules, validation, missing info, bad input, API failure, privacy | Test report with pass/fail + unresolved issues | No |
| 7 | EAS Android build → installable APK | APK installs on owner's OnePlus; smoke test on device | **Yes:** owner logs into free Expo account for EAS |
| 8 | Portfolio: README, case study, screenshots, expansion plan (iOS/Web) | Recruiter-ready package | No |

## Working Rules (from master instruction)
- No phase skipped; nothing claimed complete until implemented + tested.
- No fabricated credentials; no paid services without owner approval.
- Ask owner only for external accounts/credentials or major product decisions.
- Changelog + status tracker updated every phase (`docs/CHANGELOG.md`, `docs/STATUS.md`).
- Existing workspace files preserved; mobile work isolated in `mobile-app/`.

## Cost Note
Demo Mode + Supabase free tier + EAS free tier = ₹0 to reach an installable
APK. Live AI Mode needs an LLM API key with its own billing — owner's
decision, only when he wants it.
