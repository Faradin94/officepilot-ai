# OfficePilot AI — Interview Talking Points

For Faradin Awati. Everything here is honest: Demo Mode works on-device
today; Live AI + Supabase are code-complete and awaiting backend setup.
Say that plainly — interviewers respect it more than overclaiming.

## 30-second pitch

> "I built OfficePilot AI, an Android app that turns meeting notes,
> emails, and task lists into structured action plans. Its core rule is
> that it never invents owners or deadlines — if something is missing,
> it flags it for confirmation instead of guessing. It's built with
> React Native and TypeScript, has six modules, a prompt library with
> JSON schemas and validation, 55 automated tests, and a Supabase
> backend with row-level security ready to connect. The APK is installed
> on my phone — I can show you."

## 2-minute pitch

> "The problem I wanted to solve is that office work is full of
> unstructured text — meeting notes, long emails, task lists — and
> generic AI chatbots often invent details when summarising it, like
> assigning an owner or deadline that was never agreed. In an office,
> a fabricated commitment is worse than no summary.
>
> So I built OfficePilot AI around one rule: the source text is the
> only truth. It has six modules — a dashboard, Meeting Intelligence
> that extracts decisions and action items, Email Intelligence that
> finds urgent asks and drafts replies with placeholders, a Smart Task
> Manager, a Daily Report Generator, and Risk Intelligence for delays
> and blockers. Whenever an owner or date is missing, the app flags
> 'Not specified — needs confirmation' instead of guessing.
>
> I built it in phases: first a Python prototype with five production
> prompts and tests, then a web prototype, then a real Android app in
> React Native and TypeScript. I reviewed eight design templates and
> built the approved one, with light and dark modes. The AI layer has
> two clearly labelled modes: Demo Mode, a deterministic on-device
> engine that works today, and Live Mode, which calls an LLM through a
> Supabase Edge Function so the API key never sits in the app. The
> backend schema and row-level security policies are written and
> tested statically; connecting the live Supabase project is the next
> step. There are 55 Jest tests plus 10 Python tests, and the APK is
> installed on my phone.
>
> What it taught me is that grounding is a product feature: the prompts,
> validation, extraction logic, and UI copy all have to enforce it
> together. That's exactly the kind of AI workflow work I want to do
> professionally."

## Likely interview Q&A (honest answers)

**Q: Is the AI real, or is it fake?**
A: Both modes are labelled honestly. Demo Mode is a deterministic
on-device engine — real extraction logic, not hard-coded answers; it
analyses whatever text you paste. Live Mode is implemented to call an
LLM through a Supabase Edge Function, but I haven't connected the
backend yet, so I don't claim it's live. The app never silently swaps
one for the other.

**Q: How do you stop the AI from hallucinating owners/dates?**
A: Three layers: the prompt instructs extraction-only with a JSON
schema; input validation rejects empty/too-short text; and the engine
has grounding rules — for example pronoun stopwords so "Someone should
book the room" is flagged as unassigned instead of assigning it to
"Someone". Missing values render as "Not specified — needs
confirmation".

**Q: Where is the API key stored?**
A: Never in the app. The app calls a Supabase Edge Function with the
user's JWT; the function reads the LLM key from server-side secrets.
The only values the app can hold are the Supabase URL and anon key,
which are safe because Row Level Security restricts every row to its
owner. I even have a test that greps the source for leaked secrets.

**Q: What does your database look like?**
A: Seven tables — profiles, tasks, meetings, meeting action items,
email drafts, reports, AI activity history — with 28 owner-only RLS
policies and no anonymous access. It's code-complete and statically
tested; running it against a live Supabase project is the next step,
and I have a setup guide plus a two-account RLS self-test written.

**Q: How did you test it?**
A: 55 Jest tests in 10 suites covering the engine per module,
validation, prompt library, Live-client failure modes with mocked
fetch, and "no fake success" behaviour when the backend isn't
configured. Plus 10 Python tests on the prototype, TypeScript
typechecking, bundle verification each phase, and manual testing of
the APK on my own phone. Gaps I'll admit: no live-backend test yet and
no automated UI tests.

**Q: Why React Native / Expo?**
A: One TypeScript codebase for Android now, with iOS and web as
roadmap options, and EAS cloud builds meant I could produce a real APK
without a local Android SDK. It kept cost at zero, which mattered.

**Q: How did you handle design?**
A: I produced eight dashboard templates, iterated on feedback toward a
premium iPhone-like feel, got one approved — "Pearl iOS" — and built
exactly that, including a matching dark mode. Approving design before
building avoided UI rework.

**Q: What was the hardest bug / lesson?**
A: During the TypeScript port, my assertions caught the engine treating
"Someone" as a task owner. Small bug, big lesson: grounding rules need
tests, not just good intentions. That's why the test suite emphasises
missing-information behaviour.

**Q: What would you do next?**
A: Connect Supabase and run the RLS self-test, enable Live AI and
compare its output quality against Demo Mode on the same inputs, add
iOS/web builds, and only then consider integrations like calendar or
email — with explicit user consent.

**Q: Is anyone using it? What are the metrics?**
A: It's a portfolio product, so I don't claim users or revenue. The
86% productivity score in screenshots is sample data. What I can show
is a working APK, the code, the prompt library, and the tests.

## Demo script (showing the app to a recruiter, ~3 minutes)

1. **Dashboard (20s):** "This is OfficePilot AI on my phone. Dashboard
   shows productivity score, pending/due/at-risk, and the six modules.
   Notice the DEMO MODE badge — the app always labels which AI mode is
   running."
2. **Meeting Intelligence (60s):** Load sample notes → Analyse. "It
   extracted the summary, two confirmed decisions, and an action table
   with owners and deadlines. See Rahul's task — no deadline in the
   notes, so it says 'Not specified — needs confirmation' instead of
   inventing one. And the budget action has no owner, so it's flagged
   in Missing Information."
3. **Email Intelligence (40s):** Load sample → Analyse. "Urgent asks
   and the deadline are pulled out, and the reply draft uses
   placeholders like [Sender name] and [confirm date] so nothing false
   gets sent."
4. **Smart Tasks (30s):** "Tasks can be added manually or extracted
   from pasted instructions, with a confirm step before adding.
   Overdue and at-risk items are badged."
5. **More / Settings (20s):** "Daily Reports and Risk Intelligence
   live here; settings has light/dark themes and shows the backend
   connection status honestly — Supabase code is ready, live
   connection is my next step."
6. **Close (10s):** "55 automated tests, prompt library with schemas
   and validation, API keys kept server-side. Happy to walk through
   the code or the prompts."
