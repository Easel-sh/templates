// Uncounted measurement build (next-build-parallel, 2026-12-25): where a cold install of
// bench-complex's lockfile spends its time, in this sandbox. Never fails the build: exits 0.
//  A  today's installer (this sandbox's build-tools), registry, default libuv pool
//  B  the same with UV_THREADPOOL_SIZE=16           (order A B B A)
//  C  today's installer with --cpu-prof            (once)
//  P  extract-only from downloaded tarballs: pool / workers / pool16, each twice, alternating,
//     every tree compared file by file and mode by mode with A's.
// Per run: wall, cores used (cgroup cpu.stat), /proc/stat user/system/iowait/steal per second,
// peak RSS of the installer process, lowest MemAvailable, and the longest child processes
// (install scripts) seen after the unpack.
import { spawn, spawnSync } from "node:child_process";
import { Worker as WorkerThread } from "node:worker_threads";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const P = (...a) => console.log("[installprof]", ...a);
const here = process.cwd();
const COMPLEX = path.join(here, "installprof-complex");
const PROTO = path.join(here, "installprof-proto.mjs");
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
  for (const l of r.out.split("\n").filter((l) => /Installed|Updated|Fast install not used|failed|error|Optional dependency/i.test(l)).slice(-4)) P(`  ${r.label} | ${l.slice(0, 400)}`);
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
      if (d.isSymbolicLink()) continue;
      const rel = path.relative(base, full);
      if (d.isDirectory()) rec(full);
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
function compare(label, ref, got, skipPkgs, scripted) {
  const per = new Map();
  const bump = (k, f) => { const e = per.get(k) || { missing: 0, extra: 0, content: 0, mode: 0 }; e[f]++; per.set(k, e); };
  const skip = (rel) => skipPkgs.some((s) => rel === s || rel.startsWith(`${s}/`));
  for (const [r, h] of ref) {
    if (skip(r)) continue;
    const g = got.get(r);
    if (g === undefined) bump(pkgOf(r), "missing");
    else if (g !== h) {
      const [a, b] = [h.split(":"), g.split(":")];
      bump(pkgOf(r), a[0] === b[0] && a[1] === b[1] ? "mode" : "content");
    }
  }
  for (const r of got.keys()) if (!ref.has(r) && !skip(r)) bump(pkgOf(r), "extra");
  const rows = [...per.entries()];
  const sum = (rs) => rs.reduce((s, [, e]) => ({ m: s.m + e.missing, x: s.x + e.extra, c: s.c + e.content, o: s.o + e.mode }), { m: 0, x: 0, c: 0, o: 0 });
  const t = sum(rows);
  const clean = sum(rows.filter(([k]) => !scripted.has(k)));
  P(`${label} vs A's tree: missing=${t.m} extra=${t.x} content=${t.c} mode=${t.o}; outside packages with install scripts: missing=${clean.m} extra=${clean.x} content=${clean.c} mode=${clean.o}`);
  for (const [k, e] of rows.slice(0, 12)) P(`  ${label} ${k}${scripted.has(k) ? " (install script)" : ""} missing=${e.missing} extra=${e.extra} content=${e.content} mode=${e.mode}`);
}
const rmTimed = (dir) => { const t = Date.now(); fs.rmSync(dir, { recursive: true, force: true }); return Date.now() - t; };
const copyProject = (dir) => fs.cpSync(COMPLEX, dir, { recursive: true });

