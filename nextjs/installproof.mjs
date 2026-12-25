// Uncounted proof build (next-build-parallel, 2026-12-25): the fast install with extract workers
// against today's, and both against npm ci. Per fixture (bench-simple, bench-complex aa986d96,
// Easel-sh/easel main, workspace scripts stripped): npm ci as the reference tree, then full
// installs old, new, new, old in this sandbox, every tree compared file by file (content, mode,
// symlink target) with npm ci's. Never fails the build: exits 0.
import { spawn, spawnSync } from "node:child_process";
import { Worker as WorkerThread } from "node:worker_threads";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const P = (...a) => console.log("[installproof]", ...a);
const here = process.cwd();
const T_START = Date.now();
const BUDGET_MS = 30 * 60_000;
const left = () => BUDGET_MS - (Date.now() - T_START);

const read = (f) => { try { return fs.readFileSync(f, "utf8"); } catch { return null; } };
const findLive = () => {
  const cands = [];
  for (const base of ["/home", "/root"]) {
    let ents = [];
    try { ents = base === "/root" ? [""] : fs.readdirSync(base); } catch {}
    for (const e of ents) cands.push(path.join(base, e, ".easel-build-tools/dist/cli.js"));
  }
  return cands.find((c) => fs.existsSync(c)) ?? null;
};

// --- samplers ---------------------------------------------------------------
const procStat = () => {
  const l = (read("/proc/stat") || "").split("\n")[0].trim().split(/\s+/).slice(1).map(Number);
  const [user, nice, system, idle, iowait, irq, softirq, steal] = l;
  return { user: user + nice, system: system + irq + softirq, idle, iowait, steal, total: l.slice(0, 8).reduce((a, b) => a + b, 0) };
};
const cgUsage = () => {
  const s = read("/sys/fs/cgroup/cpu.stat");
  if (!s) return null;
  const m = Object.fromEntries(s.trim().split("\n").map((l) => l.split(" ")).map(([k, v]) => [k, Number(v)]));
  return { usage: m.usage_usec, user: m.user_usec, system: m.system_usec };
};
const memAvail = () => Number((read("/proc/meminfo") || "").match(/MemAvailable:\s+(\d+)/)?.[1] ?? 0) * 1024;
const statusOf = (pid) => read(`/proc/${pid}/status`);
const ppidOf = (pid) => { const s = read(`/proc/${pid}/stat`); if (!s) return null; return Number(s.slice(s.lastIndexOf(")") + 2).split(" ")[1]); };
const descendants = (root) => {
  const kids = new Map();
  for (const e of fs.readdirSync("/proc")) {
    if (!/^\d+$/.test(e)) continue;
    const pp = ppidOf(Number(e));
    if (pp == null) continue;
    if (!kids.has(pp)) kids.set(pp, []);
    kids.get(pp).push(Number(e));
  }
  const out = [];
  const stack = [root];
  while (stack.length) for (const k of kids.get(stack.pop()) || []) { out.push(k); stack.push(k); }
  return out;
};

function sampler(pid) {
  const t0 = Date.now();
  const s0 = procStat();
  const c0 = cgUsage();
  let prev = s0;
  let prevC = c0;
  const seconds = [];
  let hwm = 0;
  let minAvail = memAvail();
  const kids = new Map(); // pid -> { cmd, first, last }
  const tick = setInterval(() => {
    const s = procStat();
    const c = cgUsage();
    const dt = s.total - prev.total || 1;
    const pct = (k) => Math.round((100 * (s[k] - prev[k])) / dt);
    const cores = c && prevC ? ((c.usage - prevC.usage) / 1e6).toFixed(2) : "-";
    seconds.push(`${Math.round((Date.now() - t0) / 1000)}s u${pct("user")} s${pct("system")} w${pct("iowait")} st${pct("steal")} c${cores}`);
    prev = s;
    prevC = c;
    minAvail = Math.min(minAvail, memAvail());
  }, 1000);
  const fast = setInterval(() => {
    const st = statusOf(pid);
    if (st) hwm = Math.max(hwm, Number(st.match(/VmHWM:\s+(\d+)/)?.[1] ?? 0) * 1024);
    for (const k of descendants(pid)) {
      const now = Date.now() - t0;
      const e = kids.get(k);
      if (e) e.last = now;
      else {
        const cmd = (read(`/proc/${k}/cmdline`) || "").split("\0").filter(Boolean).join(" ").slice(0, 160);
        const cwd = (() => { try { return fs.readlinkSync(`/proc/${k}/cwd`); } catch { return ""; } })();
        kids.set(k, { cmd, cwd, first: now, last: now });
      }
    }
  }, 200);
  return () => {
    clearInterval(tick);
    clearInterval(fast);
    const s = procStat();
    const c = cgUsage();
    const wall = (Date.now() - t0) / 1000;
    const dt = s.total - s0.total || 1;
    const pct = (k) => Math.round((100 * (s[k] - s0[k])) / dt);
    return {
      wall,
      cores: c && c0 ? ((c.usage - c0.usage) / 1e6 / wall).toFixed(2) : "-",
      cgUserSys: c && c0 ? `${((c.user - c0.user) / 1e6).toFixed(1)}/${((c.system - c0.system) / 1e6).toFixed(1)} cpu-s` : "-",
      stat: `user ${pct("user")}% system ${pct("system")}% iowait ${pct("iowait")}% steal ${pct("steal")}% idle ${pct("idle")}%`,
      seconds,
      hwmMB: Math.round(hwm / 1e6),
      minAvailMB: Math.round(minAvail / 1e6),
      kids: [...kids.values()].filter((k) => k.last - k.first >= 300).sort((a, b) => b.last - b.first - (a.last - a.first)).slice(0, 12),
    };
  };
}

