# Phase 6 — Test Report (OfficePilot AI)

**Date:** 27 Dec 2026 · **Runner:** Jest 30 + jest-expo (Expo SDK 58)
**Result: 55/55 tests passed, 10/10 suites** · Typecheck clean · Android bundle export succeeded

## How to run
```bash
cd mobile-app
npm test            # jest --ci --watchAll=false (non-interactive)
npx tsc --noEmit    # typecheck, tests included
```

## Test groups
| File | Tests | Covers | Result |
|------|------:|--------|--------|
| `__tests__/demoEngine.meeting.test.ts` | 8 | Decisions, owners (Priya/Rahul/Anita), missing deadline flagged not invented, unassigned action, no fake "Action" owner, empty/short rejection, bullet notes | ✅ Pass |
| `__tests__/demoEngine.email.test.ts` | 5 | Urgent detection, instructions, reply placeholders + no invented commitment, missing-deadline flag, tone | ✅ Pass |
| `__tests__/demoEngine.tasks.test.ts` | 5 | Ready status, missing-deadline flag, "Someone should…" unassigned, ownerless flags, markdown table statuses | ✅ Pass |
| `__tests__/demoEngine.report.test.ts` | 4 | Completed/pending/delayed classification, summary counts match, missing date/author, unclassifiable line flagged | ✅ Pass |
| `__tests__/demoEngine.risk.test.ts` | 5 | ≥4 risks, overdue/blocked = High, one follow-up per risk, unnamed owner placeholder, healthy update = zero invented risks | ✅ Pass |
| `__tests__/validation.test.ts` | 5 | Empty/null/short rejection, complete text accepted, grounding constant + stopwords, result sanity check | ✅ Pass |
| `__tests__/promptLibrary.test.ts` | 4 | All 5 modules, system prompt/template/schema/rules/few-shot, no-invention grounding in every prompt, email placeholders | ✅ Pass |
| `__tests__/liveClient.test.ts` | 5 | Not-configured explicit error (no demo substitution), mocked 429 rate limit, mocked network error, mocked OK → mode `live`, mocked 401 | ✅ Pass |
| `__tests__/services.test.ts` | 8 | Supabase not-configured honesty (signIn/signUp/data never fake success), settings store defaults/setters, sample-data integrity | ✅ Pass |
| `__tests__/privacy.static.test.ts` | 6 | **Static** checks: 7 tables, RLS enabled on all, ≥28 policies, all authenticated + `auth.uid()` scoped, no permissive `using (true)`, no hardcoded API key / service-role usage in app source | ✅ Pass |
| **Total** | **55** | | **55 passed, 0 failed** |

## Bugs found and fixed during Phase 6
- **Test typing gap (tooling, not app logic):** `tsc --noEmit` failed on Jest
  globals + Node `fs`/`path` in tests. Fixed properly by installing
  `@types/node` and adding `"types": ["jest", "node"]` to `tsconfig.json`
  (tests are typechecked, not excluded). Typecheck is now clean.
- No app-logic bugs were found: the Demo engine, validation, prompt library,
  Live client error mapping and not-configured service behaviour all matched
  their specified behaviour on first run (the engine had already been
  hardened in Phases 4–5, including the "Someone"/"Action" owner fixes,
  which are now locked in as regression tests).

## Unresolved issues / limitations (honest)
- **Live Supabase not tested:** auth, data sync and RLS enforcement against a
  real project still need the owner's free Supabase project + `.env`
  (Phase 5 live connection pending). Privacy tests above are static file
  checks; the live two-account RLS self-test is in `supabase/SETUP_GUIDE.md`.
- **Live LLM not tested:** `liveClient` is tested with mocked fetch only;
  the Edge Function + server API key need Phase 5 setup before a real call.
- **No device/UI tests yet:** screens are verified by typecheck + Android
  Metro bundle export; visual/device verification happens with the APK
  (Phase 7). No component-render tests in this phase.
- Demo Mode engine is deterministic rule-based extraction (labelled
  "simulated AI output" in-app), not an LLM — tests assert that behaviour,
  including its missing-information flagging, not LLM-quality understanding.
