# OfficePilot AI — Resume Bullets & LinkedIn Description

Honest scope reminder: Demo Mode (on-device engine) is fully working;
Live AI + Supabase are code-complete, pending backend connection.
Do not claim users, revenue, or live-backend usage.

## One-line version (skills/projects summary)

Built **OfficePilot AI**, a React Native/TypeScript Android app with six
AI-assisted office modules (meetings, email, tasks, reports, risk) that
extracts action items without ever inventing owners or deadlines;
55 automated tests; installable APK.

## Standard version (3–4 bullets)

**OfficePilot AI — AI Office Productivity Assistant** (Personal Project, 2026)

- Designed and built an Android app (React Native, Expo, TypeScript)
  with 6 modules — dashboard, Meeting Intelligence, Email Intelligence,
  Smart Tasks, Daily Reports, Risk Intelligence — converting unstructured
  office text into structured summaries, action tables, and follow-ups.
- Engineered a prompt library (system prompts, JSON output schemas,
  validation rules, few-shot examples) with a strict grounding rule:
  missing owners/deadlines are flagged "needs confirmation", never
  hallucinated; input validation rejects insufficient text.
- Implemented a clearly labelled Demo Mode (deterministic on-device
  engine) and a Live AI architecture via Supabase Edge Function
  (JWT-checked, LLM API key held only in server secrets; no silent
  fallback between modes).
- Wrote Supabase backend code: 7-table Postgres schema with Row Level
  Security (28 owner-only policies); auth/data services with honest
  not-configured behaviour. Built and installed the APK via Expo EAS;
  verified with 55 Jest tests + 10 Python tests.

## Detailed version (portfolio / project section, 6 bullets)

**OfficePilot AI — Your Intelligent Office Productivity Assistant**
React Native · Expo · TypeScript · Supabase · Prompt Engineering · Jest

- Took the product from Python prototype (engine + 5 production prompts
  + fictional sample dataset) through a web prototype to a real,
  installable Android app, in 8 verified phases (audit → scaffold →
  screens → AI layer → backend → tests → APK → portfolio).
- Built 6 modules: AI Dashboard (productivity ring, at-risk tracking),
  Meeting Intelligence (decisions + action-item table + missing-info
  flags), Email Intelligence (urgent asks + placeholder-safe reply
  drafts), Smart Task Manager (AI extraction with confirm-to-add),
  Daily Report Generator, Risk Intelligence.
- Enforced anti-hallucination grounding across prompts, validation, and
  extraction logic (e.g., pronoun stopwords so unassigned actions are
  flagged, not assigned to "Someone").
- Designed security-first architecture: LLM keys only in Edge Function
  secrets, RLS owner-only data access, secret-hygiene tests; honest
  Demo/Live labelling with no silent fallback.
- Ran an 8-template design process; built the approved "Pearl iOS"
  design with matching dark mode; verified on a physical device.
- Quality: 55/55 Jest tests (10 suites), 10/10 Python tests, strict
  TypeScript, per-phase bundle verification; full documentation
  (architecture, test report, changelog, setup guides). Zero-cost build
  using free tiers.

## LinkedIn project description

**OfficePilot AI — AI Office Productivity Assistant**

I built OfficePilot AI to solve a problem I kept seeing in office work:
meeting notes, emails, and task lists are full of actions, owners, and
deadlines — but they're buried in unstructured text, and generic AI
summaries often invent details that were never agreed.

OfficePilot AI turns that text into structured action plans across six
modules: an AI Dashboard, Meeting Intelligence (summary, confirmed
decisions, action-item table), Email Intelligence (urgent asks +
reply drafts), Smart Task Manager, Daily Report Generator, and Risk
Intelligence. Its core rule: it never invents an owner or a deadline.
Anything missing is flagged "Not specified — needs confirmation".

Built with React Native, Expo, and TypeScript, with a prompt library
(system prompts, JSON schemas, validation, few-shot examples), a
clearly labelled on-device Demo Mode, and a Live AI architecture using
a Supabase Edge Function so API keys stay server-side. The Supabase
schema uses Row Level Security with owner-only policies. Verified with
55 Jest tests and 10 Python tests; the APK is installed and running on
my Android phone.

This project demonstrates my work in prompt engineering, AI workflow
design, and building practical AI productivity tools end to end.
