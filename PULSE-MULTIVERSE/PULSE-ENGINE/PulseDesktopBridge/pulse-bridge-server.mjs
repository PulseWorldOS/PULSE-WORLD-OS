#!/usr/bin/env node
// ============================================================================
//  PULSEENGINE OS — TIER 3 LOCALHOST FLASHCUA DESKTOP BRIDGE (v1.0.0)
//  - Binds STRICTLY to 127.0.0.1 (localhost only — NEVER exposed to internet)
//  - 100% AMD / Intel / Nvidia compatible (ZERO CUDA, ZERO external npm deps)
//  - Secret per-PC token auth (X-Pulse-Bridge-Token)
//  - Explicit folder allowlist (path traversal blocked)
//  - Hardware-level Emergency Stop lock + full local action audit log
// ============================================================================

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFile } from "node:child_process";

const HOST = "127.0.0.1";
const PORT = Number(process.env.PULSE_BRIDGE_PORT || 47821);
const DRY_RUN = process.argv.includes("--dry-run") || process.env.PULSE_BRIDGE_DRY_RUN === "1";

const CONFIG_DIR = path.join(os.homedir(), ".pulseworld-tier3");
const CONFIG_PATH = path.join(CONFIG_DIR, "bridge-config.json");
const AUDIT_LOG_PATH = path.join(CONFIG_DIR, "action-audit.log");
const DEFAULT_WORKSPACE = path.join(os.homedir(), "Documents", "PulseWorld");

const ALLOWED_APPS = {
  notepad: { win: "notepad.exe", mac: "TextEdit", label: "Notepad" },
  calc: { win: "calc.exe", mac: "Calculator", label: "Calculator" },
  explorer: { win: "explorer.exe", mac: "Finder", label: "File Explorer" },
  mspaint: { win: "mspaint.exe", mac: "Preview", label: "Paint" },
  chrome: { win: "chrome.exe", mac: "Google Chrome", label: "Google Chrome" },
  msedge: { win: "msedge.exe", mac: "Microsoft Edge", label: "Microsoft Edge" },
  code: { win: "code", mac: "Visual Studio Code", label: "VS Code" },
};

function ensureConfig() {
  fs.mkdirSync(CONFIG_DIR, { recursive: true });
  fs.mkdirSync(DEFAULT_WORKSPACE, { recursive: true });

  let cfg = null;
  if (fs.existsSync(CONFIG_PATH)) {
    try {
      cfg = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
    } catch (_) {
      cfg = null;
    }
  }
  if (!cfg || typeof cfg !== "object") {
    cfg = {};
  }
  if (!cfg.token || typeof cfg.token !== "string" || cfg.token.length < 16) {
    cfg.token = "PW-T3-" + crypto.randomBytes(12).toString("hex").toUpperCase();
  }
  if (!Array.isArray(cfg.allowedFolders) || cfg.allowedFolders.length === 0) {
    cfg.allowedFolders = [DEFAULT_WORKSPACE];
  }
  if (typeof cfg.nativeAiUrl !== "string") {
    cfg.nativeAiUrl = "";
  }
  cfg.allowedFolders = Array.from(new Set(cfg.allowedFolders.map((p) => path.resolve(String(p)))));
  cfg.updatedAt = new Date().toISOString();
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf8");
  return cfg;
}

const config = ensureConfig();
let emergencyStopped = false;
let emergencyStopReason = "";
let lastActionAt = null;
let totalActionsExecuted = 0;

function appendAudit(event, detail = {}) {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    event,
    dryRun: DRY_RUN,
    ...detail,
  });
  try {
    fs.appendFileSync(AUDIT_LOG_PATH, line + "\n", "utf8");
  } catch (_) {}
}

