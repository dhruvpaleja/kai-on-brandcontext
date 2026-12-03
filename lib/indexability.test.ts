import { describe, expect, it } from "vitest";
import { check, disallowsFor, isPathBlocked, isRealRobotsTxt, judge, metaRobots, validateTarget } from "./indexability";

// Trimmed copy of brandcontext.ai/robots.txt as captured on 4 Dec 2026.
const BC_ROBOTS = `User-Agent: *
Allow: /
Disallow: /presentations/
Disallow: /eventshowcase

User-Agent: GPTBot
Allow: /
Disallow: /presentations/
Disallow: /eventshowcase
`;

const SPA_FALLBACK = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8"></head><body></body></html>`;

describe("validateTarget", () => {
  it("accepts allowlisted https hosts", () => {
    expect("url" in validateTarget("https://bc-dashboard-9n1.pages.dev/")).toBe(true);
  });
  it.each([
    [null, "Missing"],
    ["not a url", "valid"],
    ["http://brandcontext.ai/", "https"],
    ["https://evil.example/", "allowlist"],
    ["https://brandcontext.ai.evil.example/", "allowlist"],
    ["https://user:pw@brandcontext.ai/", "credentials"],
    ["https://brandcontext.ai:8443/", "ports"],
  ])("rejects %s", (input, msg) => {
    const r = validateTarget(input);
    expect("error" in r && r.error).toMatch(new RegExp(msg, "i"));
  });
});

describe("robots.txt parsing", () => {
  it("treats an SPA index.html served at /robots.txt as no robots file", () => {
    expect(isRealRobotsTxt(SPA_FALLBACK, "text/html; charset=utf-8")).toBe(false);
    expect(isRealRobotsTxt(SPA_FALLBACK, null)).toBe(false);
    expect(isRealRobotsTxt(BC_ROBOTS, "text/plain")).toBe(true);
  });
  it("uses the exact user-agent group, else falls back to *", () => {
    expect(disallowsFor(BC_ROBOTS, "GPTBot")).toEqual(["/presentations/", "/eventshowcase"]);
    expect(disallowsFor(BC_ROBOTS, "Googlebot")).toEqual(["/presentations/", "/eventshowcase"]);
    expect(disallowsFor("User-agent: Bingbot\nDisallow: /x", "Googlebot")).toEqual([]);
  });
  it("merges consecutive user-agent lines into one group", () => {
    const txt = "User-agent: a\nUser-agent: b\nDisallow: /private\n";
    expect(isPathBlocked(txt, "/private/deck", "b")).toBe(true);
  });
  it("ignores an empty Disallow (which means allow all)", () => {
    expect(isPathBlocked("User-agent: *\nDisallow:\n", "/anything")).toBe(false);
  });
});

describe("judge", () => {
  const base = { url: "https://bc-dashboard-9n1.pages.dev/", status: 200, location: null, xRobotsTag: null, metaRobots: null, robotsTxt: null };

  it("flags the old decks as indexable (the 4 Dec finding)", () => {
    expect(judge(base)).toEqual({ indexable: true, reason: "200 OK, no noindex, no robots.txt" });
  });
  it("is fixed by an X-Robots-Tag header", () => {
    expect(judge({ ...base, xRobotsTag: "noindex" }).indexable).toBe(false);
  });
  it("is fixed by a 301 to brandcontext.ai", () => {
    const v = judge({ ...base, status: 301, location: "https://brandcontext.ai/" });
    expect(v).toEqual({ indexable: false, reason: "Redirects to https://brandcontext.ai/" });
  });
  it("is fixed by a meta robots tag", () => {
    expect(judge({ ...base, metaRobots: "noindex, nofollow" }).indexable).toBe(false);
  });
  it("respects the main domain's robots.txt", () => {
    const v = judge({ ...base, url: "https://brandcontext.ai/presentations/q3", robotsTxt: BC_ROBOTS });
    expect(v).toEqual({ indexable: false, reason: "robots.txt blocks /presentations/q3" });
  });
});

describe("metaRobots", () => {
  it("reads either attribute order", () => {
    expect(metaRobots('<meta name="robots" content="noindex">')).toBe("noindex");
    expect(metaRobots("<meta content='noindex' name='robots'>")).toBe("noindex");
    expect(metaRobots("<title>x</title>")).toBe(null);
  });
});

describe("check (network mocked)", () => {
  it("combines page and robots responses", async () => {
    const fake = (async (u: string) => {
      if (u.endsWith("/robots.txt")) return new Response(SPA_FALLBACK, { headers: { "content-type": "text/html" } });
      return new Response("<html></html>", { status: 200 });
    }) as unknown as typeof fetch;
    const target = validateTarget("https://bc-dashboard-walkthrough-exr.pages.dev/");
    if ("error" in target) throw new Error(target.error);
    const r = await check(target, fake);
    expect(r.indexable).toBe(true);
    expect(r.robotsTxt).toBeNull();
  });
});
