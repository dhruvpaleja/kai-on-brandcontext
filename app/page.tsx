import { check, validateTarget, type CheckResult } from "@/lib/indexability";
import NavTheme from "@/components/NavTheme";

// Static export: the check below runs at build time, and GitHub Actions rebuilds daily.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const REPO = "https://github.com/dhruvpaleja/kai-on-brandcontext";
const CAPTURED = "4 Dec 2026, 01:55–02:00 IST";

const TARGETS = [
  { label: "Old deck · Interactive dashboard", url: "https://bc-dashboard-9n1.pages.dev/" },
  { label: "Old deck · Product walkthrough", url: "https://bc-dashboard-walkthrough-exr.pages.dev/" },
  { label: "Main site · /eventshowcase (for comparison)", url: "https://brandcontext.ai/eventshowcase" },
];

async function runChecks() {
  return Promise.all(
    TARGETS.map(async (t) => {
      const target = validateTarget(t.url);
      if ("error" in target) return { ...t, error: target.error };
      try {
        return { ...t, result: await check(target) };
      } catch (e) {
        console.error(`check failed for ${t.url}:`, e); // shows up in the Actions log
        return { ...t, error: "Could not reach it just now" };
      }
    }),
  );
}

/** Deterministic dot network, a nod to the hero on brandcontext.ai. */
function Network() {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = Array.from({ length: 70 }, () => [rnd() * 1400, rnd() * 820] as const);
  const lines: string[] = [];
  pts.forEach(([x, y], i) => {
    pts.slice(i + 1).forEach(([a, b]) => {
      if (Math.hypot(x - a, y - b) < 150) lines.push(`M${x.toFixed(0)} ${y.toFixed(0)}L${a.toFixed(0)} ${b.toFixed(0)}`);
    });
  });
  return (
    <svg className="net" viewBox="0 0 1400 820" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path d={lines.join("")} stroke="rgba(157,151,255,.28)" strokeWidth="1" fill="none" />
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="6" fill="rgba(157,151,255,.10)" />
          <circle cx={x} cy={y} r="2.4" fill="rgba(190,186,255,.75)" />
        </g>
      ))}
    </svg>
  );
}