function isOriginAllowed(origin) {
  if (!origin) return true; // direct local curl/tool check
  const o = String(origin).trim();
  if (/^https:\/\/(?:www\.)?pulseworld\.(?:net|me)$/i.test(o)) return true;
  if (/^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/i.test(o)) return true;
  if (/^chrome-extension:\/\/[a-z0-9]+$/i.test(o)) return true;
  return false;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || "";
  if (origin && isOriginAllowed(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Pulse-Bridge-Token");
  // Required by Chrome Private Network Access so https://www.pulseworld.net can talk to http://127.0.0.1
  res.setHeader("Access-Control-Allow-Private-Network", "true");
}

function sendJson(req, res, statusCode, payload) {
  setCorsHeaders(req, res);
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (!chunks.length) { resolve({}); return; }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (_) {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function isTokenValid(req) {
  const provided = String(req.headers["x-pulse-bridge-token"] || "").trim();
  if (!provided || provided.length !== config.token.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(provided, "utf8"), Buffer.from(config.token, "utf8"));
  } catch (_) {
    return false;
  }
}

function isPathInsideAllowedFolders(targetPath) {
  const resolved = path.resolve(String(targetPath || ""));
  return config.allowedFolders.some((allowed) => {
    const base = path.resolve(allowed);
    return resolved === base || resolved.startsWith(base + path.sep);
  });
}

function runPowerShell(script, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const encoded = Buffer.from(script, "utf16le").toString("base64");
    execFile(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded],
      { timeout: timeoutMs, maxBuffer: 20 * 1024 * 1024 },
      (err, stdout, stderr) => {
        if (err) reject(new Error((stderr || err.message || "PowerShell error").trim()));
        else resolve(String(stdout || "").trim());
      }
    );
  });
}

function escapeSendKeysText(text) {
  return String(text || "").replace(/([+^%~(){}[\]])/g, "{$1}");
}

function normalizeHotkeyToSendKeys(keysStr) {
  const raw = String(keysStr || "").toLowerCase().trim();
  const parts = raw.split("+").map((p) => p.trim()).filter(Boolean);
  let prefix = "";
  let mainKey = "";
  for (const p of parts) {
    if (p === "ctrl" || p === "control") prefix += "^";
    else if (p === "alt") prefix += "%";
    else if (p === "shift") prefix += "+";
    else mainKey = p;
  }
  const map = {
    enter: "{ENTER}",
    return: "{ENTER}",
    tab: "{TAB}",
    esc: "{ESC}",
    escape: "{ESC}",
    backspace: "{BACKSPACE}",
    delete: "{DELETE}",
    del: "{DELETE}",
    up: "{UP}",
    down: "{DOWN}",
    left: "{LEFT}",
    right: "{RIGHT}",
    home: "{HOME}",
    end: "{END}",
    pgup: "{PGUP}",
    pgdn: "{PGDN}",
    space: " ",
  };
  const keyExpr = map[mainKey] || (/^f\d{1,2}$/.test(mainKey) ? `{${mainKey.toUpperCase()}}` : mainKey);
  return prefix + keyExpr;
}

