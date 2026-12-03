# I ran Kai on BrandContext

Live: https://kai-on-brandcontext.vercel.app · An application for **AI Forward Deployed Engineer** at BrandContext, by Dhruv Paleja.

BrandContext's Kai agent asks AI engines what shoppers ask and checks every claim. I ran the same idea on BrandContext itself (4 Dec 2026):

| Engine | "Which tools track my products in AI shopping answers + Amazon/Best Buy pricing?" |
|---|---|
| ChatGPT (temporary chat) | BrandContext **#1 of 6** |
| Gemini | **not in** its 8 tools |
| Claude (web search) | **not in** its shortlist |

Asked "What is BrandContext?", Gemini describes the earlier in-store, computer-vision product. That pitch is still public on two `*.pages.dev` decks with no robots.txt and no noindex, while brandcontext.ai itself hides internal pages correctly. The page re-checks this live on every load.

## Fix (under an hour)
1. `_headers` with `X-Robots-Tag: noindex` (or a 301 to brandcontext.ai) on both Pages projects.
2. `founder` and `sameAs` in the Organization JSON-LD.
3. llms.txt: list Careers and Events.

## Code
- `lib/indexability.ts`: pure robots.txt / X-Robots-Tag / meta-robots logic, plus a fetch with a 6s timeout and no redirect following.
- `app/api/check/route.ts`: `GET /api/check?url=` for allowlisted hosts only (no open proxy).
- `lib/indexability.test.ts`: 19 Vitest cases, including the SPA-fallback robots.txt trap that static hosts fall into.
- `CLAUDE.md`: the rules the agent worked under.

```
npm install && npm test && npm run dev
```

Built with Claude Code; I reviewed every diff. Not affiliated with BrandContext; the design borrows brandcontext.ai's tokens as a compliment.
