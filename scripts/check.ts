// Usage: node scripts/check.ts https://bc-dashboard-9n1.pages.dev/
// Same allowlisted check the page runs at build time.
import { check, validateTarget } from "../lib/indexability.ts";

const target = validateTarget(process.argv[2] ?? null);
if ("error" in target) {
  console.error(target.error);
  process.exitCode = 2;
} else {
  const r = await check(target);
  console.log(`${r.indexable ? "INDEXABLE" : "hidden"}  ${r.url}  (${r.reason})`);
  process.exitCode = r.indexable ? 1 : 0; // exitCode, not exit(): avoids a libuv abort on Windows
}