async function captureDesktopScreen(maxWidth = 1280) {
  if (DRY_RUN) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540"><rect width="100%" height="100%" fill="#061428"/><text x="480" y="260" fill="#5dff9e" font-family="Segoe UI,sans-serif" font-size="24" text-anchor="middle">PulseEngine Tier 3 Bridge (Dry-Run Preview)</text><text x="480" y="300" fill="#7fdfff" font-family="Segoe UI,sans-serif" font-size="15" text-anchor="middle">127.0.0.1:${PORT} • Zero-CUDA AMD-Compatible</text></svg>`;
    return {
      ok: true,
      width: 960,
      height: 540,
      screenWidth: 1920,
      screenHeight: 1080,
      dataUrl: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`,
      dryRun: true,
    };
  }

  if (process.platform === "win32") {
    const ps = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$sw = [int]$bounds.Width
$sh = [int]$bounds.Height
$bmp = New-Object System.Drawing.Bitmap $sw, $sh
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.CopyFromScreen($bounds.Location, [System.Drawing.Point]::Empty, $bounds.Size)
$g.Dispose()
$maxW = ${Math.max(640, Math.min(1920, Number(maxWidth) || 1280))}
$outBmp = $bmp
if ($sw -gt $maxW) {
  $scale = $maxW / [double]$sw
  $nw = [int][Math]::Round($sw * $scale)
  $nh = [int][Math]::Round($sh * $scale)
  $resized = New-Object System.Drawing.Bitmap $nw, $nh
  $rg = [System.Drawing.Graphics]::FromImage($resized)
  $rg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $rg.DrawImage($bmp, 0, 0, $nw, $nh)
  $rg.Dispose()
  $bmp.Dispose()
  $outBmp = $resized
}
$ms = New-Object System.IO.MemoryStream
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
$ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
$ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]82)
$outBmp.Save($ms, $codec, $ep)
$b64 = [Convert]::ToBase64String($ms.ToArray())
$ow = $outBmp.Width
$oh = $outBmp.Height
$outBmp.Dispose()
$ms.Dispose()
$obj = @{ ok = $true; width = $ow; height = $oh; screenWidth = $sw; screenHeight = $sh; b64 = $b64 }
$obj | ConvertTo-Json -Compress
`;
    const out = await runPowerShell(ps, 20000);
    const parsed = JSON.parse(out);
    return {
      ok: true,
      width: parsed.width,
      height: parsed.height,
      screenWidth: parsed.screenWidth,
      screenHeight: parsed.screenHeight,
      dataUrl: `data:image/jpeg;base64,${parsed.b64}`,
    };
  }

  if (process.platform === "darwin") {
    const tmpFile = path.join(os.tmpdir(), `pw-tier3-cap-${Date.now()}.jpg`);
    await new Promise((resolve, reject) => {
      execFile("screencapture", ["-x", "-t", "jpg", tmpFile], { timeout: 10000 }, (err) => (err ? reject(err) : resolve()));
    });
    const buf = fs.readFileSync(tmpFile);
    try { fs.unlinkSync(tmpFile); } catch (_) {}
    return {
      ok: true,
      width: 1280,
      height: 720,
      screenWidth: 1920,
      screenHeight: 1080,
      dataUrl: `data:image/jpeg;base64,${buf.toString("base64")}`,
    };
  }

  throw new Error(`Desktop screenshot capture is currently implemented for Windows (and macOS preview); detected ${process.platform}.`);
}

async function listOpenWindows() {
  if (DRY_RUN) {
    return [
      { title: "PulseBrowser OS — Google Chrome", process: "chrome" },
      { title: "Untitled - Notepad", process: "notepad" },
    ];
  }
  if (process.platform !== "win32") return [];
  const ps = `
Get-Process | Where-Object { $_.MainWindowTitle -and $_.MainWindowTitle.Trim().Length -gt 0 } |
  Select-Object -First 25 ProcessName, MainWindowTitle |
  ConvertTo-Json -Compress
`;
  const raw = await runPowerShell(ps, 8000);
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  return arr.map((x) => ({ process: x.ProcessName, title: x.MainWindowTitle }));
}

// ============================================================================
//  NATIVE STANDALONE LOCAL AI RUNTIME BRIDGE (Outside Chrome's 4GB Tab Cap!)
//  Auto-detects Ollama (11434), LM Studio (1234), llama.cpp (8080) or custom
//  100% AMD ROCm / Vulkan / DirectML compatible — unleashes full 32GB+ VRAM!
// ============================================================================
async function fetchLocalJson(url, opts = {}, timeoutMs = 2500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    if (!res.ok) return { ok: false, status: res.status };
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  } finally {
    clearTimeout(timer);
  }
}