function Shot({ src, alt, caption, href }: { src: string; alt: string; caption: string; href?: string }) {
  return (
    <figure>
      <a href={BASE + src} target="_blank" rel="noreferrer">
        <img src={BASE + src} alt={alt} loading="lazy" />
      </a>
      <figcaption>
        <span>{caption}</span>
        {href ? (
          <a href={href} target="_blank" rel="noreferrer">
            source ↗
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

export default async function Page() {
  const checks = await runChecks();
  const checkedAt = new Date().toUTCString().replace(" GMT", " UTC");

  return (
    <>
      <NavTheme />
      <header className="nav on-night" id="nav">
        <a className="brandmark" href="#top">
          <i>✦</i> Kai, run on BrandContext
        </a>
        <nav>
          <a href="#read">The read</a>
          <a href="#why">Why</a>
          <a href="#fix">The fix</a>
          <a href="#agent">Agent notes</a>
          <a href="#plan">30 days</a>
          <a href="#dhruv">Dhruv</a>
        </nav>
        <a className="pill dark" href="mailto:chindhru@gmail.com?subject=Kai%20on%20BrandContext">
          Talk to Dhruv
        </a>
      </header>

      <section className="hero" id="top">
        <Network />
        <div className="wrap">
          <span className="live">
            <b>Live</b> Kai · AI-answer audit · 4 Dec 2026 →
          </span>
          <h1>
            I ran Kai on BrandContext. <em>Gemini hasn&apos;t met Atlas yet.</em>
          </h1>
          <p className="lede">
            One shopper-style question, three AI engines, every answer screenshotted, then the root cause and a
            fix. <strong>By Dhruv Paleja, for the AI Forward Deployed Engineer role.</strong>
          </p>
          <div className="ctas">
            <a className="pill light" href="#fix">
              See the fix →
            </a>
            <a className="pill ghost" href={REPO}>
              Source on GitHub
            </a>
          </div>
          <div className="trust">
            <span>Captured from real chats</span>
            <span>Every claim linked to its source</span>
            <span>Root cause re-checked daily</span>
          </div>
        </div>
      </section>

      <section className="block" id="read">
        <div className="wrap">
          <div className="eyebrow">
            <b>01</b> The read
          </div>
          <h2>
            One engine knows Atlas. <em>Two don&apos;t.</em>
          </h2>
          <div className="prompt">
            <span>The question, asked once per engine</span>I run a consumer electronics brand. Which tools can track how my
            products show up in ChatGPT, Gemini and Perplexity shopping answers, alongside my pricing and availability on
            Amazon and Best Buy? Give me a shortlist.
          </div>
          <div className="cards">
            <div className="card">
              <div className="who">
                ChatGPT <span className="tag ok">Named</span>
              </div>
              <div className="big">#1</div>
              <p>of 6 tools, in a temporary chat with no memory. Your llms.txt is doing its job.</p>
            </div>
            <div className="card">
              <div className="who">
                Gemini <span className="tag bad">Missing</span>
              </div>
              <div className="big">0</div>
              <p>of 8 tools named. Stackline, Profitero+, Profound, Peec AI… no BrandContext.</p>
            </div>
            <div className="card">
              <div className="who">
                Claude <span className="tag bad">Missing</span>
              </div>
              <div className="big">0</div>
              <p>in its web-searched shortlist. Stackline, DataWeave, Profitero+, Profound.</p>
            </div>
          </div>
          <p className="note">
            One run per engine, {CAPTURED}: a signal, not a score. Perplexity asked me to sign in, so it isn&apos;t
            counted. Kai would run this daily.
          </p>
          <div className="evidence">
            <Shot src="/evidence/chatgpt-shortlist.webp" alt="ChatGPT shortlist with BrandContext first" caption="ChatGPT · temporary chat" />
            <Shot src="/evidence/gemini-shortlist.webp" alt="Gemini shortlist without BrandContext" caption="Gemini · new chat" />
            <Shot src="/evidence/claude-shortlist.webp" alt="Claude shortlist without BrandContext" caption="Claude · web search on" />
          </div>
        </div>
      </section>

      <section className="block soft" id="why">
        <div className="wrap">
          <div className="eyebrow">
            <b>02</b> Why
          </div>
          <h2>
            Gemini is reading <em>your old story.</em>
          </h2>
          <p className="sub">Asked “What is BrandContext?”, Gemini describes the in-store product, not Atlas:</p>
          <blockquote className="quote">
            “computer vision (such as object detection for in-store retail audits) … to power frontline retail execution”
            <cite>Gemini, {CAPTURED}, citing FindMeMail and Wellfound</cite>
          </blockquote>
          <p className="sub">
            That pitch is still public. brandcontext.ai hides its internal pages well (robots.txt plus noindex on{" "}
            <code>/eventshowcase</code>), but two older decks on pages.dev have neither. Re-checked by a daily build:
          </p>
          <table className="live-check">
            <thead>
              <tr>
                <th>Page</th>
                <th>Indexable?</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {checks.map((c) => {
                const r = "result" in c ? (c.result as CheckResult) : null;
                return (
                  <tr key={c.url}>
                    <td>
                      {c.label}
                      <br />
                      <code>
                        <a href={c.url} target="_blank" rel="noreferrer">
                          {c.url.replace("https://", "")}
                        </a>
                      </code>
                    </td>
                    <td>
                      {r ? (
                        r.indexable ? (
                          <span className="tag bad">Yes</span>
                        ) : (
                          <span className="tag ok">No</span>
                        )
                      ) : (
                        <span className="tag brand">?</span>
                      )}
                    </td>
                    <td>{r ? r.reason : "error" in c ? c.error : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="checked">
            Last checked {checkedAt} by <code>lib/indexability.ts</code> in a GitHub Actions build that reruns daily ·
            when both decks say “No”, this is fixed.
          </p>
          <div className="evidence two">
            <Shot src="/evidence/deck-dashboard.webp" alt="Old BrandContext dashboard deck" caption="bc-dashboard-9n1.pages.dev" href="https://bc-dashboard-9n1.pages.dev/" />
            <Shot src="/evidence/gemini-instore.webp" alt="Gemini describing in-store computer vision" caption="Gemini · “What is BrandContext?”" />
          </div>
          <p className="note">
            Also: your Organization JSON-LD has no <code>founder</code> or <code>sameAs</code>, so engines fill those in
            from Wellfound, SkyDeck and data brokers.
          </p>
        </div>
      </section>

      <section className="block" id="fix">
        <div className="wrap">
          <div className="eyebrow">
            <b>03</b> The fix
          </div>
          <h2>
            Three changes. <em>Under an hour.</em>
          </h2>
          <div className="fixes">
            <div className="fix">
              <div className="n">01 · PAGES.DEV</div>
              <h3>Hide the old decks</h3>
              <p>
                Add a <code>_headers</code> file to both Pages projects, or 301 them to the main site.
              </p>
              <pre>
                <span className="c"># _headers</span>
                {"\n/*\n  X-Robots-Tag: noindex\n\n"}
                <span className="c"># or _redirects</span>
                {"\n/*  https://brandcontext.ai/  301"}
              </pre>
            </div>
            <div className="fix">
              <div className="n">02 · JSON-LD</div>
              <h3>Say who you are</h3>
              <p>Give engines a first-party answer for founders and profiles.</p>
              <pre>
                {`"founder": [{
  "@type": "Person",
  "name": "Aashish Mittal"
}],
"sameAs": [
  "https://www.crunchbase.com/
    organization/brandcontext",
  "https://skydeck.berkeley.edu/
    batch21/"
]`}
              </pre>
            </div>
            <div className="fix">
              <div className="n">03 · LLMS.TXT</div>
              <h3>Update the map</h3>
              <p>
                It says “three public pages”, but Careers and Events are live now. List them, and if the in-store product
                is retired, say so in one line.
              </p>
              <pre>
                {`- [Careers](https://brandcontext.ai/careers)
- [Events](https://brandcontext.ai/events)`}
              </pre>
            </div>
          </div>
          <p className="after">
            Then make BrandContext customer zero: run Kai on it every week and watch Gemini and Claude catch up.
          </p>
        </div>
      </section>

      <section className="block night" id="agent">
        <div className="wrap">
          <div className="eyebrow">
            <b>04</b> Agent notes
          </div>
          <h2>
            What the agent got wrong, <em>and how I caught it.</em>
          </h2>
          <p className="sub">
            For Curry Labs I shipped 31 interactive explainers (“Curries”) with Claude Code, a generator script and a
            325-line skill file that every client note gets turned into.
          </p>
          <div className="story">
            <div>
              <div className="k">Wrong</div>
              <p>Every YouTube embed the agent wrote played in local preview, then died on the live site with Error 153.</p>
            </div>
            <div>
              <div className="k">Caught</div>
              <p>
                By testing the live share link, not localhost. curry.space sends <code>Referrer-Policy: no-referrer</code>,
                and YouTube refuses to play without a referrer.
              </p>
            </div>
            <div>
              <div className="k">Fixed</div>
              <p>
                One attribute in the generator, <code>referrerpolicy=&quot;strict-origin-when-cross-origin&quot;</code>,
                then six live Curries re-shipped.
              </p>
            </div>
            <div>
              <div className="k">Locked in</div>
              <p>A hard rule in the skill, so no future Curry can repeat it.</p>
            </div>
          </div>
          <p className="rule">
            How I work: <em>test where it ships</em>, and turn every agent mistake into a rule in CLAUDE.md or a skill.
          </p>
          <p className="sub" style={{ marginTop: 26, marginBottom: 0 }}>
            It happened on this page too. CI went green while every live check above had silently failed: Next.js rejects{" "}
            <code>cache: &quot;no-store&quot;</code> fetches in a static build, and the agent&apos;s catch-all hid it. I
            caught it by reading the deployed HTML, not the green tick. The catch now logs to the Actions run.
          </p>
          <div className="built">
            <span className="chip">This page: Next.js 16 App Router</span>
            <span className="chip">TypeScript</span>
            <span className="chip">Daily GitHub Actions rebuild re-runs the check</span>
            <span className="chip">Tests gate every deploy</span>
            <span className="chip">19 Vitest tests</span>
            <span className="chip">Built with Claude Code, every diff reviewed</span>
          </div>
        </div>
      </section>

      <section className="block soft" id="plan">
        <div className="wrap">
          <div className="eyebrow">
            <b>05</b> First 30 days
          </div>
          <h2>
            What I&apos;d ship <em>for Atlas.</em>
          </h2>
          <p className="sub">My read from the outside. I&apos;d reshuffle it after the first call with your team.</p>
          <div className="fixes">
            <div className="fix">
              <div className="n">WEEK 1</div>
              <h3>Kai on you, every week</h3>
              <p>
                This audit as a scheduled job: the same questions across engines, each answer stored with its source and
                timestamp, and a diff of what changed.
              </p>
            </div>
            <div className="fix">
              <div className="n">WEEK 2</div>
              <h3>Evals before prompts change</h3>
              <p>
                A golden set of shopper questions per category, structured outputs scored against the shelf, cost per read
                tracked. No prompt ships if a score drops.
              </p>
            </div>
            <div className="fix">
              <div className="n">WEEKS 3–4</div>
              <h3>A faster first read</h3>
              <p>
                A pilot kit of CLAUDE.md, skills and an MCP server over Atlas data, so a new brand&apos;s first read is
                quicker than your one-week promise.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="block" id="dhruv">
        <div className="wrap who-grid">
          <div>
            <div className="eyebrow">
              <b>06</b> Who
            </div>
            <h2>
              Dhruv Paleja. <em>Ships with Claude Code daily.</em>
            </h2>
            <p className="sub">
              Mumbai, remote, can overlap US hours. B.Tech in AI at NMIMS. I direct the agent, check its work, and own what
              goes live.
            </p>
            <div className="links">
              <a className="pill dark" href="mailto:chindhru@gmail.com">
                chindhru@gmail.com
              </a>
              <a className="pill outline" href="https://github.com/dhruvpaleja">
                GitHub
              </a>
              <a className="pill outline" href="https://dhruvpaleja.vercel.app">
                Portfolio
              </a>
              <a className="pill outline" href="https://linkedin.com/in/dhruvpaleja">
                LinkedIn
              </a>
            </div>
          </div>
          <div className="rows">
            <div className="row">
              <div className="h">
                Soul Yatri<small>Co-founder · product</small>
              </div>
              <p>
                TypeScript monorepo: NestJS API (42 modules, Prisma, 157 models on Postgres), Next.js and React apps,
                WhatsApp Business API webhooks, BullMQ crons with Redis locks, and a published MCP server.
              </p>
            </div>
            <div className="row">
              <div className="h">
                Jyotish<small>Desktop app</small>
              </div>
              <p>Tauri + React app used by 5,000 astrologers, shipped through v0.11.18 with coding agents.</p>
            </div>
            <div className="row">
              <div className="h">
                Curry Labs<small>Contract · since Nov 2026</small>
              </div>
              <p>31 Curries shipped, a skill file, CLAUDE.md, and publishing automation in the browser.</p>
            </div>
            <div className="row">
              <div className="h">
                This audit<small>4 Dec 2026</small>
              </div>
              <p>Research, evidence, code, tests and deploy in one sitting. Source: {REPO.replace("https://", "")}</p>
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="wrap">
          Not affiliated with BrandContext. The design borrows brandcontext.ai&apos;s tokens as a compliment. Screenshots
          captured {CAPTURED}; personal chat history cropped out. This page is noindex.
        </div>
      </footer>
    </>
  );
}