// --- main -------------------------------------------------------------------
try {
  const LIVE = findLive();
  const cpuMax = read("/sys/fs/cgroup/cpu.max")?.trim();
  P(`node ${process.version}, nproc ${os.cpus().length}, availableParallelism ${os.availableParallelism()}, cpu.max ${cpuMax}, cpu ${os.cpus()[0]?.model}, MemTotal ${Math.round(os.totalmem() / 1e6)} MB, MemAvailable ${Math.round(memAvail() / 1e6)} MB, disk free ${(() => { try { const s = fs.statfsSync("/tmp"); return Math.round((s.bavail * s.bsize) / 1e9) + " GB"; } catch { return "?"; } })()}, live cli ${LIVE} sha1 ${LIVE ? createHash("sha1").update(fs.readFileSync(LIVE)).digest("hex") : "-"}`);
  {
    const k = ["dirty_ratio", "dirty_background_ratio", "dirty_bytes", "dirty_background_bytes", "dirty_expire_centisecs", "dirty_writeback_centisecs"];
    const vals = k.map((n) => `${n}=${(read(`/proc/sys/vm/${n}`) || "?").trim()}`).join(" ");
    let writable = "no";
    try { fs.accessSync("/proc/sys/vm/dirty_ratio", fs.constants.W_OK); writable = "yes"; } catch {}
    const mounts = (read("/proc/mounts") || "").split("\n").filter((l) => / (\/|\/tmp|\/home\/easel\S*) /.test(l)).join(" ; ");
    P(`uid ${process.getuid?.()} vm: ${vals}; /proc/sys/vm writable: ${writable}; swap: ${(read("/proc/meminfo") || "").match(/SwapTotal:\s+(\d+)/)?.[1]} kB; mounts: ${mounts}`);
  }
  if (!LIVE) throw new Error("no build-tools cli found");
  const base = { ...process.env };
  delete base.NODE_ENV;
  delete base.UV_THREADPOOL_SIZE;
  let ref = null;
  let plan = null;
  const skipPkgs = [];
  const scripted = new Set();
  const arms = [
    ["A1", {}],
    ["B1", { UV_THREADPOOL_SIZE: "16" }],
    ["B2", { UV_THREADPOOL_SIZE: "16" }],
    ["A2", {}],
  ];
  for (const [label, env] of arms) {
    if (left() < 5 * 60_000) { P(`${label}: skipped, out of time`); continue; }
    const dir = `/tmp/ip-${label}`;
    rmTimed(dir);
    copyProject(dir);
    const r = await run(label, "node", [LIVE, "install-lockfile", dir], { ...base, ...env }, dir);
    report(r);
    if (!ref && r.code === 0) {
      const t = Date.now();
      ref = hashTree(dir);
      const hidden = JSON.parse(fs.readFileSync(path.join(dir, "node_modules/.package-lock.json"), "utf8"));
      plan = [];
      for (const [k, e] of Object.entries(hidden.packages)) {
        if (!k.includes("node_modules/") || e.link) continue;
        if (e.hasInstallScript) scripted.add(k);
        const r2 = e.resolved || "";
        if (!r2.startsWith("https://")) { skipPkgs.push(k); continue; }
        const bins = !e.bin ? [] : (typeof e.bin === "string" ? [e.bin] : Object.values(e.bin)).map((b) => path.normalize(b));
        plan.push({ key: k, url: r2, integrity: e.integrity || "", bins, file: `${plan.length}.tgz`, size: 0 });
      }
      P(`reference: ${ref.size} files hashed in ${((Date.now() - t) / 1000).toFixed(1)} s; plan ${plan.length} tarballs; not from a registry URL (left out of comparisons): ${skipPkgs.join(", ") || "none"}; with install scripts: ${scripted.size}`);
    }
    P(`${label}: tree removed in ${(rmTimed(dir) / 1000).toFixed(1)} s`);
  }

  if (left() > 6 * 60_000) {
    const dir = "/tmp/ip-C";
    const prof = "/tmp/ip-prof";
    rmTimed(dir);
    rmTimed(prof);
    copyProject(dir);
    const r = await run("C", "node", ["--cpu-prof", `--cpu-prof-dir=${prof}`, LIVE, "install-lockfile", dir], base, dir);
    report(r);
    try {
      const f = fs.readdirSync(prof).find((n) => n.endsWith(".cpuprofile"));
      const p = JSON.parse(fs.readFileSync(path.join(prof, f), "utf8"));
      const byId = new Map(p.nodes.map((n) => [n.id, n]));
      const self = new Map();
      const dts = p.timeDeltas;
      for (let i = 0; i < p.samples.length; i++) {
        const n = byId.get(p.samples[i]);
        const cf = n.callFrame;
        const url = cf.url.replace(/^file:\/\/.*\/(node_modules\/.*)$/, "$1").replace(/^file:\/\/.*\//, "");
        const k = `${cf.functionName || "(anon)"} ${url}${cf.lineNumber >= 0 ? ":" + (cf.lineNumber + 1) : ""}`;
        self.set(k, (self.get(k) || 0) + (dts[i] || 0));
      }
      const total = [...self.values()].reduce((a, b) => a + b, 0);
      const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
      P(`C main-thread profile: ${(total / 1e6).toFixed(1)} s sampled`);
      for (const [k, us] of top) P(`  C ${(us / 1e6).toFixed(2)} s ${((100 * us) / total).toFixed(1)}% ${k}`);
    } catch (e) {
      P("C profile unreadable:", String(e.message));
    }
    rmTimed(dir);
    rmTimed(prof);
  }

  if (plan && ref && left() > 8 * 60_000) {
    const tgz = "/tmp/ip-tgz";
    rmTimed(tgz);
    fs.mkdirSync(tgz, { recursive: true });
    fs.writeFileSync("/tmp/ip-plan.json", "[]");
    const t = Date.now();
    let next = 0;
    let dl = 0;
    await Promise.all(Array.from({ length: 48 }, async () => {
      while (next < plan.length) {
        const pkg = plan[next++];
        for (let a = 0; ; a++) {
          try {
            const res = await fetch(pkg.url);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const b = Buffer.from(await res.arrayBuffer());
            fs.writeFileSync(path.join(tgz, pkg.file), b);
            pkg.size = b.length;
            dl += b.length;
            break;
          } catch (e) {
            if (a >= 2) throw new Error(`${pkg.key}: ${e.message}`);
          }
        }
      }
    }));
    fs.writeFileSync("/tmp/ip-plan.json", JSON.stringify(plan));
    P(`download only: ${plan.length} tarballs, ${(dl / 1e6).toFixed(0)} MB compressed, in ${((Date.now() - t) / 1000).toFixed(1)} s (48 at a time, written to /tmp)`);
    const protoArms = [
      ["P-pool-1", "pool", {}],
      ["P-workers-1", "workers", {}],
      ["P-pool16-1", "pool", { UV_THREADPOOL_SIZE: "16" }],
      ["P-pool16-2", "pool", { UV_THREADPOOL_SIZE: "16" }],
      ["P-workers-2", "workers", {}],
      ["P-pool-2", "pool", {}],
    ];
    for (const [label, mode, env] of protoArms) {
      if (left() < 3 * 60_000) { P(`${label}: skipped, out of time`); continue; }
      const out = `/tmp/ip-${label}`;
      rmTimed(out);
      const r = await run(label, "node", [PROTO, mode, "/tmp/ip-plan.json", tgz, out], { ...base, ...env }, here);
      const line = r.out.split("\n").find((l) => l.startsWith("{"));
      report(r, line ? `| ${line}` : "");
      if (r.code === 0) compare(label, ref, hashTree(out), skipPkgs, scripted);
      P(`${label}: tree removed in ${(rmTimed(out) / 1000).toFixed(1)} s`);
    }
    // Dirty limits: the same 4-worker extract, then a fixed CPU+memory step (as `next build` would
    // run while the rest is written), then a timed sync; at the guest's limits, then at 60/5.
    const vm = (n) => (read(`/proc/sys/vm/${n}`) || "?").trim();
    const sysctl = (args) => {
      const r = spawnSync("sudo", ["-n", "sysctl", "-w", ...args], { encoding: "utf8", timeout: 20000 });
      return r.status === 0 ? "ok" : `refused (${(r.stderr || r.error?.message || "").trim().slice(0, 120)})`;
    };
    const original = ["dirty_ratio", "dirty_background_ratio", "dirty_bytes", "dirty_background_bytes"].map((n) => [n, vm(n)]);
    const cpuStep = () => new Promise((resolve) => {
      const t0 = Date.now();
      const src = `const { workerData, parentPort } = require("node:worker_threads"); const c = require("node:crypto");
        const hold = Buffer.alloc(256 * 1024 * 1024, 1); for (let i = 0; i < 24; i++) c.pbkdf2Sync("x" + i + workerData, "salt", 600000, 64, "sha512");
        parentPort.postMessage(hold.length);`;
      let left = 4;
      for (let i = 0; i < 4; i++) {
        const w = new WorkerThread(src, { eval: true, workerData: i });
        w.on("message", () => {}); w.on("error", () => {}); w.on("exit", () => { if (--left === 0) resolve(Date.now() - t0); });
      }
    });
    for (const [label, args] of [["D-default", null], ["D-60-5", ["vm.dirty_background_ratio=5", "vm.dirty_ratio=60"]]]) {
      if (left() < 3 * 60_000) { P(`${label}: skipped, out of time`); continue; }
      const setting = args ? sysctl(args) : "unchanged";
      if (args && setting !== "ok") { P(`${label}: sysctl ${setting}; skipped`); continue; }
      const out = `/tmp/ip-${label}`;
      rmTimed(out);
      const dirtyBefore = Number((read("/proc/meminfo") || "").match(/Dirty:\s+(\d+)/)?.[1] ?? 0);
      const r = await run(label, "node", [PROTO, "workers", "/tmp/ip-plan.json", tgz, out], base, here);
      const dirtyAfter = Number((read("/proc/meminfo") || "").match(/Dirty:\s+(\d+)/)?.[1] ?? 0);
      const cpuMs = await cpuStep();
      const ts = Date.now();
      spawnSync("sync", [], { timeout: 300000 });
      const syncMs = Date.now() - ts;
      const line = r.out.split("\n").find((l) => l.startsWith("{"));
      report(r, `| vm ${["dirty_ratio", "dirty_background_ratio"].map((n) => `${n}=${vm(n)}`).join(" ")} (sysctl ${setting}) | Dirty ${Math.round(dirtyBefore / 1024)}→${Math.round(dirtyAfter / 1024)} MB at extract end | CPU+mem step ${(cpuMs / 1000).toFixed(1)} s | then sync ${(syncMs / 1000).toFixed(1)} s | ${line || ""}`);
      P(`${label}: tree removed in ${(rmTimed(out) / 1000).toFixed(1)} s`);
      spawnSync("sync", [], { timeout: 300000 });
    }
    const restore = original.filter(([n, v]) => v !== "?" && !(n.endsWith("bytes") && v === "0")).map(([n, v]) => `vm.${n}=${v}`);
    P(`dirty limits restored: ${sysctl(restore)} → ${["dirty_ratio", "dirty_background_ratio", "dirty_bytes"].map((n) => `${n}=${vm(n)}`).join(" ")}`);
    rmTimed(tgz);
  }
} catch (e) {
  P("ERROR", String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
}
P(`done in ${((Date.now() - T_START) / 1000).toFixed(0)} s`);
process.exit(0);