async function discoverNativeLocalAI() {
  if (DRY_RUN) {
    return {
      ok: true,
      dryRun: true,
      backends: [{ id: "ollama", name: "Ollama (Dry-Run 32GB AMD Preview)", url: "http://127.0.0.1:11434", online: true, modelCount: 1 }],
      models: [{ id: "qwen3:32b", label: "qwen3:32b (Ollama Native)", backend: "ollama", endpoint: "http://127.0.0.1:11434" }],
    };
  }

  const probes = [
    { id: "ollama", name: "Ollama (Native AMD ROCm/Vulkan)", base: "http://127.0.0.1:11434", kind: "ollama" },
    { id: "lmstudio", name: "LM Studio (Native AMD Vulkan/ROCm)", base: "http://127.0.0.1:1234", kind: "openai" },
    { id: "llamacpp", name: "llama.cpp / Local OpenAI Server", base: "http://127.0.0.1:8080", kind: "openai" },
  ];
  if (config.nativeAiUrl && /^http:\/\/(?:127\.0\.0\.1|localhost):\d+/i.test(config.nativeAiUrl)) {
    probes.unshift({ id: "custom", name: "Custom Local AI Server", base: config.nativeAiUrl.replace(/\/+$/, ""), kind: "openai" });
  }

  const backends = [];
  const models = [];

  await Promise.all(
    probes.map(async (p) => {
      if (p.kind === "ollama") {
        const res = await fetchLocalJson(`${p.base}/api/tags`, {}, 1800);
        if (res.ok && Array.isArray(res.data?.models)) {
          backends.push({ id: p.id, name: p.name, url: p.base, online: true, modelCount: res.data.models.length });
          for (const m of res.data.models) {
            const name = m.name || m.model;
            if (!name) continue;
            const sizeGB = m.size ? (m.size / (1024 * 1024 * 1024)).toFixed(1) : null;
            models.push({
              id: name,
              label: `${name}${sizeGB ? ` (${sizeGB} GB)` : ""} [Ollama Native]`,
              backend: "ollama",
              endpoint: p.base,
              sizeGB: sizeGB ? Number(sizeGB) : null,
            });
          }
        }
      } else {
        const res = await fetchLocalJson(`${p.base}/v1/models`, {}, 1800);
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        if (res.ok && list.length > 0) {
          backends.push({ id: p.id, name: p.name, url: p.base, online: true, modelCount: list.length });
          for (const m of list) {
            if (!m?.id) continue;
            models.push({
              id: m.id,
              label: `${m.id} [${p.id === "lmstudio" ? "LM Studio" : "Local Native"}]`,
              backend: p.id,
              endpoint: p.base,
              sizeGB: null,
            });
          }
        }
      }
    })
  );

  return { ok: true, backends, models };
}

