// Clone token check for a build step (temporary, never merged). Prints one line:
// whether the checkout's GitHub credentials may write, how many repositories they
// reach, how many credentials git config holds, and whether this checkout was
// synced or cloned (by the reflog). Never prints git output, URLs or tokens.
import { spawnSync } from "node:child_process";

const git = (args) => spawnSync("git", args, { encoding: "utf8", timeout: 60_000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });

const push = git(["push", "--dry-run", "--porcelain", "origin", "HEAD:refs/heads/proof-does-not-exist-721"]);
const write = push.status === 0 ? "write allowed" : /not granted|denied|403|Permission to/i.test(push.stderr ?? "") ? "write refused" : "write check inconclusive";

// Every credential anywhere in git config (remote URLs, insteadOf, extraheader), all scopes.
const config = git(["config", "--list", "--show-origin"]).stdout ?? "";
const creds = [...config.matchAll(/https:\/\/[^:\s/]+:([^@\s]+)@github\.com|AUTHORIZATION: \S+ (\S+)/gi)].map((m) => m[1] ?? m[2]);
const distinct = new Set(creds).size;

let repos = "unknown";
const url = git(["config", "--get", "remote.origin.url"]).stdout?.trim() ?? "";
const m = url.match(/^https:\/\/[^:]+:([^@]+)@github\.com\//);
if (m) {
  const res = await fetch("https://api.github.com/installation/repositories?per_page=1", { headers: { Authorization: `Bearer ${m[1]}`, Accept: "application/vnd.github+json" } }).catch(() => null);
  repos = res?.ok ? String((await res.json()).total_count) : `unreadable (${res?.status ?? "no response"})`;
}
const reflog = git(["reflog", "-n", "50", "--format=%gs"]).stdout ?? "";
const origin = /^clone:/m.test(reflog) ? "cloned" : reflog.trim() ? "synced/fetched" : "no reflog";
console.log(`[token-proof] ${write}; repositories visible: ${repos}; credentials in git config: ${creds.length} (${distinct} distinct); checkout: ${origin}`);
