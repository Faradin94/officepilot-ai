# OfficePilot AI — Documented Test Cases and Actual Results

**Test run:** 27 Dec 2026, `npm test` (Jest 30 + jest-expo, `--ci
--watchAll=false`) in the mobile app workspace.

**Result: 10 test suites passed, 55 tests passed, 0 failed.**

Methodology: unit tests for the deterministic demo engine and validation
layer, contract tests for the prompt library, mocked-failure tests for the
live client, honest-error tests for services, and static file-content tests
for privacy/security properties of the SQL and source. Live Supabase and a
real LLM endpoint are **not** covered yet — that backend is code-complete but
not connected (see README limitations).

## Suite 1 — Meeting engine (`__tests__/demoEngine.meeting.test.ts`, 8 tests)

| # | Test case | Result |
|---|---|---|
| 1 | Extracts explicitly recorded decisions | ✅ Pass |
| 2 | Extracts action items with named owners Priya, Rahul and Anita | ✅ Pass |
| 3 | Never invents Rahul's deadline and flags it as missing | ✅ Pass |
| 4 | Flags the unassigned budget-approval action | ✅ Pass |
| 5 | Does not create a fake owner named "Action" | ✅ Pass |
| 6 | Rejects empty input instead of guessing | ✅ Pass |
| 7 | Rejects too-short fragments | ✅ Pass |
| 8 | Handles bullet-list notes as well as paragraphs | ✅ Pass |

## Suite 2 — Email engine (`__tests__/demoEngine.email.test.ts`, 5 tests)

| # | Test case | Result |
|---|---|---|
| 9 | Detects urgent requests from urgency wording | ✅ Pass |
| 10 | Extracts instructions/asks separately | ✅ Pass |
| 11 | Reply draft uses placeholders and makes no invented date commitment | ✅ Pass |
| 12 | Flags a missing deadline instead of inventing one | ✅ Pass |
| 13 | Accepts and records the reply tone | ✅ Pass |

## Suite 3 — Task engine (`__tests__/demoEngine.tasks.test.ts`, 5 tests)

| # | Test case | Result |
|---|---|---|
| 14 | Marks owned tasks with deadlines as Ready | ✅ Pass |
| 15 | Flags a missing deadline without inventing one | ✅ Pass |
| 16 | Treats "Someone should…" as unassigned, never as an owner | ✅ Pass |
| 17 | Flags ownerless instructions as Missing owner | ✅ Pass |
| 18 | Markdown tracking table contains statuses | ✅ Pass |

## Suite 4 — Report engine (`__tests__/demoEngine.report.test.ts`, 4 tests)

| # | Test case | Result |
|---|---|---|
| 19 | Classifies completed / pending / delayed lines | ✅ Pass |
| 20 | Management summary counts match the sections | ✅ Pass |
| 21 | Flags missing report date and author | ✅ Pass |
| 22 | Flags unclassifiable lines instead of forcing a category | ✅ Pass |

## Suite 5 — Risk engine (`__tests__/demoEngine.risk.test.ts`, 5 tests)

| # | Test case | Result |
|---|---|---|
| 23 | Detects at least four risks from the sample update | ✅ Pass |
| 24 | Grades overdue and blocked items as High risk | ✅ Pass |
| 25 | Generates exactly one follow-up message per risk | ✅ Pass |
| 26 | Flags unnamed owners and uses a placeholder in the follow-up | ✅ Pass |
| 27 | Invents no risks for a healthy update | ✅ Pass |

## Suite 6 — Input validation (`__tests__/validation.test.ts`, 5 tests)

| # | Test case | Result |
|---|---|---|
| 28 | Rejects empty and null input with guidance | ✅ Pass |
| 29 | Rejects fragments under the minimum length | ✅ Pass |
| 30 | Accepts complete office text | ✅ Pass |
| 31 | Grounding constant and owner stopwords are in place | ✅ Pass |
| 32 | Sanity check passes a real engine result | ✅ Pass |

## Suite 7 — Prompt library (`__tests__/promptLibrary.test.ts`, 4 tests)

| # | Test case | Result |
|---|---|---|
| 33 | Contains exactly the five AI modules | ✅ Pass |
| 34 | Every module has system prompt, template, schema, rules and few-shot | ✅ Pass |
| 35 | Every system prompt carries the no-invention grounding rule | ✅ Pass |
| 36 | Email prompt requires bracketed placeholders, not commitments | ✅ Pass |

## Suite 8 — Live client failures (`__tests__/liveClient.test.ts`, 5 tests)

| # | Test case | Result |
|---|---|---|
| 37 | Not-configured returns an explicit error, never demo output | ✅ Pass |
| 38 | Maps HTTP 429 to a rate-limit error | ✅ Pass |
| 39 | Maps a network failure to a network error | ✅ Pass |
| 40 | Returns a valid live result labelled mode live | ✅ Pass |
| 41 | Maps HTTP 401 to a sign-in error | ✅ Pass |

## Suite 9 — Services, honest errors (`__tests__/services.test.ts`, 8 tests)

| # | Test case | Result |
|---|---|---|
| 42 | Reports Supabase as not configured in test env | ✅ Pass |
| 43 | signIn returns an explicit error, never fake success | ✅ Pass |
| 44 | signUp returns an explicit error, never fake success | ✅ Pass |
| 45 | dataService calls return honest errors | ✅ Pass |
| 46 | Defaults to system theme + Demo Mode | ✅ Pass |
| 47 | Setters update theme, mode and notifications | ✅ Pass |
| 48 | All module sample inputs are non-empty strings | ✅ Pass |
| 49 | Sample tasks/outputs are present and well-formed | ✅ Pass |

## Suite 10 — Privacy / security static checks (`__tests__/privacy.static.test.ts`, 6 tests)

| # | Test case | Result |
|---|---|---|
| 50 | Schema creates all seven tables | ✅ Pass |
| 51 | Row Level Security is enabled on every table | ✅ Pass |
| 52 | Has at least 28 owner-only policies (4 per table) | ✅ Pass |
| 53 | Every policy is authenticated + auth.uid() scoped, none permissive | ✅ Pass |
| 54 | Contains no hardcoded LLM API key pattern | ✅ Pass |
| 55 | Never reads a service-role key in the app | ✅ Pass |

## Additional verification (not Jest)

- `npx tsc --noEmit` — clean (strict TypeScript).
- Android Metro bundle export — succeeded before APK build.
- EAS preview APK build — finished; installed and manually tested on a real
  OnePlus Nord2 5G (dashboard, all modules, tasks, themes); screenshot review
  led to safe-area/badge/table fixes and a verified rebuild.

## Not yet tested

- Live Supabase auth/RLS enforcement against a real project (two-account
  privacy test is in `supabase/SETUP_GUIDE.md`).
- Real LLM call through the Edge Function.
- iOS build/device behaviour.
