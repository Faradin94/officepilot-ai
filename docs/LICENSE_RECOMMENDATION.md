# License Recommendation — awaiting owner approval

**Status: no license published.** The owner asked that no license be added
until explicitly approved. Until then the repository is "all rights
reserved" by default copyright law, and the README says so. This document
records the recommendation and the trade-offs for that decision.

## Recommendation: MIT License

For a recruiter-facing portfolio project, MIT is the best fit:

**Pros**
- Shortest, most recognised permissive license; recruiters and hiring
  managers understand it instantly.
- Lets anyone clone, run, learn from and reuse the code with attribution —
  exactly the signal a portfolio project wants to send.
- Compatible with the whole stack (React Native, Expo, Supabase client are
  MIT/Apache-family).
- No copyleft obligations that could make an employer nervous about even
  reading the code.

**Cons**
- Anyone may reuse the code commercially without payment or permission
  (attribution only). For a portfolio piece this is usually acceptable; it
  would matter if OfficePilot AI becomes a paid product.
- No patent grant and no trademark protection.

## Alternatives considered

### Apache License 2.0
- **Pros:** MIT-like permissiveness plus an explicit patent grant and
  trademark non-grant; common in larger corporate open source.
- **Cons:** longer and more legalistic; the patent clause is unnecessary
  weight for a solo portfolio project; slightly less instantly recognisable
  to non-technical readers.

### Proprietary / no license (current state)
- **Pros:** full control; nobody may legally reuse the code; keeps every
  future commercial option open.
- **Cons:** other developers cannot legally clone-and-run beyond viewing,
  which weakens the "try it yourself" portfolio value; some employers'
  policies discourage reviewing unlicensed code; GitHub shows no license
  badge, which looks unfinished.

### GPL / AGPL (copyleft) — not recommended here
- **Pros:** derivatives must stay open source.
- **Cons:** deters exactly the commercial/employer audience this portfolio
  targets; complicates future productisation.

## If MIT is approved

1. Add a `LICENSE` file with the standard MIT text, copyright
   "Faradin Awati" and the year of first publication.
2. Replace the README license section with "MIT — see LICENSE".
3. Add the license to the GitHub release notes (see
   [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md)).

Until approval: **do not add a LICENSE file and do not claim any license in
the README or release notes.**
