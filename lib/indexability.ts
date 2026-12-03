// Can a search engine or AI crawler index this URL?
// Pure functions first (tested in indexability.test.ts), network last.

export const ALLOWED_HOSTS = [
  "brandcontext.ai",
  "bc-dashboard-9n1.pages.dev",
  "bc-dashboard-walkthrough-exr.pages.dev",
] as const;

export type Target = { url: URL };

/** Only https URLs on the allowlist: this endpoint must never become an open proxy. */
export function validateTarget(input: string | null): Target | { error: string } {
  if (!input) return { error: "Missing ?url=" };
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return { error: "Not a valid URL" };
  }
  if (url.protocol !== "https:") return { error: "Only https URLs are checked" };
  if (url.username || url.password || url.port) return { error: "No credentials or ports" };
  if (!(ALLOWED_HOSTS as readonly string[]).includes(url.hostname)) {
    return { error: `Host not on the allowlist: ${url.hostname}` };
  }
  return { url };
}

/** Static hosts often answer /robots.txt with their SPA index.html. That is not a robots file. */
export function isRealRobotsTxt(body: string, contentType: string | null): boolean {
  const ct = (contentType ?? "").toLowerCase();
  if (ct.includes("text/html")) return false;
  if (/^\s*<(!doctype|html)/i.test(body)) return false;
  return /^\s*(user-agent|disallow|allow|sitemap)\s*:/im.test(body);
}

/** Disallow rules that apply to a user agent (exact group, falling back to `*`). */
export function disallowsFor(robots: string, userAgent: string): string[] {
  const groups: { agents: string[]; disallow: string[] }[] = [];
  let current: { agents: string[]; disallow: string[] } | null = null;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) {
        current = { agents: [], disallow: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (key === "disallow" && current && value) current.disallow.push(value);
    }
  }
  const ua = userAgent.toLowerCase();
  const exact = groups.filter((g) => g.agents.includes(ua));
  const chosen = exact.length ? exact : groups.filter((g) => g.agents.includes("*"));
  return chosen.flatMap((g) => g.disallow);
}

export function isPathBlocked(robots: string, path: string, userAgent = "*"): boolean {
  return disallowsFor(robots, userAgent).some((rule) => path.startsWith(rule));
}

export function metaRobots(html: string): string | null {
  const tag = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i)?.[0];
  return tag?.match(/content=["']([^"']*)["']/i)?.[1] ?? null;
}

export type Signals = {
  url: string;
  status: number;
  location: string | null;
  xRobotsTag: string | null;
  metaRobots: string | null;
  robotsTxt: string | null; // null when the host has no real robots.txt
};

export type Verdict = { indexable: boolean; reason: string };

export function judge(s: Signals, userAgent = "Googlebot"): Verdict {
  if (s.status >= 300 && s.status < 400) {
    return { indexable: false, reason: `Redirects to ${s.location ?? "another URL"}` };
  }
  if (s.status >= 400) return { indexable: false, reason: `Returns ${s.status}` };
  if (s.xRobotsTag && /noindex|none/i.test(s.xRobotsTag)) {
    return { indexable: false, reason: `X-Robots-Tag: ${s.xRobotsTag}` };
  }
  if (s.metaRobots && /noindex|none/i.test(s.metaRobots)) {
    return { indexable: false, reason: `<meta robots="${s.metaRobots}">` };
  }
  const path = new URL(s.url).pathname;
  if (s.robotsTxt && isPathBlocked(s.robotsTxt, path, userAgent)) {
    return { indexable: false, reason: `robots.txt blocks ${path}` };
  }
  const robotsNote = s.robotsTxt ? "robots.txt allows it" : "no robots.txt";
  return { indexable: true, reason: `${s.status} OK, no noindex, ${robotsNote}` };
}

export type CheckResult = Signals & Verdict & { checkedAt: string };

/** Network part. Six-second timeout, no redirect following, nothing but allowlisted hosts. */
export async function check(target: Target, fetchImpl: typeof fetch = fetch): Promise<CheckResult> {
  const { url } = target;
  const opts = { redirect: "manual" as const, signal: AbortSignal.timeout(6000), cache: "no-store" as const };
  const res = await fetchImpl(url.toString(), opts);
  const html = res.status < 300 ? await res.text() : "";
  let robotsTxt: string | null = null;
  try {
    const r = await fetchImpl(`${url.origin}/robots.txt`, opts);
    const body = await r.text();
    robotsTxt = r.ok && isRealRobotsTxt(body, r.headers.get("content-type")) ? body : null;
  } catch {
    robotsTxt = null;
  }
  const signals: Signals = {
    url: url.toString(),
    status: res.status,
    location: res.headers.get("location"),
    xRobotsTag: res.headers.get("x-robots-tag"),
    metaRobots: metaRobots(html),
    robotsTxt,
  };
  return { ...signals, ...judge(signals), checkedAt: new Date().toISOString() };
}
