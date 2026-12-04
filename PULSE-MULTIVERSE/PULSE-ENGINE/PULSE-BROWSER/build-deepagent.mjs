// ============================================================================
//  PULSE-BROWSER/build-deepagent.mjs
//  Repeatable Chrome MV3 browser bundler for LangChain + LangGraph + DeepAgents
//
//  Usage:
//    npm run build:deepagent
//    node PULSE-BROWSER/build-deepagent.mjs
//
//  Outputs:
//    PULSE-BROWSER/PBDeepAgentBundle.js
//    PULSE-MULTIVERSE/.../OVERMIND-PRIMES/PBDeepAgentBundle.js (synced mirror)
// ============================================================================
import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = fs.existsSync(path.resolve(__dirname, "../../../package.json"))
  ? path.resolve(__dirname, "../../..")
  : path.resolve(__dirname, "..");
const entryPoint = path.resolve(__dirname, "src/deepagent-vendor-entry.js");
const outFile = path.resolve(__dirname, "PBDeepAgentBundle.js");
const multiverseMirror = path.resolve(
  repoRoot,
  "PULSE-MULTIVERSE/PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/OVERMIND-PRIMES/PBDeepAgentBundle.js"
);

// Browser shims for Node.js built-ins referenced by transitive dependencies
const nodeBrowserShimPlugin = {
  name: "pulse-mv3-node-shims",
  setup(build) {
    const NODE_MODULES = new Set([
      "async_hooks",
      "buffer",
      "child_process",
      "crypto",
      "events",
      "fs",
      "fs/promises",
      "http",
      "https",
      "module",
      "net",
      "os",
      "path",
      "process",
      "readline",
      "stream",
      "string_decoder",
      "tls",
      "tty",
      "url",
      "util",
      "vm",
      "worker_threads",
      "zlib",
    ]);

    build.onResolve({ filter: /^(node:)?[a-z_\/]+$/ }, (args) => {
      const normalized = args.path.replace(/^node:/, "");
      if (NODE_MODULES.has(normalized)) {
        return { path: normalized, namespace: "pulse-node-shim" };
      }
      return null;
    });

    build.onLoad({ filter: /.*/, namespace: "pulse-node-shim" }, (args) => {
      const mod = args.path;
      let contents = "export default {};";

      if (mod === "async_hooks") {
        // Lightweight AsyncLocalStorage compatible with LangChain/LangGraph browser execution
        contents = `
export class AsyncLocalStorage {
  constructor() { this._store = undefined; }
  getStore() { return this._store; }
  enterWith(store) { this._store = store; }
  disable() { this._store = undefined; }
  run(store, callback, ...args) {
    const prev = this._store;
    this._store = store;
    try {
      const res = callback(...args);
      if (res && typeof res.then === "function") {
        return res.finally(() => { this._store = prev; });
      }
      this._store = prev;
      return res;
    } catch (err) {
      this._store = prev;
      throw err;
    }
  }
  exit(callback, ...args) { return this.run(undefined, callback, ...args); }
}
export default { AsyncLocalStorage };
`;
      } else if (mod === "crypto") {
        contents = `
const webCrypto = globalThis.crypto;
export const randomUUID = () => webCrypto?.randomUUID ? webCrypto.randomUUID() :
  "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
export const getRandomValues = (arr) => webCrypto.getRandomValues(arr);
export const randomBytes = (size) => {
  const bytes = new Uint8Array(size);
  if (webCrypto?.getRandomValues) webCrypto.getRandomValues(bytes);
  return bytes;
};
export const createHash = () => {
  let chunks = "";
  return {
    update(data) { chunks += typeof data === "string" ? data : String(data); return this; },
    digest() {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < chunks.length; i++) {
        h ^= chunks.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(16).padStart(8, "0");
    },
  };
};
export const webcrypto = webCrypto;
export default { randomUUID, getRandomValues, randomBytes, createHash, webcrypto };
`;
      } else if (mod === "process") {
        contents = `
const proc = {
  env: {},
  browser: true,
  platform: "browser",
  version: "v22.0.0",
  versions: { node: "22.0.0" },
  cwd: () => "/",
  nextTick: (fn, ...args) => queueMicrotask(() => fn(...args)),
  hrtime: Object.assign(() => [0, 0], { bigint: () => BigInt(Math.round(performance.now() * 1e6)) }),
};
export const env = proc.env;
export const cwd = proc.cwd;
export const nextTick = proc.nextTick;
export const versions = proc.versions;
export const platform = proc.platform;
export default proc;
`;
      } else if (mod === "buffer") {
        contents = `
const enc = new TextEncoder();
const dec = new TextDecoder();
export class Buffer extends Uint8Array {
  static from(input, encoding = "utf8") {
    if (input instanceof Uint8Array) return new Buffer(input);
    if (typeof input === "string") {
      if (encoding === "base64") {
        const bin = atob(input);
        const out = new Buffer(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return out;
      }
      return new Buffer(enc.encode(input));
    }
    if (Array.isArray(input)) return new Buffer(input);
    return new Buffer(0);
  }
  static alloc(size) { return new Buffer(size); }
  static isBuffer(obj) { return obj instanceof Uint8Array; }
  static concat(list) {
    const total = list.reduce((acc, b) => acc + b.length, 0);
    const out = new Buffer(total);
    let offset = 0;
    for (const b of list) { out.set(b, offset); offset += b.length; }
    return out;
  }
  toString(encoding = "utf8") {
    if (encoding === "base64") {
      let s = "";
      for (let i = 0; i < this.length; i++) s += String.fromCharCode(this[i]);
      return btoa(s);
    }
    if (encoding === "hex") {
      return Array.from(this, (b) => b.toString(16).padStart(2, "0")).join("");
    }
    return dec.decode(this);
  }
}
export default { Buffer };
`;
      } else if (mod === "path") {
        contents = `
export const sep = "/";
export const delimiter = ":";
export const normalize = (p = "") => {
  const parts = String(p).replace(/\\\\/g, "/").split("/");
  const stack = [];
  for (const part of parts) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return (String(p).startsWith("/") ? "/" : "") + stack.join("/") || ".";
};
export const join = (...parts) => normalize(parts.filter(Boolean).join("/"));
export const resolve = (...parts) => {
  let out = "";
  for (const p of parts) {
    if (!p) continue;
    out = p.startsWith("/") ? p : (out ? out + "/" + p : p);
  }
  return normalize(out.startsWith("/") ? out : "/" + out);
};
export const dirname = (p = "") => {
  const clean = String(p).replace(/\\\\/g, "/").replace(/\\/+$/, "");
  const idx = clean.lastIndexOf("/");
  if (idx < 0) return ".";
  return idx === 0 ? "/" : clean.slice(0, idx);
};
export const basename = (p = "", ext = "") => {
  const base = String(p).replace(/\\\\/g, "/").replace(/\\/+$/, "").split("/").pop() || "";
  return ext && base.endsWith(ext) ? base.slice(0, -ext.length) : base;
};
export const extname = (p = "") => {
  const b = basename(p);
  const i = b.lastIndexOf(".");
  return i > 0 ? b.slice(i) : "";
};
export const isAbsolute = (p = "") => String(p).startsWith("/");
export const relative = (from = "/", to = "/") => to;
export const posix = { sep, delimiter, normalize, join, resolve, dirname, basename, extname, isAbsolute, relative };
export default posix;
`;
      } else if (mod === "fs" || mod === "fs/promises") {
        contents = `
const noopAsync = async () => { throw new Error("Node fs is unavailable in Chrome MV3 browser runtime (use StateBackend)"); };
export const readFile = noopAsync;
export const writeFile = noopAsync;
export const readdir = async () => [];
export const stat = noopAsync;
export const mkdir = async () => undefined;
export const access = noopAsync;
export const unlink = noopAsync;
export const existsSync = () => false;
export const readFileSync = () => "";
export const writeFileSync = () => {};
export const readdirSync = () => [];
export const statSync = () => ({ isFile: () => false, isDirectory: () => false, size: 0 });
export const promises = { readFile, writeFile, readdir, stat, mkdir, access, unlink };
export default { readFile, writeFile, readdir, stat, mkdir, access, unlink, existsSync, readFileSync, writeFileSync, readdirSync, statSync, promises };
`;
      } else if (mod === "events") {
        contents = `
export class EventEmitter {
  constructor() { this._ev = new Map(); }
  on(name, fn) { if (!this._ev.has(name)) this._ev.set(name, []); this._ev.get(name).push(fn); return this; }
  addListener(name, fn) { return this.on(name, fn); }
  once(name, fn) { const w = (...a) => { this.off(name, w); fn(...a); }; return this.on(name, w); }
  off(name, fn) { const list = this._ev.get(name); if (list) this._ev.set(name, list.filter((f) => f !== fn)); return this; }
  removeListener(name, fn) { return this.off(name, fn); }
  emit(name, ...args) { const list = this._ev.get(name) || []; for (const fn of [...list]) fn(...args); return list.length > 0; }
}
export default EventEmitter;
`;
      } else if (mod === "url") {
        contents = `
export const URL = globalThis.URL;
export const URLSearchParams = globalThis.URLSearchParams;
export const fileURLToPath = (u) => String(u).replace(/^file:\\/\\//, "");
export const pathToFileURL = (p) => new globalThis.URL("file://" + p);
export default { URL, URLSearchParams, fileURLToPath, pathToFileURL };
`;
      } else if (mod === "util") {
        contents = `
export const TextEncoder = globalThis.TextEncoder;
export const TextDecoder = globalThis.TextDecoder;
export const promisify = (fn) => (...args) => new Promise((res, rej) => fn(...args, (err, v) => err ? rej(err) : res(v)));
export const inspect = (v) => { try { return JSON.stringify(v); } catch { return String(v); } };
export const deprecate = (fn) => fn;
export const types = { isUint8Array: (v) => v instanceof Uint8Array, isDate: (v) => v instanceof Date };
export default { TextEncoder, TextDecoder, promisify, inspect, deprecate, types };
`;
      } else if (mod === "os") {
        contents = `
export const EOL = "\\n";
export const platform = () => "browser";
export const homedir = () => "/";
export const tmpdir = () => "/tmp";
export const cpus = () => [];
export default { EOL, platform, homedir, tmpdir, cpus };
`;
      }

      return { contents, loader: "js" };
    });
  },
};

