// Extract-only bench for the lockfile installer (next-build-parallel, 2026-12-25, uncounted).
// node proto.mjs <mode> <plan.json> <tgzdir> <outdir>
//   Both modes check each tarball's integrity as the installer does (main thread in "pool").
//   mode "pool":    the installer's own way (install-lockfile.ts:497-533): 48 async workers,
//                   promisified zlib.gunzip, tar parsed on the main thread, one fs.writeFile per file
//                   (run it with UV_THREADPOOL_SIZE=16 for the "pool16" arm).
//   mode "workers": one worker_thread per core (or WORKERS), each taking whole packages:
//                   readFileSync, gunzipSync, the same tar parse, mkdirSync/writeFileSync.
// Same files, same modes as the installer: ((mode | 0o666) & ~umask) | 0o600, plus 0o111 for bins.
// Prints one JSON line: { mode, ms, files, bytes, threads }.
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { promisify } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";

const cstr = (b, o, n) => {
  const s = b.subarray(o, o + n);
  const z = s.indexOf(0);
  return s.subarray(0, z < 0 ? n : z).toString("utf8");
};

// install-lockfile.ts tarEntries, verbatim in behaviour.
function tarEntries(buf) {
  const out = [];
  let off = 0;
  let longName = null;
  let pax = {};
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    let name = cstr(h, 0, 100);
    const mode = parseInt(cstr(h, 100, 8), 8) || 0o644;
    const size = parseInt(cstr(h, 124, 12).trim() || "0", 8);
    const type = String.fromCharCode(h[156] || 48);
    const prefix = cstr(h, 345, 155);
    if (prefix && cstr(h, 257, 5) === "ustar") name = `${prefix}/${name}`;
    off += 512;
    const data = buf.subarray(off, off + size);
    off += Math.ceil(size / 512) * 512;
    if (type === "x") {
      for (const line of data.toString("utf8").split("\n")) {
        const m = line.match(/^\d+ ([^=]+)=(.*)$/);
        if (m) pax[m[1]] = m[2];
      }
      continue;
    }
    if (type === "g") continue;
    if (type === "L") {
      longName = cstr(data, 0, data.length);
      continue;
    }
    if (longName) name = longName;
    if (pax.path) name = pax.path;
    longName = null;
    pax = {};
    const rel = name.split("/").slice(1).join("/").replace(/\/+$/, "");
    if (!rel || rel.split("/").includes("..")) continue;
    if (type === "5") out.push({ path: rel, mode, data, dir: true });
    else if (type === "0" || type === "\0" || type === "7") out.push({ path: rel, mode, data, dir: false });
  }
  const npmignores = new Set(out.filter((f) => !f.dir && path.basename(f.path) === ".npmignore").map((f) => f.path));
  return out.flatMap((f) => {
    if (f.dir || path.basename(f.path) !== ".gitignore") return [f];
    const ni = f.path.replace(/\.gitignore$/, ".npmignore");
    return npmignores.has(ni) ? [] : [{ ...f, path: ni }];
  });
}

// install-lockfile.ts checkIntegrity: any listed hash that matches is enough.
function checkIntegrity(key, integrity, data) {
  if (!integrity) return;
  for (const one of integrity.trim().split(/\s+/)) {
    const [alg, want] = one.split(/-(.*)/s);
    if (!alg || !want) continue;
    if (createHash(alg).update(data).digest("base64") === want) return;
  }
  throw new Error(`${key}: integrity check failed`);
}

const umask = process.umask();
const modeOf = (f, bins) => ((f.mode | 0o666) & ~umask) | 0o600 | (bins.has(path.normalize(f.path)) ? 0o111 : 0);

function extractSync(pkg, tgzdir, outdir, made) {
  const dest = path.join(outdir, pkg.key);
  const bins = new Set(pkg.bins);
  let files = 0;
  let bytes = 0;
  const tgz = fs.readFileSync(path.join(tgzdir, pkg.file));
  checkIntegrity(pkg.key, pkg.integrity, tgz);
  for (const f of tarEntries(zlib.gunzipSync(tgz))) {
    const out = path.join(dest, f.path);
    if (f.dir) {
      if (!made.has(out)) { fs.mkdirSync(out, { recursive: true }); made.add(out); }
      continue;
    }
    const d = path.dirname(out);
    if (!made.has(d)) { fs.mkdirSync(d, { recursive: true }); made.add(d); }
    fs.writeFileSync(out, f.data, { mode: modeOf(f, bins) });
    files++;
    bytes += f.data.length;
  }
  return { files, bytes };
}

if (!isMainThread) {
  const { tgzdir, outdir } = workerData;
  const made = new Set();
  parentPort.on("message", (pkg) => {
    if (pkg === null) return process.exit(0);
    try {
      parentPort.postMessage({ ok: true, ...extractSync(pkg, tgzdir, outdir, made) });
    } catch (e) {
      parentPort.postMessage({ ok: false, error: `${pkg.key}: ${e.message}` });
    }
  });
} else {
  const [mode, planFile, tgzdir, outdir] = process.argv.slice(2);
  const plan = JSON.parse(fs.readFileSync(planFile, "utf8"));
  fs.mkdirSync(outdir, { recursive: true });
  const t0 = performance.now();
  let files = 0;
  let bytes = 0;
  let threads = 1;
  if (mode === "pool") {
    const gunzip = promisify(zlib.gunzip);
    const made = new Set();
    const mkdir = async (d) => {
      if (made.has(d)) return;
      await fs.promises.mkdir(d, { recursive: true });
      made.add(d);
    };
    let next = 0;
    const worker = async () => {
      while (next < plan.length) {
        const pkg = plan[next++];
        const tgz = await fs.promises.readFile(path.join(tgzdir, pkg.file));
        checkIntegrity(pkg.key, pkg.integrity, tgz);
        const dest = path.join(outdir, pkg.key);
        const bins = new Set(pkg.bins);
        for (const f of tarEntries(await gunzip(tgz))) {
          const out = path.join(dest, f.path);
          if (f.dir) { await mkdir(out); continue; }
          await mkdir(path.dirname(out));
          await fs.promises.writeFile(out, f.data, { mode: modeOf(f, bins) });
          files++;
          bytes += f.data.length;
        }
      }
    };
    await Promise.all(Array.from({ length: 48 }, worker));
    threads = Number(process.env.UV_THREADPOOL_SIZE || 4);
  } else if (mode === "workers") {
    threads = Number(process.env.WORKERS || os.availableParallelism());
    // Biggest packages first, so one large tarball doesn't finish last alone.
    const queue = [...plan].sort((a, b) => b.size - a.size);
    await new Promise((resolve, reject) => {
      let live = threads;
      for (let i = 0; i < threads; i++) {
        const w = new Worker(new URL(import.meta.url), { workerData: { tgzdir, outdir } });
        const feed = () => w.postMessage(queue.length ? queue.shift() : null);
        w.on("message", (r) => {
          if (!r.ok) return reject(new Error(r.error));
          files += r.files;
          bytes += r.bytes;
          feed();
        });
        w.on("error", reject);
        w.on("exit", () => { if (--live === 0) resolve(); });
        feed();
      }
    });
  } else {
    throw new Error(`unknown mode ${mode}`);
  }
  console.log(JSON.stringify({ mode, ms: Math.round(performance.now() - t0), files, bytes, threads }));
}
