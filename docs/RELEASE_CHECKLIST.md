# OfficePilot AI — GitHub Publication & Release Checklist

Repository (planned): **`officepilot-ai`**
Description: *AI-powered mobile office productivity assistant demonstrating
practical prompt engineering, structured AI workflows, task extraction,
meeting intelligence, email automation and business reporting.*

> Nothing in this checklist authorises publication by itself. The owner must
> explicitly approve creating the public repository, pushing code, and
> publishing a release.

## 1. Pre-publish security scan

- [ ] Grep the whole repo for API-key patterns (`sk-`, `api[_-]?key`,
      `Bearer `, long token-like strings) — only documentation warnings may
      match.
- [ ] Grep for `service_role` / `service-role` — mentions may exist only as
      warnings in docs/comments; no key value anywhere.
- [ ] Confirm no `.env` file exists in the repo; `.env.example` contains
      placeholders only (empty Supabase URL/anon key).
- [ ] Confirm `.gitignore` covers `.env*` (except `.env.example`),
      `node_modules/`, `.expo/`, `dist/`, keystores (`*.jks`, `*.p12`,
      `*.key`, `*.pem`).
- [ ] Check git history, not just the working tree, for anything sensitive
      (`git log -p | grep -iE "sk-|service_role|password"`).
- [ ] Confirm all sample data is fictional — no real names, emails, company
      data or screenshots containing personal notifications.
- [ ] Confirm screenshots show no personal status-bar content (cropped).
- [ ] Run the static privacy tests: `npm test` (suite
      `privacy.static.test.ts` must pass).

## 2. Code checks

- [ ] `npm install` from a clean clone works.
- [ ] `npm test` — all suites pass (55 tests at v1.0.0).
- [ ] `npm run typecheck` — clean.
- [ ] App starts in Expo Go / dev build; Demo Mode works with no `.env`.
- [ ] README setup instructions followed literally by a fresh reader.

## 3. Repository presentation

- [ ] Name: `officepilot-ai`; description as above.
- [ ] Topics: `react-native`, `expo`, `typescript`, `ai`,
      `prompt-engineering`, `productivity`, `supabase`, `mobile-app`,
      `llm`, `task-management`.
- [ ] README renders correctly: hero screenshot, demo GIF, screenshot table,
      architecture diagram (Mermaid), doc links all resolve.
- [ ] Demo walkthrough GIF present and honestly labelled as a screenshot
      slideshow (replace with a real screen recording when available).
- [ ] Dark-mode screenshots added when available.
- [ ] Social preview image uploaded (dashboard screenshot or app icon).
- [ ] `CONTRIBUTING.md` present; issue templates optional.

## 4. License gate

- [ ] Owner has approved a license (recommendation: MIT — see
      [LICENSE_RECOMMENDATION.md](LICENSE_RECOMMENDATION.md)).
- [ ] If approved: `LICENSE` file added, README license section updated.
- [ ] If not approved: no `LICENSE` file, README states license is to be
      decided. **Do not publish a license without approval.**

## 5. Version and release plan

- [ ] Version in `package.json` / `app.json` matches the tag (v1.0.0 first).
- [ ] Tag format: `v<major>.<minor>.<patch>` (e.g. `v1.0.0`).
- [ ] Release title: `OfficePilot AI v1.0.0 — First public portfolio release`.
- [ ] Attach the Android APK (EAS preview build) to the release with install
      instructions (allow "install unknown apps"), or link the EAS artifact.
- [ ] Changelog entry in `docs/CHANGELOG.md` matches the release.

### Release notes template

```markdown
## OfficePilot AI vX.Y.Z

AI-powered mobile office productivity assistant: meeting intelligence, email
intelligence, smart task extraction, daily reports and risk follow-ups —
with a hard rule: it never invents owners, dates or commitments.

### What's included
- 6 modules (Dashboard, Meetings, Email, Tasks, Reports, Risk)
- Demo Mode: on-device engine, clearly labelled simulated output
- Live AI + Supabase: code complete (Edge Function + RLS schema),
  connection pending — see README limitations
- 55 automated tests, all passing

### Try it
- Android APK attached below (install unknown apps permission required), or
- Clone and run: npm install && npm start

### Known limitations
- Demo Mode is rule-based, not a live LLM
- Live AI / cloud sync not yet connected to a backend
- Portfolio project — not commercial production software
```

## 6. Post-publish

- [ ] Verify the public repo in a private/incognito window: README, images,
      GIF and links all load; no file looks unintended.
- [ ] Add the repo link to LinkedIn profile/projects and resume.
- [ ] Pin the repository on the GitHub profile.
- [ ] Re-run the security grep on the published tree once.