function run(label, cmd, args, env, cwd) {
  return new Promise((resolve) => {
    const t0 = Date.now();
    const child = spawn(cmd, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] });
    const stop = sampler(child.pid);
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const kill = setTimeout(() => child.kill("SIGKILL"), Math.max(60_000, Math.min(400_000, left())));
    child.on("close", (code) => {
      clearTimeout(kill);
      const s = stop();
      resolve({ label, code, ms: Date.now() - t0, out, s });
    });
  });
}

function report(r, extra = "") {
  P(`${r.label}: exit ${r.code}, ${(r.ms / 1000).toFixed(1)} s wall, ${r.s.cores} cores avg (${r.s.cgUserSys}), ${r.s.stat}, peak RSS ${r.s.hwmMB} MB, lowest MemAvailable ${r.s.minAvailMB} MB ${extra}`);
  P(`  ${r.label} per second: ${r.s.seconds.join(" | ")}`);
  for (const l of r.out.split("\n").filter((l) => /Installed|Updated|Unpacking|Fast install not used|failed|error|Optional dependency|added \d+ packages/i.test(l)).slice(-4)) P(`  ${r.label} | ${l.slice(0, 400)}`);
  for (const k of r.s.kids) P(`  ${r.label} child ${((k.last - k.first) / 1000).toFixed(1)}s from +${(k.first / 1000).toFixed(1)}s: ${k.cmd} (in ${k.cwd.replace(/.*node_modules\//, "")})`);
}


// --- trees ------------------------------------------------------------------
const skipName = (n) => n === ".bin" || n === ".package-lock.json" || n === ".cache";
function hashTree(base) {
  const out = new Map();
  const rec = (dir) => {
    let ents;
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const d of ents) {
      if (skipName(d.name)) continue;
      const full = path.join(dir, d.name);
      const rel = path.relative(base, full);
      if (d.isSymbolicLink()) out.set(rel, `link:${fs.readlinkSync(full)}`);
      else if (d.isDirectory()) rec(full);
      else if (d.isFile()) {
        const b = fs.readFileSync(full);
        out.set(rel, `${b.length}:${createHash("sha1").update(b).digest("hex")}:${(fs.statSync(full).mode & 0o7777).toString(8)}`);
      }
    }
  };
  rec(path.join(base, "node_modules"));
  return out;
}
const pkgOf = (rel) => rel.match(/^(.*node_modules\/(?:@[^/]+\/)?[^/]+)/)?.[1] ?? rel;
function compare(label, ref, got, scripted) {
  const per = new Map();
  const bump = (k, f) => { const e = per.get(k) || { missing: 0, extra: 0, content: 0, mode: 0 }; e[f]++; per.set(k, e); };
  for (const [r, h] of ref) {
    const g = got.get(r);
    if (g === undefined) bump(pkgOf(r), "missing");
    else if (g !== h) {
      const [a, b] = [h.split(":"), g.split(":")];
      bump(pkgOf(r), a[0] === b[0] && a[1] === b[1] ? "mode" : "content");
    }
  }
  for (const r of got.keys()) if (!ref.has(r)) bump(pkgOf(r), "extra");
  const rows = [...per.entries()];
  const sum = (rs) => rs.reduce((s, [, e]) => ({ m: s.m + e.missing, x: s.x + e.extra, c: s.c + e.content, o: s.o + e.mode }), { m: 0, x: 0, c: 0, o: 0 });
  const t = sum(rows);
  const clean = sum(rows.filter(([k]) => !scripted.has(k)));
  P(`${label} vs npm ci: ${got.size} entries (npm ci ${ref.size}); missing=${t.m} extra=${t.x} content=${t.c} mode=${t.o}; outside packages with install scripts: missing=${clean.m} extra=${clean.x} content=${clean.c} mode=${clean.o}`);
  for (const [k, e] of rows.slice(0, 10)) P(`  ${label} ${k}${scripted.has(k) ? " (install script)" : ""} missing=${e.missing} extra=${e.extra} content=${e.content} mode=${e.mode}`);
  return clean.m + clean.x + clean.c + clean.o;
}
const rmTimed = (dir) => { const t = Date.now(); fs.rmSync(dir, { recursive: true, force: true }); return Date.now() - t; };

