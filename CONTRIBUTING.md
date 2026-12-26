# Contributing to OfficePilot AI

Thank you for your interest in OfficePilot AI. This is a portfolio project by
Faradin Awati demonstrating practical prompt engineering and structured AI
workflows. Contributions, issues and suggestions are welcome.

## Ground rules (non-negotiable)

These rules define the product. A change that breaks one will not be merged:

1. **Never invent facts.** Owners, dates, deadlines, decisions and
   commitments must come from the user's input only. Missing values are
   exactly `Not specified - needs confirmation` and are listed under missing
   information.
2. **Honest labelling.** Demo Mode output is always labelled as simulated;
   Live AI failures return explicit errors. Never silently substitute demo
   output for a failed live call.
3. **No secrets in the repo.** No API keys, tokens, `.env` files, or Supabase
   service-role keys — in code, tests, docs or commit history. The LLM key
   belongs only in Supabase Edge Function secrets.
4. **No real user data.** Sample data must stay fictional.
5. **Privacy by default.** Every new table needs RLS enabled with owner-only
   policies before it is used.

## Getting set up

Prerequisites: Node.js 20+, npm. No accounts or keys are needed for Demo
Mode.

```bash
git clone <repository-url>
cd officepilot-ai
npm install
npm start            # Expo dev server
npm test             # Jest — 55 tests
npm run typecheck    # tsc --noEmit
```

Optional backend setup: see `supabase/SETUP_GUIDE.md`. Copy `.env.example` to
`.env` with your own Supabase URL + anon key only.

## Making changes

1. Open an issue first for anything larger than a small fix, describing the
   problem and the proposed change.
2. Create a branch: `feature/<short-name>` or `fix/<short-name>`.
3. Keep changes focused; match the existing code style (TypeScript strict,
   functional components, shared UI primitives in `src/components/ui.tsx`).
4. If you touch a prompt in `src/ai/promptLibrary.ts`, update
   `docs/PROMPT_WORKFLOWS.md` in the same change, and keep the shared
   grounding block intact.
5. If you touch the demo engine, add or update tests in `__tests__/` —
   especially tests proving missing values are flagged, not invented.
6. Run `npm test` and `npm run typecheck` before opening a pull request.
   Both must pass.
7. Describe in the PR: what changed, why, how you tested it, and screenshots
   for any UI change (light and dark themes).

## Reporting bugs

Please include: device/OS, app version, module, the exact input text
(fictionalise anything private), expected vs actual output, and whether you
were in Demo Mode or Live AI.

## Security issues

Do not open a public issue for a security problem. Contact the owner via
LinkedIn (https://www.linkedin.com/in/mr-fardin-a-47b167175) with details,
and never include real keys or user data in the report.

## License

No license has been granted yet (see `docs/LICENSE_RECOMMENDATION.md`).
Contributions are accepted on the understanding that the owner may publish
the project under the license ultimately chosen.