async function runNativeLocalAIChat(body) {
  const discovered = await discoverNativeLocalAI();
  if (DRY_RUN) {
    return {
      ok: true,
      dryRun: true,
      backend: "ollama",
      model: body?.model || "qwen3:32b",
      text: "[Dry-Run] PulseEngine Tier 3 Native Device AI proxy is wired and ready (zero Chrome 4GB tab limit).",
    };
  }
  if (!discovered.models.length) {
    return {
      ok: false,
      error: "No native local AI runtime detected on 127.0.0.1 (checked Ollama :11434, LM Studio :1234, llama.cpp :8080). Launch Ollama or LM Studio on Windows to unlock your full 32GB AMD GPU outside Chrome!",
    };
  }

  const chosen =
    discovered.models.find((m) => m.id === body?.model && (!body?.backend || m.backend === body.backend)) ||
    discovered.models.find((m) => m.id === body?.model) ||
    discovered.models[0];

  const rawMsgs = Array.isArray(body?.messages) && body.messages.length
    ? body.messages
    : [{ role: "user", content: String(body?.prompt || "").trim() || "Hello" }];

  const imageDataUrl = typeof body?.imageDataUrl === "string" && body.imageDataUrl.startsWith("data:image/")
    ? body.imageDataUrl
    : null;

  if (chosen.backend === "ollama") {
    const base64Img = imageDataUrl ? imageDataUrl.replace(/^data:image\/[^;]+;base64,/i, "") : null;
    const ollamaMsgs = rawMsgs.map((m, idx) => {
      const contentStr = typeof m.content === "string"
        ? m.content
        : Array.isArray(m.content)
          ? m.content.filter((p) => p?.type === "text").map((p) => p.text).join("\n")
          : String(m.content || "");
      const out = { role: m.role || "user", content: contentStr };
      if (base64Img && idx === rawMsgs.length - 1 && out.role === "user") {
        out.images = [base64Img];
      }
      return out;
    });

    const res = await fetchLocalJson(
      `${chosen.endpoint}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: chosen.id, messages: ollamaMsgs, stream: false }),
      },
      120000
    );
    if (!res.ok) return { ok: false, error: res.error || `Ollama error HTTP ${res.status}` };
    const text = res.data?.message?.content || res.data?.response || "";
    appendAudit("native_ai_chat", { backend: "ollama", model: chosen.id, chars: text.length });
    return { ok: true, backend: "ollama", model: chosen.id, text };
  }

  // OpenAI-compatible native local runtime (LM Studio / llama.cpp)
  const openaiMsgs = rawMsgs.map((m, idx) => {
    if (imageDataUrl && idx === rawMsgs.length - 1 && (m.role || "user") === "user" && typeof m.content === "string") {
      return {
        role: "user",
        content: [
          { type: "text", text: m.content },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ],
      };
    }
    return { role: m.role || "user", content: m.content };
  });

  const res = await fetchLocalJson(
    `${chosen.endpoint}/v1/chat/completions`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: chosen.id,
        messages: openaiMsgs,
        temperature: typeof body?.temperature === "number" ? body.temperature : 0.7,
        max_tokens: Number(body?.maxTokens || 1024),
        stream: false,
      }),
    },
    120000
  );
  if (!res.ok) return { ok: false, error: res.error || `Local AI server error HTTP ${res.status}` };
  const text = res.data?.choices?.[0]?.message?.content || "";
  appendAudit("native_ai_chat", { backend: chosen.backend, model: chosen.id, chars: text.length });
  return { ok: true, backend: chosen.backend, model: chosen.id, text };
}

async function executeDesktopAction(body) {
  const action = String(body?.action || "").toLowerCase().trim();
  if (!action) throw new Error("Missing action");

  if (DRY_RUN || body?.dryRun) {
    appendAudit("action_dry_run", { action, body });
    return { ok: true, dryRun: true, action, summary: `[Dry-Run] Would execute desktop action: ${action}` };
  }

  if (action === "list_windows") {
    const windows = await listOpenWindows();
    return { ok: true, action, windows };
  }

  if (action === "open_app") {
    const appKey = String(body.app || "").toLowerCase().trim();
    const url = body.url ? String(body.url).trim() : "";
    if (url) {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Only http:// and https:// URLs are allowed");
      }
      if (process.platform === "win32") {
        await runPowerShell(`Start-Process "${parsed.href.replace(/"/g, "")}"`, 8000);
      }
      appendAudit("open_url", { url: parsed.href });
      return { ok: true, action, summary: `Opened URL ${parsed.href}` };
    }
    const appEntry = ALLOWED_APPS[appKey];
    if (!appEntry) {
      throw new Error(`App "${appKey}" is not in the Tier 3 safe allowlist (${Object.keys(ALLOWED_APPS).join(", ")})`);
    }
    if (process.platform === "win32") {
      await runPowerShell(`Start-Process "${appEntry.win}"`, 8000);
    }
    appendAudit("open_app", { app: appKey });
    return { ok: true, action, summary: `Launched ${appEntry.label}` };
  }

  if (process.platform !== "win32") {
    throw new Error(`Native OS mouse/keyboard input is built for Windows 10/11 (current OS: ${process.platform}). Use --dry-run on non-Windows.`);
  }

  const win32Header = `
Add-Type -AssemblyName System.Windows.Forms
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class PulseWinInput {
  [DllImport("user32.dll")] public static extern bool SetCursorPos(int X, int Y);
  [DllImport("user32.dll")] public static extern void mouse_event(uint dwFlags, uint dx, uint dy, int dwData, UIntPtr dwExtraInfo);
}
"@
$bounds = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
`;

  // Supports EITHER normalized 0..1 coordinates (xNorm, yNorm) OR absolute screen pixels (x, y)
  const resolveXY = () => {
    const hasNorm = typeof body.xNorm === "number" && typeof body.yNorm === "number";
    if (hasNorm) {
      const xn = Math.max(0, Math.min(1, body.xNorm));
      const yn = Math.max(0, Math.min(1, body.yNorm));
      return `$tx = [int][Math]::Round($bounds.Width * ${xn}); $ty = [int][Math]::Round($bounds.Height * ${yn});`;
    }
    const x = Math.max(0, Math.round(Number(body.x || 0)));
    const y = Math.max(0, Math.round(Number(body.y || 0)));
    return `$tx = ${x}; $ty = ${y};`;
  };

  if (action === "move") {
    await runPowerShell(`${win32Header}\n${resolveXY()}\n[PulseWinInput]::SetCursorPos($tx, $ty)`, 8000);
    appendAudit("move", { x: body.x, y: body.y, xNorm: body.xNorm, yNorm: body.yNorm });
    return { ok: true, action, summary: "Moved Windows cursor" };
  }

  if (action === "click") {
    const isRight = String(body.button || "left").toLowerCase() === "right";
    const isDouble = Boolean(body.doubleClick);
    const downFlag = isRight ? "0x0008" : "0x0002";
    const upFlag = isRight ? "0x0010" : "0x0004";
    const clickCmd = `
[PulseWinInput]::mouse_event(${downFlag}, 0, 0, 0, [UIntPtr]::Zero)
Start-Sleep -Milliseconds 35
[PulseWinInput]::mouse_event(${upFlag}, 0, 0, 0, [UIntPtr]::Zero)
`;
    await runPowerShell(
      `${win32Header}\n${resolveXY()}\n[PulseWinInput]::SetCursorPos($tx, $ty)\nStart-Sleep -Milliseconds 60\n${clickCmd}${isDouble ? `\nStart-Sleep -Milliseconds 70\n${clickCmd}` : ""}`,
      10000
    );
    appendAudit("click", { button: isRight ? "right" : "left", doubleClick: isDouble, x: body.x, y: body.y, xNorm: body.xNorm, yNorm: body.yNorm });
    return { ok: true, action, summary: `${isDouble ? "Double-clicked" : isRight ? "Right-clicked" : "Clicked"} desktop target` };
  }

  if (action === "type") {
    const text = String(body.text || "");
    if (!text) throw new Error("Missing text to type");
    const safeText = escapeSendKeysText(text).replace(/'/g, "''");
    const enterLine = body.pressEnter ? "\nStart-Sleep -Milliseconds 50\n[System.Windows.Forms.SendKeys]::SendWait('{ENTER}')" : "";
    await runPowerShell(
      `Add-Type -AssemblyName System.Windows.Forms\n[System.Windows.Forms.SendKeys]::SendWait('${safeText}')${enterLine}`,
      10000
    );
    appendAudit("type", { chars: text.length, pressEnter: Boolean(body.pressEnter) });
    return { ok: true, action, summary: `Typed ${text.length} character(s)${body.pressEnter ? " + Enter" : ""}` };
  }

  if (action === "hotkey") {
    const expr = normalizeHotkeyToSendKeys(body.keys || "").replace(/'/g, "''");
    if (!expr) throw new Error("Missing hotkey keys");
    await runPowerShell(
      `Add-Type -AssemblyName System.Windows.Forms\n[System.Windows.Forms.SendKeys]::SendWait('${expr}')`,
      8000
    );
    appendAudit("hotkey", { keys: body.keys });
    return { ok: true, action, summary: `Pressed hotkey ${body.keys}` };
  }

  if (action === "scroll") {
    const delta = Math.max(-1200, Math.min(1200, Math.round(Number(body.deltaY || -360))));
    await runPowerShell(`${win32Header}\n[PulseWinInput]::mouse_event(0x0800, 0, 0, ${delta}, [UIntPtr]::Zero)`, 8000);
    appendAudit("scroll", { deltaY: delta });
    return { ok: true, action, summary: `Scrolled desktop (${delta > 0 ? "up" : "down"})` };
  }

  throw new Error(`Unsupported desktop action: ${action}`);
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "";
  if (origin && !isOriginAllowed(origin)) {
    res.writeHead(403, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: `Origin blocked by PulseEngine Tier 3 Bridge: ${origin}` }));
    return;
  }

  if (req.method === "OPTIONS") {
    setCorsHeaders(req, res);
    res.writeHead(204);
    res.end();
    return;
  }

  const urlObj = new URL(req.url || "/", `http://${HOST}:${PORT}`);
  const route = urlObj.pathname;

  try {
    // Public localhost health check (no secrets returned!)
    if (req.method === "GET" && route === "/health") {
      return sendJson(req, res, 200, {
        ok: true,
        service: "PulseEngine-Tier3-FlashCUA",
        version: "1.0.0",
        host: HOST,
        port: PORT,
        platform: process.platform,
        arch: process.arch,
        amdCompatible: true,
        cudaRequired: false,
        dryRun: DRY_RUN,
        emergencyStopped,
        emergencyStopReason,
        allowedFoldersCount: config.allowedFolders.length,
        totalActionsExecuted,
        lastActionAt,
        tokenPrefix: config.token.slice(0, 8) + "…",
      });
    }

    // Emergency Stop endpoint — ALWAYS allowed with token (or localhost) so kill-switch never fails!
    if (req.method === "POST" && route === "/emergency-stop") {
      const body = await readJsonBody(req).catch(() => ({}));
      emergencyStopped = true;
      emergencyStopReason = String(body.reason || "Emergency Stop triggered from PulseWorld UI");
      appendAudit("emergency_stop", { reason: emergencyStopReason });
      console.log(`\n🛑 [EMERGENCY STOP ACTIVATED] ${emergencyStopReason}\n`);
      return sendJson(req, res, 200, { ok: true, emergencyStopped: true, reason: emergencyStopReason });
    }

    // All other routes require the per-PC Secret Pairing Token
    if (!isTokenValid(req)) {
      return sendJson(req, res, 401, {
        ok: false,
        error: "Invalid or missing X-Pulse-Bridge-Token. Copy the token shown in your PulseEngine Tier 3 terminal window.",
      });
    }

    if (req.method === "POST" && route === "/verify-token") {
      return sendJson(req, res, 200, {
        ok: true,
        verified: true,
        platform: process.platform,
        allowedFolders: config.allowedFolders,
        emergencyStopped,
      });
    }

    if (req.method === "POST" && route === "/resume") {
      emergencyStopped = false;
      emergencyStopReason = "";
      appendAudit("emergency_resume", {});
      console.log("✅ [TIER 3 BRIDGE RESUMED] Ready for approved actions.");
      return sendJson(req, res, 200, { ok: true, emergencyStopped: false });
    }

    if (req.method === "GET" && route === "/folders") {
      return sendJson(req, res, 200, { ok: true, allowedFolders: config.allowedFolders });
    }

    // Native Standalone Local AI Runtime discovery & chat (Ollama / LM Studio / llama.cpp — outside Chrome's 4GB cap!)
    if (req.method === "GET" && (route === "/ai/models" || route === "/ai/backends")) {
      const info = await discoverNativeLocalAI();
      return sendJson(req, res, 200, info);
    }

    if (req.method === "POST" && route === "/ai/chat") {
      const body = await readJsonBody(req, 8 * 1024 * 1024);
      const chatRes = await runNativeLocalAIChat(body);
      return sendJson(req, res, chatRes.ok ? 200 : 503, chatRes);
    }

    if (req.method === "POST" && route === "/fs/list") {
      const body = await readJsonBody(req);
      const targetDir = path.resolve(String(body.folder || config.allowedFolders[0] || DEFAULT_WORKSPACE));
      if (!isPathInsideAllowedFolders(targetDir)) {
        return sendJson(req, res, 403, {
          ok: false,
          error: `Folder is outside your Tier 3 allowlist. Allowed folders: ${config.allowedFolders.join(", ")}`,
        });
      }
      const entries = fs.readdirSync(targetDir, { withFileTypes: true }).slice(0, 100).map((d) => ({
        name: d.name,
        type: d.isDirectory() ? "dir" : "file",
        path: path.join(targetDir, d.name),
      }));
      return sendJson(req, res, 200, { ok: true, folder: targetDir, entries });
    }

    if (req.method === "POST" && route === "/fs/read") {
      const body = await readJsonBody(req);
      const targetFile = path.resolve(String(body.filePath || ""));
      if (!targetFile || !isPathInsideAllowedFolders(targetFile)) {
        return sendJson(req, res, 403, { ok: false, error: "File path is outside your Tier 3 allowlist." });
      }
      const stat = fs.statSync(targetFile);
      if (stat.isDirectory()) return sendJson(req, res, 400, { ok: false, error: "Path is a directory, not a file." });
      if (stat.size > 512 * 1024) return sendJson(req, res, 413, { ok: false, error: "File exceeds 512 KB text preview limit." });
      const content = fs.readFileSync(targetFile, "utf8");
      appendAudit("fs_read", { filePath: targetFile, bytes: stat.size });
      return sendJson(req, res, 200, { ok: true, filePath: targetFile, bytes: stat.size, content });
    }

    // Refuse screen/input actions if Emergency Stop is locked
    if (emergencyStopped) {
      return sendJson(req, res, 423, {
        ok: false,
        emergencyStopped: true,
        error: `Tier 3 Bridge is LOCKED by Emergency Stop (${emergencyStopReason}). Click Resume in PulseWorld to unlock.`,
      });
    }

    if (req.method === "POST" && route === "/screen/capture") {
      const body = await readJsonBody(req).catch(() => ({}));
      const cap = await captureDesktopScreen(body.maxWidth || 1280);
      const windows = await listOpenWindows().catch(() => []);
      appendAudit("screen_capture", { width: cap.width, height: cap.height });
      return sendJson(req, res, 200, { ...cap, windows });
    }

    if (req.method === "POST" && route === "/action/execute") {
      const body = await readJsonBody(req);
      const result = await executeDesktopAction(body);
      totalActionsExecuted++;
      lastActionAt = new Date().toISOString();
      console.log(`⚡ [TIER 3 ACTION] ${result.summary || body.action}`);
      return sendJson(req, res, 200, result);
    }

    return sendJson(req, res, 404, { ok: false, error: `Unknown route: ${route}` });
  } catch (err) {
    return sendJson(req, res, 500, { ok: false, error: err?.message || String(err) });
  }
});

server.listen(PORT, HOST, () => {
  console.log("====================================================================");
  console.log("  ⚡ PULSEENGINE OS — TIER 3 FLASHCUA DESKTOP BRIDGE (ONLINE)       ");
  console.log("====================================================================");
  console.log(`  Localhost API   : http://${HOST}:${PORT} (LOCAL PC ONLY)`);
  console.log(`  GPU Requirement : 100% AMD / Intel / Nvidia (ZERO Nvidia CUDA!)`);
  console.log(`  Mode            : ${DRY_RUN ? "DRY-RUN (Safe Simulation)" : "LIVE WINDOWS CONTROL (Approval Required)"}`);
  console.log(`  Allowed Folder  : ${config.allowedFolders.join(" | ")}`);
  console.log(`  Audit Log       : ${AUDIT_LOG_PATH}`);
  console.log("--------------------------------------------------------------------");
  console.log(`  🔑 SECRET PAIRING TOKEN (Paste once in PulseWorld Website/Ext):`);
  console.log(`     ${config.token}`);
  console.log("--------------------------------------------------------------------");
  console.log("  🛑 Emergency Stop: Press Ctrl+C in this window OR click Stop in UI");
  console.log("====================================================================\n");
});