// --- main -------------------------------------------------------------------
try {
  const OLD = path.join(here, "proof-old/dist/cli.js");
  const NEW = path.join(here, "proof-new/dist/cli.js");
  const sha = (f) => createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 12);
  const npmCli = [path.join(path.dirname(process.execPath), "..", "lib", "node_modules", "npm", "bin", "npm-cli.js")].find((f) => fs.existsSync(f));
  P(`node ${process.version}, nproc ${os.cpus().length}, availableParallelism ${os.availableParallelism()}, cpu.max ${read("/sys/fs/cgroup/cpu.max")?.trim()}, cpu ${os.cpus()[0]?.model}, MemTotal ${Math.round(os.totalmem() / 1e6)} MB, disk free ${(() => { try { const s = fs.statfsSync("/tmp"); return Math.round((s.bavail * s.bsize) / 1e9) + " GB"; } catch { return "?"; } })()}, old cli ${sha(OLD)}, new cli ${sha(NEW)}, npm ${npmCli}`);
  const base = { ...process.env };
  delete base.NODE_ENV;
  delete base.UV_THREADPOOL_SIZE;
  for (const k of Object.keys(base)) if (k.toLowerCase().startsWith("npm_config_")) delete base[k];
  const fixtures = [["simple", process.env.PROOF_SIMPLE ? path.resolve(process.env.PROOF_SIMPLE) : here, ["package.json", "package-lock.json"]], ["complex", path.join(here, "installprof-complex"), null], ["easel", path.join(here, "installprof-easel"), null]];
  const totals = [];
  for (const [fx, src, only] of fixtures) {
    if (left() < 6 * 60_000) { P(`${fx}: skipped, out of time`); continue; }
    const copy = (dir) => {
      rmTimed(dir);
      if (only) { fs.mkdirSync(dir, { recursive: true }); for (const f of only) fs.copyFileSync(path.join(src, f), path.join(dir, f)); }
      else fs.cpSync(src, dir, { recursive: true });
    };
    const refDir = `/tmp/pf-${fx}-npm`;
    copy(refDir);
    const r0 = await run(`${fx}/npm-ci`, "node", [npmCli, "ci", "--no-audit", "--no-fund"], base, refDir);
    report(r0);
    if (r0.code !== 0) { P(`${fx}: npm ci failed; skipped`); rmTimed(refDir); continue; }
    const ref = hashTree(refDir);
    const hidden = JSON.parse(fs.readFileSync(path.join(refDir, "node_modules/.package-lock.json"), "utf8"));
    const scripted = new Set(Object.entries(hidden.packages).filter(([, e]) => e.hasInstallScript).map(([k]) => k));
    P(`${fx}: npm ci tree ${ref.size} entries, ${scripted.size} packages with install scripts; removed in ${(rmTimed(refDir) / 1000).toFixed(1)} s`);
    for (const [arm, cli] of [["old-1", OLD], ["new-1", NEW], ["new-2", NEW], ["old-2", OLD]]) {
      if (left() < 3 * 60_000) { P(`${fx}/${arm}: skipped, out of time`); continue; }
      const dir = `/tmp/pf-${fx}-${arm}`;
      copy(dir);
      const r = await run(`${fx}/${arm}`, "node", [cli, "install-lockfile", dir], base, dir);
      report(r);
      if (r.code === 0) {
        const diffs = compare(`${fx}/${arm}`, ref, hashTree(dir), scripted);
        totals.push(`${fx}/${arm} ${(r.ms / 1000).toFixed(1)}s rss ${r.s.hwmMB}MB diffs-outside-scripts ${diffs}`);
      } else totals.push(`${fx}/${arm} exit ${r.code}`);
      P(`${fx}/${arm}: tree removed in ${(rmTimed(dir) / 1000).toFixed(1)} s`);
    }
  }
  P(`summary: ${totals.join(" | ")}`);
} catch (e) {
  P("ERROR", String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
}
P(`done in ${((Date.now() - T_START) / 1000).toFixed(0)} s`);
process.exit(0);
