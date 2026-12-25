// #732 proof (cold-complex): VERCEL_GIT_* / project system variables at build time,
// compared with the checkout. Prints names and same/different only, never values.
// Run from the shell as a prefix of the build command: `node <this> [expected-override-name]`.
const { spawnSync } = require("node:child_process");
const git = (...a) => spawnSync("git", a, { encoding: "utf8" }).stdout.replace(/\s+$/, "");
const e = process.env;
const p = (...a) => console.log("[git-env-probe]", ...a);
const names = Object.keys(e).filter((k) => /^(VERCEL|EASEL)_(GIT_|PROJECT_ID|PROJECT_NAME|TARGET_ENV|ENV$)/.test(k)).sort();
p("names", JSON.stringify(names));
const enc = new TextEncoder();
const msg = git("log", "-1", "--format=%B");
const cut = (s, n) => { const b = enc.encode(s); if (b.length <= n) return s; let t = new TextDecoder().decode(b.slice(0, n)); return t.replace(/\uFFFD$/, ""); };
const remote = git("config", "--get", "remote.origin.url").replace(/^.*github\.com[/:]/, "").replace(/\.git$/, "");
const [owner, slug] = remote.split("/");
const same = (a, b) => (a === undefined ? "missing" : a === b ? "same" : "different");
p("compare", JSON.stringify({
  COMMIT_SHA: same(e.VERCEL_GIT_COMMIT_SHA, git("rev-parse", "HEAD")),
  COMMIT_MESSAGE: same(e.VERCEL_GIT_COMMIT_MESSAGE && e.VERCEL_GIT_COMMIT_MESSAGE.replace(/\s+$/, ""), cut(msg, 2048).replace(/\s+$/, "")),
  COMMIT_MESSAGE_multiline: e.VERCEL_GIT_COMMIT_MESSAGE ? e.VERCEL_GIT_COMMIT_MESSAGE.includes("\n") : "missing",
  COMMIT_MESSAGE_has_and_join: e.VERCEL_GIT_COMMIT_MESSAGE ? e.VERCEL_GIT_COMMIT_MESSAGE.includes(" && ") : "missing",
  REPO_OWNER: same(e.VERCEL_GIT_REPO_OWNER, owner),
  REPO_SLUG: same(e.VERCEL_GIT_REPO_SLUG, slug),
  PROVIDER: same(e.VERCEL_GIT_PROVIDER, "github"),
  REPO_ID_numeric: e.VERCEL_GIT_REPO_ID ? /^\d+$/.test(e.VERCEL_GIT_REPO_ID) : "missing",
  COMMIT_REF_set: e.VERCEL_GIT_COMMIT_REF ? true : "missing",
  TARGET_ENV: e.VERCEL_TARGET_ENV ?? "missing",
  ENV: e.VERCEL_ENV ?? "missing",
  twins: names.filter((n) => n.startsWith("VERCEL_") && n !== process.argv[2]).every((n) => e[n] === e[n.replace(/^VERCEL_/, "EASEL_")]),
}));
const override = process.argv[2];
if (override) p("override", override, JSON.stringify({ value: e[override] === "probe-override" ? "customer value" : e[override] === undefined ? "missing" : "system value" }));