// Keep global process/Buffer shims safe inside Chrome MV3 extension pages & workers
const mv3Banner = `/* PulseBrowser OS — MV3 LangChain + LangGraph + DeepAgents Browser Bundle (built by build-deepagent.mjs) */
if (typeof globalThis.process === "undefined") {
  globalThis.process = {
    env: {},
    browser: true,
    platform: "browser",
    version: "v22.0.0",
    versions: { node: "22.0.0" },
    cwd: () => "/",
    nextTick: (fn, ...args) => queueMicrotask(() => fn(...args)),
  };
}
`;

async function run() {
  console.log("🔨 Building Chrome MV3 DeepAgents bundle...");
  console.log("   Entry:", entryPoint);
  console.log("   Out:  ", outFile);

  const result = await esbuild.build({
    entryPoints: [entryPoint],
    outfile: outFile,
    bundle: true,
    format: "esm",
    platform: "browser",
    target: ["chrome120"],
    conditions: ["browser", "import", "module", "default"],
    minify: true,
    treeShaking: true,
    sourcemap: false,
    metafile: true,
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env.LANGCHAIN_TRACING_V2": '"false"',
      "process.env.LANGSMITH_TRACING": '"false"',
      global: "globalThis",
    },
    banner: { js: mv3Banner },
    plugins: [nodeBrowserShimPlugin],
    logLevel: "info",
  });

  const stat = fs.statSync(outFile);
  const sizeKB = (stat.size / 1024).toFixed(1);
  console.log(`✅ Built PBDeepAgentBundle.js (${sizeKB} KB)`);

  // Check for MV3 CSP hazards (unsafe-eval / new Function)
  const bundleCode = fs.readFileSync(outFile, "utf8");
  const evalHits = (bundleCode.match(/\beval\s*\(/g) || []).length;
  const newFnHits = (bundleCode.match(/\bnew\s+Function\s*\(/g) || []).length;
  console.log(`🛡️ MV3 CSP static scan: eval()=${evalHits}, new Function()=${newFnHits}`);

  // Sync mirror into PULSE-MULTIVERSE/OVERMIND-PRIMES if directory exists
  if (fs.existsSync(path.dirname(multiverseMirror))) {
    fs.copyFileSync(outFile, multiverseMirror);
    console.log("🔄 Synced mirror:", multiverseMirror);
  }

  return result;
}

run().catch((err) => {
  console.error("❌ DeepAgents MV3 bundle build failed:", err);
  process.exit(1);
});
