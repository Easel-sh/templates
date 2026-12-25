// CPU probe (next-build-parallel, 2026-12-25): what the build sandbox's cores really are.
// Prints nproc, availableParallelism, cgroup cpu.max and cpu.stat (throttling), the CPU model,
// then three repeats of: a fixed single-core loop, the same loop on N threads at once
// (N = availableParallelism), and a small many-files write. Never fails: exits 0.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Worker } from "node:worker_threads";

const P = (...a) => console.log("[cpuprobe]", ...a);
const read = (f) => { try { return fs.readFileSync(f, "utf8").trim(); } catch { return null; } };
const cpuStat = () => Object.fromEntries((read("/sys/fs/cgroup/cpu.stat") || "").split("\n").filter(Boolean).map((l) => l.split(" ")).map(([k, v]) => [k, Number(v)]));
const ITER = 2_000_000;
const loopSrc = `const { createHash } = require("node:crypto"); const { parentPort, workerData } = require("node:worker_threads");
  const t = Date.now(); let h = Buffer.alloc(32); for (let i = 0; i < workerData; i++) h = createHash("sha256").update(h).digest();
  parentPort.postMessage(Date.now() - t);`;
const threads = (n) => new Promise((resolve) => {
  const t0 = Date.now();
  const each = [];
  for (let i = 0; i < n; i++) {
    const w = new Worker(loopSrc, { eval: true, workerData: ITER });
    w.on("message", (ms) => { each.push(ms); if (each.length === n) resolve({ wall: Date.now() - t0, each }); });
    w.on("error", () => { each.push(-1); if (each.length === n) resolve({ wall: Date.now() - t0, each }); });
  }
});
const files = (dir) => {
  const t = Date.now();
  fs.mkdirSync(dir, { recursive: true });
  const b = Buffer.alloc(4096, 7);
  for (let i = 0; i < 20000; i++) {
    const d = path.join(dir, String(i % 200));
    if (i < 200) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, `${i}.js`), b);
  }
  const w = Date.now() - t;
  const t2 = Date.now();
  fs.rmSync(dir, { recursive: true, force: true });
  return `${w} ms write 20k×4 KiB, rm ${Date.now() - t2} ms`;
};

try {
  const n = os.availableParallelism();
  const meminfo = read("/proc/meminfo") || "";
  P(`node ${process.version}, nproc ${os.cpus().length}, availableParallelism ${n}, cpu.max ${read("/sys/fs/cgroup/cpu.max")}, cpu.weight ${read("/sys/fs/cgroup/cpu.weight")}, v1 quota ${read("/sys/fs/cgroup/cpu/cpu.cfs_quota_us")}/${read("/sys/fs/cgroup/cpu/cpu.cfs_period_us")}, cpuset ${read("/sys/fs/cgroup/cpuset.cpus.effective")}`);
  P(`cpu ${os.cpus()[0]?.model} @ ${os.cpus()[0]?.speed} MHz, flags avx512: ${/avx512f/.test(read("/proc/cpuinfo") || "")}, MemTotal ${meminfo.match(/MemTotal:\s+(\d+)/)?.[1]} kB, memory.max ${read("/sys/fs/cgroup/memory.max")}, load ${os.loadavg().map((x) => x.toFixed(2)).join(" ")}, hostname ${os.hostname().slice(0, 12)}, kernel ${os.release()}, uid ${process.getuid?.()}`);
  P(`cpu.stat at start: ${JSON.stringify(cpuStat())}`);
  for (let r = 1; r <= 3; r++) {
    const s0 = cpuStat();
    const one = await threads(1);
    const all = await threads(n);
    const two = n > 2 ? await threads(2) : null;
    const f = files(`/tmp/cpuprobe-${r}`);
    const s1 = cpuStat();
    const thr = s1.throttled_usec != null ? `throttled +${((s1.throttled_usec - s0.throttled_usec) / 1e6).toFixed(2)} s in ${s1.nr_throttled - s0.nr_throttled} periods` : "no cpu.stat throttling counters";
    P(`repeat ${r}: 1 thread ${one.wall} ms | ${n} threads wall ${all.wall} ms (each ${Math.min(...all.each)}–${Math.max(...all.each)} ms, ${((n * one.wall) / all.wall).toFixed(2)}× of one)${two ? ` | 2 threads wall ${two.wall} ms (${((2 * one.wall) / two.wall).toFixed(2)}×)` : ""} | files ${f} | ${thr}`);
  }
} catch (e) {
  P("ERROR", String(e?.stack || e).split("\n").slice(0, 2).join(" | "));
}
process.exit(0);
