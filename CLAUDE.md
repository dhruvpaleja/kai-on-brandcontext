# CLAUDE.md: kai-on-brandcontext

One-page Next.js (App Router) report: an AI-answer audit of BrandContext, its root cause, and the fix.

## Rules for the agent
- Every claim on the page needs a source: a screenshot in `public/evidence/` or a live check. No invented numbers.
- Screenshots: crop out personal chat history and sidebars before committing.
- `lib/indexability.ts` stays pure first, network last. Any new rule gets a Vitest case in `lib/indexability.test.ts`.
- `/api/check` only fetches hosts in `ALLOWED_HOSTS`. Never widen it to arbitrary URLs (SSRF).
- Design tokens come from brandcontext.ai's `:root`. Don't add colours outside them.
- Before pushing: `npm test`, `npm run typecheck`, `npm run build`, then look at the page, not just the build log.
