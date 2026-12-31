// ============================================================================
// PulseOSWorldBridge.js — Full BinaryOS (PulseOSWorld.js) Front-Page Loader
// Imports the full compiled 500-page BinaryOS bundle natively inside Chrome MV3
// PBFrontPage.html so PulseRealm.PulseUnderstanding, PulseBand, PulseAIOrganism,
// SendEmail, SendSMS, CheckInboxSubjects, Belize AI, and every BinaryOS organ
// live directly on window.PulseRealm, window.BinaryOS, and window.PulseWorldOS!
// ============================================================================
import {
  PB_TRANSFORMERS_CATALOG,
  ensureTransformersRuntime,
  isTransformersModelKey,
  resolveCatalogEntry,
  formatTransformersLabel,
  initTransformersWebNN,
  getTransformersStatus,
  checkModelHardwareFit,
  loadPipeline,
  unloadPipeline,
  unloadAllPipelines,
  runTransformersInference,
  scoreTextSimilaritySmart,
  scoreTextSimilarityWebNN,
  rerankSnippetsWebNN,
  generateImageLocal,
  transcribeAudioLocal,
  analyzeImageLocalVision,
  detectCachedWebLLMModels,
  detectCachedTransformersModels,
  detectAllCachedModels,
  isWebNNAvailable,
} from "./PBTransformers.js";

const pbApi =
  (typeof globalThis !== "undefined" && globalThis.PBTransformers) || {
    PB_TRANSFORMERS_CATALOG:
      typeof PB_TRANSFORMERS_CATALOG !== "undefined"
        ? PB_TRANSFORMERS_CATALOG
        : {},
    ensureTransformersRuntime:
      typeof ensureTransformersRuntime === "function"
        ? ensureTransformersRuntime
        : null,
    isTransformersModelKey:
      typeof isTransformersModelKey === "function"
        ? isTransformersModelKey
        : null,
    resolveCatalogEntry:
      typeof resolveCatalogEntry === "function"
        ? resolveCatalogEntry
        : null,
    formatTransformersLabel:
      typeof formatTransformersLabel === "function"
        ? formatTransformersLabel
        : null,
    initTransformersWebNN:
      typeof initTransformersWebNN === "function"
        ? initTransformersWebNN
        : null,
    getTransformersStatus:
      typeof getTransformersStatus === "function"
        ? getTransformersStatus
        : null,
    checkModelHardwareFit:
      typeof checkModelHardwareFit === "function"
        ? checkModelHardwareFit
        : null,
    loadPipeline:
      typeof loadPipeline === "function" ? loadPipeline : null,
    unloadPipeline:
      typeof unloadPipeline === "function" ? unloadPipeline : null,
    unloadAllPipelines:
      typeof unloadAllPipelines === "function" ? unloadAllPipelines : null,
    runTransformersInference:
      typeof runTransformersInference === "function"
        ? runTransformersInference
        : null,
    scoreTextSimilarityWebNN:
      typeof scoreTextSimilarityWebNN === "function"
        ? scoreTextSimilarityWebNN
        : null,
    scoreTextSimilaritySmart:
      typeof scoreTextSimilaritySmart === "function"
        ? scoreTextSimilaritySmart
        : null,
    rerankSnippetsWebNN:
      typeof rerankSnippetsWebNN === "function"
        ? rerankSnippetsWebNN
        : null,
    generateImageLocal:
      typeof generateImageLocal === "function"
        ? generateImageLocal
        : null,
    transcribeAudioLocal:
      typeof transcribeAudioLocal === "function"
        ? transcribeAudioLocal
        : null,
    analyzeImageLocalVision:
      typeof analyzeImageLocalVision === "function"
        ? analyzeImageLocalVision
        : null,
    detectCachedWebLLMModels:
      typeof detectCachedWebLLMModels === "function"
        ? detectCachedWebLLMModels
        : null,
    detectCachedTransformersModels:
      typeof detectCachedTransformersModels === "function"
        ? detectCachedTransformersModels
        : null,
    detectAllCachedModels:
      typeof detectAllCachedModels === "function"
        ? detectAllCachedModels
        : null,
    isWebNNAvailable:
      typeof isWebNNAvailable === "function"
        ? isWebNNAvailable
        : null,
  };

globalThis.pbApi = pbApi;

const PULSE_API_BASE = "https://www.pulseworld.net/.netlify/functions";

async function bootFullBinaryOSOnFrontPage() {
  const realm = (globalThis.PulseRealm = globalThis.PulseRealm || {});
  const preservedFrontTabFns = {};

  // Snapshot front-tab bridge helpers defined by PBFrontPage.js so BinaryOS
  // augments PulseRealm without clobbering any extension-side methods.
  const PRESERVE_KEYS = [
    "SendEmail",
    "sendEmail",
    "SendSMS",
    "sendSMS",
    "CheckInboxSubjects",
    "checkInboxSubjects",
    "QueryBelizeMemory",
    "QueryLongTermMemory",
    "SaveLongTermMemory",
    "GetBelizeFindings",
    "GetBelizePower",
    "RecordBelizePowerSample",
    "SearchWeb",
    "DeepResearch",
    "FetchGravityAds",
    "SendHigherCommand",
    "GetHigherResponse"
  ];
  for (const key of PRESERVE_KEYS) {
    if (typeof realm[key] === "function") {
      preservedFrontTabFns[key] = realm[key];
    }
  }

  try {
    const startMs = performance.now();
    const mod = await import("./PulseOSWorld.js");

    // Re-apply extension-native overrides if PBFrontPage.js defined richer versions
    for (const [key, fn] of Object.entries(preservedFrontTabFns)) {
      if (typeof fn === "function") {
        realm[key] = fn;
      }
    }

    // Guarantee core universal communication & Belize helpers always exist
    if (typeof realm.SendSMS !== "function") {
      realm.SendSMS = async (argsOrPhone, messageArg, extraOpts = {}) => {
        const opts =
          argsOrPhone && typeof argsOrPhone === "object"
            ? { ...argsOrPhone }
            : { to: argsOrPhone, message: messageArg, ...extraOpts };
        const identity = realm.MyPulseIdentity || realm.PulseIdentity || {};
        const to = String(opts.to || opts.phone || identity.phone || "").trim();
        const message = String(opts.message || opts.body || opts.text || "").trim();
        if (!to || !message) {
          return { ok: false, error: "Phone number ('to') and 'message' are required for SMS." };
        }
        const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-SMS`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to,
            phone: to,
            message,
            body: message,
            fromName: opts.fromName || identity.name || "PulseWorld OS",
            localId: opts.localId || identity.id || identity.localId || undefined,
            stripeID: opts.stripeID || identity.stripeID || identity.tokenID || undefined
          })
        });
        return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      };
      realm.sendSMS = realm.SendSMS;
    }

    if (typeof realm.CheckInboxSubjects !== "function") {
      realm.CheckInboxSubjects = async (opts = {}) => {
        const identity = realm.MyPulseIdentity || realm.PulseIdentity || {};
        const params = new URLSearchParams({ action: "inbox" });
        const localId = opts.localId || identity.id || identity.localId || "";
        const stripeID = opts.stripeID || identity.stripeID || identity.tokenID || "";
        const alias = opts.alias || identity.aliasEmail || identity.aliasHandle || identity.name || "";
        if (localId) params.set("localId", String(localId));
        if (stripeID) params.set("stripeID", String(stripeID));
        if (alias) params.set("alias", String(alias));
        if (opts.markRead) params.set("markRead", "1");
        const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`);
        return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      };
      realm.checkInboxSubjects = realm.CheckInboxSubjects;
    }

    const organKeys = Object.keys(realm);
    realm.__binaryOSLoaded = true;
    realm.__binaryOSVersion = mod?.World?.version || realm.__binaryOSVersion || "v30.2-IMMORTAL-OPTB";
    realm.__binaryOSLoadedMs = Number((performance.now() - startMs).toFixed(1));
    realm.__binaryOSOrganCount = organKeys.length;
    realm.__binaryOSModule = mod;

    // Expose unified aliases on window / globalThis so every script and console sees the full system
    // IMPORTANT: Never overwrite globalThis.PulseWorld because PBFrontPage.js maps
    // PulseBrowserRealm = globalThis and stores synced pulseworld.net telemetry on PulseBrowserRealm.PulseWorld!
    globalThis.BinaryOSModule = mod;
    globalThis.BinaryOS = realm;
    globalThis.PulseWorldOS = realm;
    globalThis.BinaryOSWorld = mod?.World || realm;

    console.log(
      `%c🌌 [PulseOSWorldBridge] Full BinaryOS loaded on Front Page in ${realm.__binaryOSLoadedMs}ms (${organKeys.length} PulseRealm properties | PulseUnderstanding: ${Boolean(realm.PulseUnderstanding)})`,
      "color:#00ffcc;font-weight:bold;"
    );

    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(
        new CustomEvent("PULSE_BINARYOS_READY", {
          detail: {
            loaded: true,
            version: realm.__binaryOSVersion,
            organCount: organKeys.length,
            hasPulseUnderstanding: Boolean(realm.PulseUnderstanding),
            hasSendEmail: typeof realm.SendEmail === "function",
            hasSendSMS: typeof realm.SendSMS === "function",
            hasCheckInboxSubjects: typeof realm.CheckInboxSubjects === "function"
          }
        })
      );
    }
  } catch (err) {
    realm.__binaryOSLoaded = false;
    realm.__binaryOSError = err?.message || String(err);
    console.warn("⚠️ [PulseOSWorldBridge] Full BinaryOS import fallback:", err);
  }
}

bootFullBinaryOSOnFrontPage();

// Multi-tool registry for Master Nano (no ES exports; safe on chrome://newtab/)
window.PulseNanoTools = window.PulseNanoTools || {};
if (window.PulseNanoTools) {
  window.__pulseToolCounts = window.__pulseToolCounts || {};
  const bumpToolCount = (name) => {
    window.__pulseToolCounts[name] = (window.__pulseToolCounts[name] || 0) + 1;
    if (window.__pulseToolCounts[name] % 50 === 1) {
      console.warn("[PulseNanoTools] burst", name, window.__pulseToolCounts[name], new Error().stack);
    }
  };
  if (!window.PulseNanoTools.gmail_compose) {
    window.PulseNanoTools.gmail_compose = {
      name: "gmail_compose",
      shortDesc: "Open Gmail Compose and optionally prefill To, Subject, or Body (does not auto-send).",
      triggers: ["compose email", "gmail compose", "draft email", "new email", "write email"],
      params: {
        to: "string (optional) - recipient email address(es)",
        subject: "string (optional) - email subject line",
        body: "string (optional) - email body text",
        timeoutMs: "number (optional, 1000-20000, default 8000)",
        preClickDelayMs: "number (optional, 0-15000, default 4000)",
        useFallbackEvents: "boolean (optional, default true) - try pointer/mouse/shortcut if btn.click() does not open compose",
      },
      execute: async (args = {}) => {
        bumpToolCount("gmail_compose");
        const t0 = Date.now();
        const to = String(args.to || "").trim();
        const subject = String(args.subject || "").trim();
        const body = String(args.body || "");
        const timeoutMs = Math.min(Math.max(Number(args.timeoutMs) || 8000, 1000), 20000);
        const preClickDelayMs =
          args.preClickDelayMs === undefined
            ? 6000
            : Math.min(Math.max(Number(args.preClickDelayMs) || 0, 0), 15000);
        const useFallbackEvents = args.useFallbackEvents !== false;

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;
        const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

        const isVisible = (el) => {
          if (!el || !el.isConnected) return false;
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return (
            rect.width > 0 &&
            rect.height > 0 &&
            style.display !== "none" &&
            style.visibility !== "hidden"
          );
        };

        const findComposeButton = () => {
          const selectors = [
            'div.T-I.T-I-KE.L3[role="button"][gh="cm"]',
            'div[role="button"][gh="cm"]',
            'div.T-I.T-I-KE[role="button"]',
          ];
          for (const sel of selectors) {
            const matches = [...document.querySelectorAll(sel)];
            const visible = matches.find(
              (el) => isVisible(el) && /compose/i.test(el.textContent || "")
            );
            if (visible) return visible;
            const anyVisible = matches.find(isVisible);
            if (anyVisible) return anyVisible;
          }
          return null;
        };

        const waitForComposeButton = (ms) =>
          new Promise((resolve, reject) => {
            const existing = findComposeButton();
            if (existing) return resolve(existing);

            const obs = new MutationObserver(() => {
              const el = findComposeButton();
              if (el) {
                obs.disconnect();
                resolve(el);
              }
            });

            obs.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => {
              obs.disconnect();
              reject(new Error("Timed out waiting for visible Gmail Compose button."));
            }, ms);
          });

        const waitForDialog = (ms) =>
          new Promise((resolve) => {
            const existing = [...document.querySelectorAll('div[role="dialog"]')].find(isVisible);
            if (existing) return resolve(existing);

            const obs = new MutationObserver(() => {
              const el = [...document.querySelectorAll('div[role="dialog"]')].find(isVisible);
              if (el) {
                obs.disconnect();
                resolve(el);
              }
            });

            obs.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => {
              obs.disconnect();
              resolve(null);
            }, ms);
          });

        const directClick = (el) => {
          el.scrollIntoView({ block: "nearest", inline: "nearest" });
          el.focus({ preventScroll: true });
          el.click();
        };

        const fallbackClick = (el) => {
          const rect = el.getBoundingClientRect();
          const clientX = rect.left + rect.width / 2;
          const clientY = rect.top + rect.height / 2;
          const base = {
            bubbles: true,
            cancelable: true,
            composed: true,
            view: window,
            clientX,
            clientY,
          };

          if (typeof PointerEvent === "function") {
            el.dispatchEvent(
              new PointerEvent("pointerdown", { ...base, pointerId: 1, pointerType: "mouse", isPrimary: true })
            );
          }
          el.dispatchEvent(new MouseEvent("mousedown", base));
          if (typeof PointerEvent === "function") {
            el.dispatchEvent(
              new PointerEvent("pointerup", { ...base, pointerId: 1, pointerType: "mouse", isPrimary: true })
            );
          }
          el.dispatchEvent(new MouseEvent("mouseup", base));
          el.dispatchEvent(new MouseEvent("click", base));
          el.click();
        };

        const setInputValue = (el, val) => {
          el.focus();
          if (el.isContentEditable) {
            el.innerText = val;
          } else {
            const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
            const desc = Object.getOwnPropertyDescriptor(proto, "value");
            if (desc?.set) {
              desc.set.call(el, val);
            } else {
              el.value = val;
            }
          }
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };

        const audit = (ok, summary, outputPreview, dur) => {
          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoGmailCompose",
              modelKey: ok ? "dom-ui" : "compose-error",
              engine: "dom",
              action: "gmail_compose",
              summary,
              outputPreview,
              durationMs: dur,
              ok,
            });
          }
        };

        try {
          if (!location.hostname.includes("mail.google.com")) {
            throw new Error("Active page is not Gmail (mail.google.com).");
          }

          const btn = await waitForComposeButton(timeoutMs);

          if (preClickDelayMs > 0) {
            await sleep(preClickDelayMs);
          }

          let clickMethod = "btn.click";
          directClick(btn);

          let dialog = await waitForDialog(Math.min(timeoutMs, 2500));

          if (!dialog && useFallbackEvents) {
            clickMethod = "pointer+mouse+click";
            fallbackClick(btn);
            dialog = await waitForDialog(Math.min(timeoutMs, 2500));
          }

          if (!dialog && useFallbackEvents) {
            clickMethod = "shortcut-c";
            document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "c", code: "KeyC", bubbles: true }));
            dialog = await waitForDialog(Math.min(timeoutMs, 2500));
          }

          const filled = { to: false, subject: false, body: false };

          if (dialog && (to || subject || body)) {
            if (to) {
              const toEl = dialog.querySelector('input[aria-label*="To"], textarea[name="to"]');
              if (toEl) {
                setInputValue(toEl, to);
                toEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
                filled.to = true;
              }
            }

            if (subject) {
              const subjEl = dialog.querySelector(
                'input[name="subjectbox"], input[aria-label*="Subject"]'
              );
              if (subjEl) {
                setInputValue(subjEl, subject);
                filled.subject = true;
              }
            }

            if (body) {
              const bodyEl = dialog.querySelector(
                'div[aria-label="Message Body"][contenteditable="true"], div[role="textbox"][contenteditable="true"]'
              );
              if (bodyEl) {
                setInputValue(bodyEl, body);
                filled.body = true;
              }
            }
          }

          const dur = Date.now() - t0;
          const opened = Boolean(dialog);
          const preview = `Compose ${opened ? "opened" : "not confirmed"} via ${clickMethod}`;

          audit(opened, preview, JSON.stringify({ clickMethod, filled }), dur);

          if (runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "gmail_compose",
              actor: "NanoGmailCompose (dom-ui)",
              modelKey: "dom-ui",
              engine: "dom",
              instruction: preview,
              output: JSON.stringify({ opened, clickMethod, filled }),
            });
          }

          return JSON.stringify({
            ok: opened,
            opened,
            clickMethod,
            filled,
            sent: false,
          });
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);
          audit(false, to || subject || "open compose", errMsg, dur);
          return JSON.stringify({ ok: false, opened: false, error: errMsg });
        }
      },
    };
  }
  if (!window.PulseNanoTools.gmail_send) {
    window.PulseNanoTools.gmail_send = {
      name: "gmail_send",
      shortDesc: "Send the currently open Gmail compose draft (with optional prefill, validation, and confirmation gate).",
      triggers: ["send email", "gmail send", "send draft", "dispatch email"],
      params: {
        to: "string (optional) - recipient email address(es) if not already filled",
        subject: "string (optional) - subject line if not already filled",
        body: "string (optional) - body text if not already filled",
        confirmSend: "boolean (optional, default false) - required to actually click Send unless dryRun is true",
        dryRun: "boolean (optional, default false) - validate compose state and target Send button without sending",
        allowEmptySubject: "boolean (optional, default false) - allow sending with blank subject",
        verifySentMs: "number (optional, 500-15000, default 5000) - wait for compose dialog/toast confirmation",
        timeoutMs: "number (optional, 1000-20000, default 8000)",
      },
      execute: async (args = {}) => {
        bumpToolCount("gmail_send");
        const t0 = Date.now();
        const to = String(args.to || "").trim();
        const subject = String(args.subject || "").trim();
        const body = String(args.body || "");
        const confirmSend = Boolean(args.confirmSend);
        const dryRun = Boolean(args.dryRun);
        const allowEmptySubject = Boolean(args.allowEmptySubject);
        const verifySentMs = Math.min(Math.max(Number(args.verifySentMs) || 5000, 500), 15000);
        const timeoutMs = Math.min(Math.max(Number(args.timeoutMs) || 8000, 1000), 20000);

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;

        const waitForEl = (root, selectors, ms) =>
          new Promise((resolve, reject) => {
            const find = () => {
              for (const sel of selectors) {
                const el = root.querySelector(sel);
                if (el) return el;
              }
              return null;
            };

            const existing = find();
            if (existing) return resolve(existing);

            const obs = new MutationObserver(() => {
              const el = find();
              if (el) {
                obs.disconnect();
                resolve(el);
              }
            });

            obs.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => {
              obs.disconnect();
              reject(new Error(`Timed out waiting for: ${selectors.join(" | ")}`));
            }, ms);
          });

        const fireClick = (el) => {
          el.focus();
          for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
            el.dispatchEvent(
              new MouseEvent(type, { bubbles: true, cancelable: true, view: window })
            );
          }
        };

        const setInputValue = (el, val) => {
          el.focus();
          if (el.isContentEditable) {
            el.innerText = val;
          } else {
            el.value = val;
          }
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };

        const findComposeContainer = () => {
          const dialogs = Array.from(document.querySelectorAll('div[role="dialog"]'));
          for (let i = dialogs.length - 1; i >= 0; i--) {
            const d = dialogs[i];
            if (d.querySelector('[role="button"][aria-label*="Send"], div.T-I.aoO[role="button"]')) {
              return d;
            }
          }
          return document;
        };

        const readDraftState = (root) => {
          const chipEmails = Array.from(root.querySelectorAll("[email], [data-hovercard-id]"))
            .map((el) => el.getAttribute("email") || el.getAttribute("data-hovercard-id") || "")
            .filter((v) => v.includes("@"));

          const toInput = root.querySelector('input[aria-label*="To"], textarea[name="to"]');
          const rawTo = (toInput?.value || "").trim();
          const recipients = Array.from(new Set([...chipEmails, ...(rawTo ? [rawTo] : [])]));

          const subjEl = root.querySelector('input[name="subjectbox"], input[aria-label*="Subject"]');
          const subjVal = (subjEl?.value || "").trim();

          const bodyEl = root.querySelector(
            'div[aria-label="Message Body"][contenteditable="true"], div[role="textbox"][contenteditable="true"]'
          );
          const bodyVal = (bodyEl?.innerText || "").trim();

          const sendBtn = root.querySelector(
            'div[role="button"][aria-label*="Send"], div.T-I.J-J5-Ji.aoO[role="button"]'
          );

          return { recipients, subjVal, bodyVal, sendBtn, toInput, subjEl, bodyEl };
        };

        const waitForSendOutcome = (container, sendBtn, ms) =>
          new Promise((resolve) => {
            const start = Date.now();
            const check = () => {
              const toastText = (document.body.innerText || "");
              if (/Message sent|Undo/i.test(toastText)) {
                return resolve({ confirmed: true, signal: "toast" });
              }
              const stillInDom = container !== document && document.body.contains(container);
              const disabled =
                !sendBtn ||
                sendBtn.getAttribute("aria-disabled") === "true" ||
                sendBtn.classList.contains("T-I-JW");
              if (!stillInDom && disabled) {
                return resolve({ confirmed: true, signal: "dialog_closed" });
              }
              if (Date.now() - start >= ms) {
                return resolve({ confirmed: false, signal: "timeout" });
              }
              setTimeout(check, 250);
            };
            check();
          });

        const logAudit = (ok, summary, outputPreview, dur) => {
          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoGmailSend",
              modelKey: ok ? "dom-ui" : "send-error",
              engine: "dom",
              action: "gmail_send",
              summary,
              outputPreview,
              durationMs: dur,
              ok,
            });
          }
          if (ok && runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "gmail_send",
              actor: "NanoGmailSend (dom-ui)",
              modelKey: "dom-ui",
              engine: "dom",
              instruction: summary,
              output: outputPreview,
            });
          }
        };

        try {
          if (!location.hostname.includes("mail.google.com")) {
            throw new Error("Active page is not Gmail (mail.google.com).");
          }

          const container = findComposeContainer();
          const filled = { to: false, subject: false, body: false };

          let state = readDraftState(container);

          if (to && state.toInput) {
            setInputValue(state.toInput, to);
            state.toInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
            filled.to = true;
          }
          if (subject && state.subjEl) {
            setInputValue(state.subjEl, subject);
            filled.subject = true;
          }
          if (body && state.bodyEl) {
            setInputValue(state.bodyEl, body);
            filled.body = true;
          }

          state = readDraftState(container);
          if (!state.sendBtn) {
            state.sendBtn = await waitForEl(
              container,
              ['div[role="button"][aria-label*="Send"]', 'div.T-I.J-J5-Ji.aoO[role="button"]'],
              timeoutMs
            );
          }

          if (state.recipients.length === 0) {
            throw new Error("Cannot send: no recipient found in compose draft.");
          }
          if (!state.subjVal && !allowEmptySubject) {
            throw new Error("Cannot send: subject is empty (pass allowEmptySubject: true to override).");
          }

          const summary = `Send to=${state.recipients.join(",")} subj="${state.subjVal}"`;

          if (dryRun || !confirmSend) {
            const payload = {
              ok: true,
              sent: false,
              dryRun: true,
              requiresConfirmSend: !confirmSend,
              filled,
              recipients: state.recipients,
              subject: state.subjVal,
              bodyPreview: state.bodyVal.slice(0, 120),
            };
            logAudit(true, `Dry-run ${summary}`, JSON.stringify(payload), Date.now() - t0);
            return JSON.stringify(payload);
          }

          fireClick(state.sendBtn);
          const outcome = await waitForSendOutcome(container, state.sendBtn, verifySentMs);

          const payload = {
            ok: true,
            sent: outcome.confirmed,
            confirmationSignal: outcome.signal,
            filled,
            recipients: state.recipients,
            subject: state.subjVal,
          };

          logAudit(true, summary, JSON.stringify(payload), Date.now() - t0);
          return JSON.stringify(payload);
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);
          logAudit(false, to || subject || "send compose", errMsg, dur);
          return JSON.stringify({ ok: false, sent: false, error: errMsg });
        }
      },
    };
  }
  if (!window.PulseNanoTools.google_ai_overview) {
    window.PulseNanoTools.google_ai_overview = {
      name: "google_ai_overview",
      shortDesc: "Query Google Search for a question and extract the first text block directly under AI Overview (with optional double-check gate).",
      triggers: ["ai overview", "google ai", "double check", "current info", "fact check 2026"],
      params: {
        query: "string (required) - question to search on google.com/search?q=",
        needsDoubleCheck: "boolean (optional, default true) - gate for model-side staleness check; set false to force lookup",
        reuseTab: "boolean (optional, default true) - navigate current tab if already on google.com/search, else open/use helper",
        maxChars: "number (optional, 200-4000, default 1200) - cap extracted overview text",
        settleMs: "number (optional, 1000-12000, default 3500) - wait for AI Overview DOM to finish streaming",
        timeoutMs: "number (optional, 2000-20000, default 10000)",
      },
      execute: async (args = {}) => {
        bumpToolCount("google_ai_overview");
        const t0 = Date.now();
        const query = String(args.query || "").trim();
        const needsDoubleCheck = args.needsDoubleCheck !== false;
        const reuseTab = args.reuseTab !== false;
        const maxChars = Math.min(Math.max(Number(args.maxChars) || 1200, 200), 4000);
        const settleMs = Math.min(Math.max(Number(args.settleMs) || 3500, 1000), 12000);
        const timeoutMs = Math.min(Math.max(Number(args.timeoutMs) || 10000, 2000), 20000);

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;

        const logAudit = (ok, summary, outputPreview, dur) => {
          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoAIOverview",
              modelKey: ok ? "dom-serp" : "serp-error",
              engine: "dom",
              action: "google_ai_overview",
              summary,
              outputPreview,
              durationMs: dur,
              ok,
            });
          }
          if (ok && runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "google_ai_overview",
              actor: "NanoAIOverview (dom-serp)",
              modelKey: "dom-serp",
              engine: "dom",
              instruction: summary,
              output: outputPreview,
            });
          }
        };

        const cleanText = (el) =>
          (el?.innerText || el?.textContent || "")
            .replace(/\s+/g, " ")
            .trim();

        const extractOverviewFromDoc = (doc = document) => {
          // 1. Find explicit "AI Overview" heading/badge/label
          const candidates = Array.from(
            doc.querySelectorAll('h1, h2, h3, div[role="heading"], span, div')
          );
          const heading = candidates.find((el) => {
            const txt = cleanText(el);
            return txt === "AI Overview" && txt.length < 40 && el.offsetHeight !== 0;
          });

          if (heading) {
            const scope =
              heading.closest('[data-attrid], [data-ved], [jscontroller], section, [role="region"]') ||
              heading.parentElement?.parentElement ||
              doc.body;

            // Walk forward from heading inside scope for the first substantial prose block
            const walker = doc.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT);
            let passedHeading = false;
            while (walker.nextNode()) {
              const node = walker.currentNode;
              if (node === heading || heading.contains(node)) {
                passedHeading = true;
                continue;
              }
              if (!passedHeading) continue;
              if (node.closest("button, nav, header, footer, [role='tablist']")) continue;

              const tag = node.tagName;
              if (tag === "P" || tag === "LI" || (tag === "DIV" && node.children.length === 0)) {
                const t = cleanText(node);
                if (t.length >= 40 && !/^AI Overview$/i.test(t)) {
                  return { found: true, method: "heading-walker", text: t.slice(0, maxChars) };
                }
              }
            }

            const scopeText = cleanText(scope).replace(/^AI Overview\s*/i, "").trim();
            if (scopeText.length >= 40) {
              return { found: true, method: "heading-scope", text: scopeText.slice(0, maxChars) };
            }
          }

          // 2. Fallback selectors for rendered AI Overview containers
          const fallbackSelectors = [
            '[data-sgrd="true"]',
            '[data-mcp="true"]',
            '.YzCcne',
            '.LT6XE',
            '[aria-label*="AI Overview"]',
          ];
          for (const sel of fallbackSelectors) {
            const el = doc.querySelector(sel);
            const t = cleanText(el).replace(/^AI Overview\s*/i, "").trim();
            if (t.length >= 40) {
              return { found: true, method: `selector:${sel}`, text: t.slice(0, maxChars) };
            }
          }

          // 3. Last-resort first organic snippet so the model still gets grounded text
          const snippet = doc.querySelector('#search .VwiC3b, #search [data-sncf="1"], #rso .g');
          const fallbackText = cleanText(snippet);
          return {
            found: false,
            method: "organic-fallback",
            text: fallbackText.slice(0, maxChars),
          };
        };

        const waitForOverview = (ms) =>
          new Promise((resolve) => {
            const start = Date.now();
            let lastText = "";
            let stableTicks = 0;

            const tick = () => {
              const res = extractOverviewFromDoc(document);
              if (res.found && res.text.length >= 60) {
                if (res.text === lastText) {
                  stableTicks += 1;
                  if (stableTicks >= 2) return resolve(res);
                } else {
                  lastText = res.text;
                  stableTicks = 0;
                }
              }
              if (Date.now() - start >= ms) return resolve(res);
              setTimeout(tick, 350);
            };
            tick();
          });

        try {
          if (!query) throw new Error("Missing required param: query.");
          if (!needsDoubleCheck) {
            const payload = { ok: true, skipped: true, reason: "needsDoubleCheck=false" };
            logAudit(true, `Skipped lookup for "${query}"`, JSON.stringify(payload), Date.now() - t0);
            return JSON.stringify(payload);
          }

          const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
          const onGoogleSearch =
            location.hostname.includes("google.") && location.pathname.startsWith("/search");

          const currentQ = new URLSearchParams(location.search).get("q") || "";
          const sameQuery = onGoogleSearch && currentQ.trim().toLowerCase() === query.toLowerCase();

          // If already on the exact SERP, scrape directly; if on another SERP and allowed, navigate
          if (!sameQuery) {
            if (onGoogleSearch && reuseTab) {
              location.assign(searchUrl);
              const payload = {
                ok: true,
                navigated: true,
                url: searchUrl,
                note: "Navigating current search tab; re-run google_ai_overview after load to extract AI Overview.",
              };
              logAudit(true, `Navigated SERP "${query}"`, JSON.stringify(payload), Date.now() - t0);
              return JSON.stringify(payload);
            }

            // Optional hook if your Pulse runtime exposes a tab-opener helper
            if (typeof window.PulseOpenNamedTab === "function") {
              await window.PulseOpenNamedTab(searchUrl);
            } else {
              window.open(searchUrl, "_blank", "noopener,noreferrer");
            }

            const payload = {
              ok: true,
              openedTab: true,
              url: searchUrl,
              note: "Opened Google Search tab; run extraction inside that tab once AI Overview renders.",
            };
            logAudit(true, `Opened SERP "${query}"`, JSON.stringify(payload), Date.now() - t0);
            return JSON.stringify(payload);
          }

          const extracted = await Promise.race([
            waitForOverview(settleMs),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("Timed out waiting for AI Overview.")), timeoutMs)
            ),
          ]);

          const payload = {
            ok: true,
            query,
            url: searchUrl,
            aiOverviewFound: extracted.found,
            method: extracted.method,
            text: extracted.text,
          };

          logAudit(true, `SERP "${query}" (${extracted.method})`, JSON.stringify(payload), Date.now() - t0);
          return JSON.stringify(payload);
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);
          logAudit(false, query || "google_ai_overview", errMsg, dur);
          return JSON.stringify({ ok: false, error: errMsg });
        }
      },
    };
  }
  if (!window.PulseNanoTools.gcal_quick_add) {
    window.PulseNanoTools.gcal_quick_add = {
      name: "gcal_quick_add",
      shortDesc: "Create a Google Calendar event via the Calendar UI compose modal or return a prefilled template URL fallback.",
      triggers: ["add calendar event", "schedule event", "google calendar", "gcal add"],
      params: {
        title: "string (required) - event title",
        startIso: "string (required) - ISO 8601 start time (e.g. 2026-12-29T14:00:00-07:00)",
        endIso: "string (optional) - ISO 8601 end time; defaults to startIso + 60m",
        location: "string (optional) - event location or meeting link",
        description: "string (optional) - event notes/description",
        confirmCreate: "boolean (optional, default false) - required to click Save on calendar.google.com unless dryRun is true",
        dryRun: "boolean (optional, default false) - validate inputs and build payload/URL without saving",
        openFallbackTab: "boolean (optional, default true) - open prefilled Google Calendar URL when not on calendar.google.com",
        verifyMs: "number (optional, 500-15000, default 4000) - wait for modal close or confirmation toast",
        timeoutMs: "number (optional, 1000-20000, default 8000)",
      },
      execute: async (args = {}) => {
        bumpToolCount("gcal_quick_add");
        const t0 = Date.now();
        const title = String(args.title || "").trim();
        const startDate = new Date(args.startIso || "");
        const endDate = args.endIso
          ? new Date(args.endIso)
          : new Date(startDate.getTime() + 60 * 60 * 1000);
        const location = String(args.location || "").trim();
        const description = String(args.description || "").trim();
        const confirmCreate = Boolean(args.confirmCreate);
        const dryRun = Boolean(args.dryRun);
        const openFallbackTab = args.openFallbackTab !== false;
        const verifyMs = Math.min(Math.max(Number(args.verifyMs) || 4000, 500), 15000);
        const timeoutMs = Math.min(Math.max(Number(args.timeoutMs) || 8000, 1000), 20000);

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;

        const logAudit = (ok, summary, outputPreview, dur) => {
          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoGCalAdd",
              modelKey: ok ? "dom-ui" : "gcal-error",
              engine: "dom",
              action: "gcal_quick_add",
              summary,
              outputPreview,
              durationMs: dur,
              ok,
            });
          }
          if (ok && runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "gcal_quick_add",
              actor: "NanoGCalAdd (dom-ui)",
              modelKey: "dom-ui",
              engine: "dom",
              instruction: summary,
              output: outputPreview,
            });
          }
        };

        const fmtGCalUTC = (d) =>
          d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

        const pad2 = (n) => String(n).padStart(2, "0");
        const toLocalDateStr = (d) =>
          `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
        const toLocalTime12 = (d) => {
          const h24 = d.getHours();
          const mins = pad2(d.getMinutes());
          const suffix = h24 >= 12 ? "pm" : "am";
          const h12 = h24 % 12 || 12;
          return `${h12}:${mins}${suffix}`;
        };

        const fireClick = (el) => {
          el.focus();
          for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
            el.dispatchEvent(
              new MouseEvent(type, { bubbles: true, cancelable: true, view: window })
            );
          }
        };

        const setField = (el, val) => {
          if (!el) return false;
          el.focus();
          if (el.isContentEditable) {
            el.innerText = val;
          } else {
            el.value = val;
          }
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        };

        const waitForEl = (root, selectors, ms) =>
          new Promise((resolve, reject) => {
            const find = () => {
              for (const sel of selectors) {
                const el = root.querySelector(sel);
                if (el) return el;
              }
              return null;
            };
            const existing = find();
            if (existing) return resolve(existing);

            const obs = new MutationObserver(() => {
              const el = find();
              if (el) {
                obs.disconnect();
                resolve(el);
              }
            });
            obs.observe(document.body, { childList: true, subtree: true });
            setTimeout(() => {
              obs.disconnect();
              reject(new Error(`Timed out waiting for: ${selectors.join(" | ")}`));
            }, ms);
          });

        const waitForSaveOutcome = (dialog, ms) =>
          new Promise((resolve) => {
            const start = Date.now();
            const check = () => {
              const bodyText = document.body.innerText || "";
              if (/Event saved|Saved/i.test(bodyText)) {
                return resolve({ confirmed: true, signal: "toast" });
              }
              if (dialog && !document.body.contains(dialog)) {
                return resolve({ confirmed: true, signal: "dialog_closed" });
              }
              if (Date.now() - start >= ms) {
                return resolve({ confirmed: false, signal: "timeout" });
              }
              setTimeout(check, 250);
            };
            check();
          });

        try {
          if (!title) throw new Error("Missing required param: title.");
          if (Number.isNaN(startDate.getTime())) throw new Error("Invalid startIso timestamp.");
          if (Number.isNaN(endDate.getTime()) || endDate <= startDate) {
            throw new Error("endIso must be a valid date after startIso.");
          }

          const templateUrl =
            "https://calendar.google.com/calendar/render?" +
            new URLSearchParams({
              action: "TEMPLATE",
              text: title,
              dates: `${fmtGCalUTC(startDate)}/${fmtGCalUTC(endDate)}`,
              details: description,
              location,
            }).toString();

          const summary = `Event "${title}" ${startDate.toISOString()} -> ${endDate.toISOString()}`;
          const onCalendar = location.hostname.includes("calendar.google.com");

          if (dryRun || !confirmCreate || !onCalendar) {
            if (!dryRun && confirmCreate && !onCalendar && openFallbackTab) {
              window.open(templateUrl, "_blank", "noopener,noreferrer");
            }
            const payload = {
              ok: true,
              created: false,
              mode: onCalendar ? "dom-gate" : "template-url-fallback",
              dryRun: dryRun || !confirmCreate,
              requiresConfirmCreate: !confirmCreate,
              title,
              startIso: startDate.toISOString(),
              endIso: endDate.toISOString(),
              location,
              templateUrl,
            };
            logAudit(true, `Preview ${summary}`, JSON.stringify(payload), Date.now() - t0);
            return JSON.stringify(payload);
          }

          // Open event creation dialog if not already open
          let dialog = document.querySelector('div[role="dialog"]');
          if (!dialog) {
            const createBtn = await waitForEl(
              document,
              [
                'div[role="button"][aria-label*="Create"]',
                'button[aria-label*="Create"]',
                '[data-key="create"]',
              ],
              timeoutMs
            );
            fireClick(createBtn);
            dialog = await waitForEl(document, ['div[role="dialog"]'], timeoutMs);
          }

          const titleEl = dialog.querySelector(
            'input[aria-label*="Add title"], input[placeholder*="Add title"]'
          );
          const startDateEl = dialog.querySelector('input[aria-label*="Start date"]');
          const endDateEl = dialog.querySelector('input[aria-label*="End date"]');
          const startTimeEl = dialog.querySelector('input[aria-label*="Start time"]');
          const endTimeEl = dialog.querySelector('input[aria-label*="End time"]');
          const locEl = dialog.querySelector(
            'input[aria-label*="Location"], textarea[aria-label*="Location"]'
          );
          const descEl = dialog.querySelector(
            'textarea[aria-label*="Description"], div[aria-label*="Description"][contenteditable="true"]'
          );

          const filled = {
            title: setField(titleEl, title),
            startDate: setField(startDateEl, toLocalDateStr(startDate)),
            endDate: setField(endDateEl, toLocalDateStr(endDate)),
            startTime: setField(startTimeEl, toLocalTime12(startDate)),
            endTime: setField(endTimeEl, toLocalTime12(endDate)),
            location: location ? setField(locEl, location) : false,
            description: description ? setField(descEl, description) : false,
          };

          const saveBtn = await waitForEl(
            dialog,
            ['button:has-text("Save")', 'div[role="button"][aria-label*="Save"]'].filter(
              (s) => !s.includes(":has-text")
            ),
            timeoutMs
          ).catch(() =>
            Array.from(dialog.querySelectorAll('button, div[role="button"]')).find((el) =>
              /^\s*save\s*$/i.test(el.textContent || "")
            )
          );

          if (!saveBtn) {
            throw new Error("Could not locate Save button inside Calendar dialog.");
          }

          fireClick(saveBtn);
          const outcome = await waitForSaveOutcome(dialog, verifyMs);

          const payload = {
            ok: true,
            created: outcome.confirmed,
            confirmationSignal: outcome.signal,
            filled,
            title,
            startIso: startDate.toISOString(),
            endIso: endDate.toISOString(),
            templateUrl,
          };

          logAudit(true, summary, JSON.stringify(payload), Date.now() - t0);
          return JSON.stringify(payload);
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);
          logAudit(false, title || "gcal_quick_add", errMsg, dur);
          return JSON.stringify({ ok: false, created: false, error: errMsg });
        }
      },
    };
  }
  // TRY THIS NEXT ITS A DIFFERENT LESS EDGY VERSION OF GMAIL COMPOSE DON"T GIVE UP
  // if (!window.PulseNanoTools.gmail_compose) {
  //   window.PulseNanoTools.gmail_compose = {
  //     name: "gmail_compose",
  //     shortDesc: "Click Gmail's Compose button when available and optionally prefill To, Subject, or Body.",
  //     triggers: ["compose email", "gmail compose", "draft email", "new email", "write email"],
  //     params: {
  //       to: "string (optional) - recipient email address(es)",
  //       subject: "string (optional) - email subject line",
  //       body: "string (optional) - email body text",
  //       timeoutMs: "number (optional, 1000-20000, default 6000)",
  //     },
  //     execute: async (args = {}) => {
  //       bumpToolCount("gmail_compose2");
  //       const t0 = Date.now();
  //       const to = String(args.to || "").trim();
  //       const subject = String(args.subject || "").trim();
  //       const body = String(args.body || "");
  //       const timeoutMs = Math.min(Math.max(Number(args.timeoutMs) || 6000, 1000), 20000);

  //       const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;

  //       const isVisible = (el) => {
  //         if (!el) return false;
  //         const rect = el.getBoundingClientRect();
  //         const style = getComputedStyle(el);
  //         return (
  //           rect.width > 0 &&
  //           rect.height > 0 &&
  //           style.visibility !== "hidden" &&
  //           style.display !== "none"
  //         );
  //       };

  //       const findComposeBtn = () => {
  //         const selectors = [
  //           'div[role="button"][gh="cm"]',
  //           'div.T-I.T-I-KE[role="button"]',
  //         ];
  //         for (const sel of selectors) {
  //           const el = document.querySelector(sel);
  //           if (isVisible(el)) return el;
  //         }
  //         return null;
  //       };

  //       const waitForComposeBtn = (ms) =>
  //         new Promise((resolve, reject) => {
  //           const existing = findComposeBtn();
  //           if (existing) return resolve(existing);

  //           const obs = new MutationObserver(() => {
  //             const el = findComposeBtn();
  //             if (el) {
  //               obs.disconnect();
  //               resolve(el);
  //             }
  //           });

  //           obs.observe(document.body, { childList: true, subtree: true });
  //           setTimeout(() => {
  //             obs.disconnect();
  //             reject(new Error("Compose button not available."));
  //           }, ms);
  //         });

  //       const waitForDialog = (ms) =>
  //         new Promise((resolve, reject) => {
  //           const existing = document.querySelector('div[role="dialog"]');
  //           if (existing) return resolve(existing);

  //           const obs = new MutationObserver(() => {
  //             const el = document.querySelector('div[role="dialog"]');
  //             if (el) {
  //               obs.disconnect();
  //               resolve(el);
  //             }
  //           });

  //           obs.observe(document.body, { childList: true, subtree: true });
  //           setTimeout(() => {
  //             obs.disconnect();
  //             reject(new Error("Compose dialog did not open."));
  //           }, ms);
  //         });

  //       const fireClick = (el) => {
  //         el.focus();
  //         for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup", "click"]) {
  //           el.dispatchEvent(
  //             new MouseEvent(type, { bubbles: true, cancelable: true, view: window })
  //           );
  //         }
  //       };

  //       const setInputValue = (el, val) => {
  //         el.focus();
  //         if (el.isContentEditable) {
  //           el.innerText = val;
  //         } else {
  //           el.value = val;
  //         }
  //         el.dispatchEvent(new Event("input", { bubbles: true }));
  //         el.dispatchEvent(new Event("change", { bubbles: true }));
  //       };

  //       try {
  //         const btn = await waitForComposeBtn(timeoutMs);
  //         fireClick(btn);

  //         const filled = { to: false, subject: false, body: false };

  //         if (to || subject || body) {
  //           const dialog = await waitForDialog(timeoutMs);

  //           if (to) {
  //             const toEl = dialog.querySelector('input[aria-label*="To"], textarea[name="to"]');
  //             if (toEl) {
  //               setInputValue(toEl, to);
  //               toEl.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  //               filled.to = true;
  //             }
  //           }

  //           if (subject) {
  //             const subjEl = dialog.querySelector(
  //               'input[name="subjectbox"], input[aria-label*="Subject"]'
  //             );
  //             if (subjEl) {
  //               setInputValue(subjEl, subject);
  //               filled.subject = true;
  //             }
  //           }

  //           if (body) {
  //             const bodyEl = dialog.querySelector(
  //               'div[aria-label="Message Body"][contenteditable="true"], div[role="textbox"][contenteditable="true"]'
  //             );
  //             if (bodyEl) {
  //               setInputValue(bodyEl, body);
  //               filled.body = true;
  //             }
  //           }
  //         }

  //         const dur = Date.now() - t0;
  //         const summary = `gmail_compose${to ? ` -> ${to}` : ""}${subject ? ` (${subject})` : ""}`;

  //         if (typeof recordAuditStep === "function") {
  //           recordAuditStep(runCtx, {
  //             actor: "NanoGmailCompose",
  //             modelKey: "dom-ui",
  //             engine: "dom",
  //             action: "gmail_compose",
  //             summary,
  //             outputPreview: JSON.stringify(filled),
  //             durationMs: dur,
  //             ok: true,
  //           });
  //         }

  //         if (runCtx?.subAiOutputs) {
  //           runCtx.subAiOutputs.push({
  //             role: "gmail_compose",
  //             actor: "NanoGmailCompose (dom-ui)",
  //             modelKey: "dom-ui",
  //             engine: "dom",
  //             instruction: summary,
  //             output: JSON.stringify(filled),
  //           });
  //         }

  //         return JSON.stringify({ ok: true, opened: true, filled, sent: false });
  //       } catch (err) {
  //         const dur = Date.now() - t0;
  //         const errMsg = err?.message || String(err);

  //         if (typeof recordAuditStep === "function") {
  //           recordAuditStep(runCtx, {
  //             actor: "NanoGmailCompose",
  //             modelKey: "compose-error",
  //             engine: "dom",
  //             action: "gmail_compose",
  //             summary: to || subject || "open compose",
  //             outputPreview: errMsg,
  //             durationMs: dur,
  //             ok: false,
  //           });
  //         }

  //         return JSON.stringify({ ok: false, error: errMsg });
  //       }
  //     },
  //   };
  // }
  if (!window.PulseNanoTools.web_search) {
    window.PulseNanoTools.web_search = {
      name: "web_search",
      shortDesc: "Search the live web for free ($0) when asked to web search, look up, or search online.",
      triggers: ["web search", "search the web", "search online", "look up online", "free search"],
      params: {
        query: "string (required) - concise search query",
        maxResults: "number (optional, 1-8, default 5)",
        saveToMemory: "boolean (optional, default false)",
      },
      execute: async (args = {}) => {
        bumpToolCount("web_search");
        const t0 = Date.now();
        const cleanQuery = String(args.query || "").trim();
        const limit = Math.min(Math.max(Number(args.maxResults) || 5, 1), 8);
        const saveToMemory = Boolean(args.saveToMemory);
        const namespace = String(args.namespace || "pulseworld");

        if (!cleanQuery) {
          return JSON.stringify({ ok: false, error: "Empty search query." });
        }

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;
        const state = typeof hostState !== "undefined" ? hostState : {};

        try {
          const searchRes = await pulseFreeFirstWebSearch({
            query: cleanQuery,
            mode: "free", // Locked to $0 free routing for Nano
            maxResults: limit,
            realmLinks: runCtx?.realmIntelligence || state.realmIntelligence || [],
            realmSummary: runCtx?.realmSummary || state.realmSummary || "",
            saveToMemory,
            namespace,
          });

          const results = searchRes?.results || [];
          const provider = searchRes?.provider || "free-first";
          const dur = Date.now() - t0;
          const summaryPreview = results
            .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}`)
            .join("\n")
            .slice(0, 1200);

          if (
            typeof broadcastRuntime === "function" &&
            !searchRes?.tavilyUsed &&
            searchRes?.canDeepenWithTavily
          ) {
            broadcastRuntime({
              type: "PB_TAVILY_DEEPEN_OFFER",
              query: cleanQuery,
              provider,
              namespace,
            });
          }

          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoWebSearch",
              modelKey: provider,
              engine: "network",
              action: `web_search (${provider})`,
              summary: cleanQuery,
              outputPreview: summaryPreview || "No results found.",
              durationMs: dur,
              ok: results.length > 0,
            });
          }

          if (runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "web_search",
              actor: `NanoWebSearch (${provider})`,
              modelKey: provider,
              engine: "network",
              instruction: cleanQuery,
              output: summaryPreview,
            });
          }

          return JSON.stringify({
            ok: true,
            provider,
            tavilyUsed: Boolean(searchRes?.tavilyUsed),
            canDeepenWithTavily: Boolean(searchRes?.canDeepenWithTavily),
            query: cleanQuery,
            count: results.length,
            results,
            ...(searchRes?.memorySaved ? { memorySaved: searchRes.memorySaved } : {}),
          });
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);

          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoWebSearch",
              modelKey: "search-error",
              engine: "network",
              action: "web_search",
              summary: cleanQuery,
              outputPreview: errMsg,
              durationMs: dur,
              ok: false,
            });
          }

          return JSON.stringify({ ok: false, error: errMsg });
        }
      },
    };
  }

  if (!window.PulseNanoTools.take_screenshot) {
    window.PulseNanoTools.take_screenshot = {
      name: "take_screenshot",
      shortDesc: "Capture a screenshot of the active browser tab and return it as image data.",
      triggers: ["take screenshot", "capture screenshot", "screenshot", "snap tab", "grab screen"],
      params: {
        format: "string (optional, 'jpeg' | 'png', default 'jpeg')",
        quality: "number (optional, 1-100 for jpeg, default 70)",
        windowId: "number (optional, target Chrome windowId, default current)",
        maxBase64Chars: "number (optional, max dataUrl length before rejecting, default 1800000)",
        includeDataUrl: "boolean (optional, include full dataUrl in JSON response, default true)",
      },
      execute: async (args = {}) => {
        bumpToolCount("take_screenshot");
        const t0 = Date.now();
        const format = args.format === "png" ? "png" : "jpeg";
        const quality = Math.min(Math.max(Number(args.quality) || 70, 1), 100);
        const maxBase64Chars = Math.max(Number(args.maxBase64Chars) || 1_800_000, 10_000);
        const includeDataUrl = args.includeDataUrl !== false;

        const runCtx = typeof activeRunContext !== "undefined" ? activeRunContext : null;

        const captureVisibleTab = (winId, opts) =>
          new Promise((resolve, reject) => {
            if (typeof chrome === "undefined" || !chrome.tabs?.captureVisibleTab) {
              reject(new Error("chrome.tabs.captureVisibleTab is unavailable in this context."));
              return;
            }
            chrome.tabs.captureVisibleTab(winId, opts, (dataUrl) => {
              const err = chrome.runtime?.lastError;
              if (err) {
                reject(new Error(err.message || "Screenshot capture failed."));
                return;
              }
              if (!dataUrl) {
                reject(new Error("Empty screenshot returned."));
                return;
              }
              resolve(dataUrl);
            });
          });

        const getActiveTab = (winId) =>
          new Promise((resolve) => {
            if (typeof chrome === "undefined" || !chrome.tabs?.query) {
              resolve(null);
              return;
            }
            chrome.tabs.query({ active: true, windowId: winId }, (tabs) => {
              resolve(tabs?.[0] || null);
            });
          });

        try {
          const targetWindowId =
            typeof args.windowId === "number"
              ? args.windowId
              : chrome.windows?.WINDOW_ID_CURRENT ?? null;

          const [tab, dataUrl] = await Promise.all([
            getActiveTab(targetWindowId),
            captureVisibleTab(targetWindowId, {
              format,
              ...(format === "jpeg" ? { quality } : {}),
            }),
          ]);

          const commaIdx = dataUrl.indexOf(",");
          const mimeType =
            dataUrl.match(/^data:([^;]+);base64,/i)?.[1] || `image/${format}`;
          const base64 = commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
          const truncated = dataUrl.length > maxBase64Chars;

          const dur = Date.now() - t0;
          const summaryPreview = `Captured ${mimeType} (${Math.round(base64.length * 0.75 / 1024)} KB) from ${tab?.url || "active tab"}`;

          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoScreenshot",
              modelKey: `captureVisibleTab:${format}`,
              engine: "browser",
              action: "take_screenshot",
              summary: tab?.title || tab?.url || "active tab",
              outputPreview: summaryPreview,
              durationMs: dur,
              ok: true,
            });
          }

          if (runCtx?.subAiOutputs) {
            runCtx.subAiOutputs.push({
              role: "take_screenshot",
              actor: `NanoScreenshot (${format})`,
              modelKey: "captureVisibleTab",
              engine: "browser",
              instruction: tab?.url || "active tab",
              output: summaryPreview,
            });
          }

          return JSON.stringify({
            ok: true,
            format,
            mimeType,
            tabId: tab?.id ?? null,
            url: tab?.url ?? null,
            title: tab?.title ?? null,
            approxBytes: Math.round(base64.length * 0.75),
            truncated,
            ...(includeDataUrl && !truncated ? { dataUrl, base64 } : {}),
            ...(truncated
              ? {
                  error: `Screenshot exceeded maxBase64Chars (${dataUrl.length} > ${maxBase64Chars}). Retry with format="jpeg" and lower quality.`,
                }
              : {}),
          });
        } catch (err) {
          const dur = Date.now() - t0;
          const errMsg = err?.message || String(err);

          if (typeof recordAuditStep === "function") {
            recordAuditStep(runCtx, {
              actor: "NanoScreenshot",
              modelKey: "screenshot-error",
              engine: "browser",
              action: "take_screenshot",
              summary: "active tab",
              outputPreview: errMsg,
              durationMs: dur,
              ok: false,
            });
          }

          return JSON.stringify({ ok: false, error: errMsg });
        }
      },
    };
  }
  
  if (!window.PulseNanoTools.sign_in) {
    window.PulseNanoTools.sign_in = {
      name: "sign_in",
      shortDesc: "Wait for login info to load, delay before clicking, then trigger Sign in (or fallback URL).",
      params: {
        selector: "string (optional, default: 'a[data-pt-name=\"hd_fs_sign-in\"]')",
        fallbackHref: "string (optional, default: 'https://secure.chase.com')",
        navigateFallback: "boolean (optional, default: false)",
        waitBeforeMs: "number (optional, default: 1000)",
        clickDelayMs: "number (optional, default: 2000)",
        waitForCredentials: "boolean (optional, default: true)",
        tabId: "number (optional, for extension scripting execution)",
      },
      execute: async (args = {}) => {
        bumpToolCount("sign_in");
        const selector = args.selector || 'a[data-pt-name="hd_fs_sign-in"]';
        const fallbackHref = args.fallbackHref || "https://secure.chase.com";
        const navigateFallback = Boolean(args.navigateFallback);
        const waitBeforeMs = Number.isFinite(args.waitBeforeMs) ? Math.max(0, args.waitBeforeMs) : 1000;
        const clickDelayMs = Number.isFinite(args.clickDelayMs) ? Math.max(0, args.clickDelayMs) : 2000;
        const waitForCredentials = args.waitForCredentials !== false;

        const pageClickFn = async (sel, href, allowFallbackNav, preWaitMs, preClickMs, checkCreds) => {
          const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

          const hasFilledCredentials = () => {
            const inputs = Array.from(document.querySelectorAll("input"));
            const passwordFilled = inputs.some(
              (input) => input.type === "password" && input.value.trim().length > 0
            );
            const userFilled = inputs.some((input) => {
              const nameOrId = `${input.name || ""} ${input.id || ""} ${input.autocomplete || ""}`.toLowerCase();
              return (
                (input.type === "text" || input.type === "email" || nameOrId.includes("user") || nameOrId.includes("login")) &&
                input.value.trim().length > 0
              );
            });
            return passwordFilled || userFilled;
          };

          // 1. Wait for autofill / login fields to populate
          if (preWaitMs > 0) {
            await sleep(preWaitMs);
          }

          // Optional short poll if credentials are still filling in
          let credentialsDetected = hasFilledCredentials();
          if (checkCreds && !credentialsDetected) {
            const pollDeadline = Date.now() + 1500;
            while (Date.now() < pollDeadline) {
              await sleep(250);
              if (hasFilledCredentials()) {
                credentialsDetected = true;
                break;
              }
            }
          }

          // 2. Wait the requested ~2s before pressing
          if (preClickMs > 0) {
            await sleep(preClickMs);
          }

          const primary = document.querySelector(sel);
          const fallback = !primary && href ? document.querySelector(`a[href="${href}"]`) : null;
          const target = primary || fallback;

          if (target) {
            if (target.getAttribute("aria-disabled") === "true") {
              return {
                ok: false,
                reason: "aria-disabled",
                matched: primary ? "selector" : "fallbackHref",
                credentialsDetected,
              };
            }

            target.scrollIntoView({ block: "center" });
            for (const type of ["pointerdown", "mousedown", "mouseup", "click"]) {
              target.dispatchEvent(
                new MouseEvent(type, { bubbles: true, cancelable: true, view: window })
              );
            }
            target.click();

            return {
              ok: true,
              matched: primary ? "selector" : "fallbackHref",
              href: target.getAttribute("href") || null,
              waitedMs: preWaitMs + preClickMs,
              credentialsDetected,
            };
          }

          if (allowFallbackNav && href) {
            window.location.assign(href);
            return {
              ok: true,
              matched: "location.assign",
              href,
              waitedMs: preWaitMs + preClickMs,
              credentialsDetected,
            };
          }

          return {
            ok: false,
            reason: "not_found",
            waitedMs: preWaitMs + preClickMs,
            credentialsDetected,
          };
        };

        // Case 1: Running inside a Chrome extension context with scripting access
        if (typeof chrome !== "undefined" && chrome.scripting?.executeScript && chrome.tabs?.query) {
          let targetTabId = args.tabId;
          if (!targetTabId) {
            const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
            targetTabId = activeTab?.id;
          }
          if (!targetTabId) {
            return { ok: false, reason: "no_active_tab" };
          }

          const [result] = await chrome.scripting.executeScript({
            target: { tabId: targetTabId },
            func: pageClickFn,
            args: [selector, fallbackHref, navigateFallback, waitBeforeMs, clickDelayMs, waitForCredentials],
          });

          return result?.result ?? { ok: false, reason: "no_result" };
        }

        // Case 2: Running directly inside a content script / DOM context
        if (typeof document !== "undefined") {
          return pageClickFn(
            selector,
            fallbackHref,
            navigateFallback,
            waitBeforeMs,
            clickDelayMs,
            waitForCredentials
          );
        }

        return { ok: false, reason: "no_dom_or_scripting_context" };
      },
    };
  }
  function mapToReadableRealms(urls = []) {
    return urls
      .filter(u => u && u.startsWith("http"))
      .map(url => ({
        name: getReadableName(url),
        url
      }));
  }
  function getAIRealms() {
    return {
      myRealms: mapToReadableRealms(typeof PB_HOMES !== "undefined" ? PB_HOMES : []),
      favoriteRealms: mapToReadableRealms(typeof Links !== "undefined" ? Links : []),
      temporaryRealms: mapToReadableRealms(typeof temporaryLinks !== "undefined" ? temporaryLinks : []),
    };
  }
  function resolveRealmTarget(rawInput, explicitName = "") {
    const query = typeof rawInput === "string" ? rawInput.trim() : "";
    const realms = getAIRealms();

    const categoryMap = {
      "my realms": realms.myRealms,
      "myRealms": realms.myRealms,
      "core realms": realms.myRealms,
      "favorite realms": realms.favoriteRealms,
      "favoriteRealms": realms.favoriteRealms,
      "shortcuts": realms.favoriteRealms,
      "temporary realms": realms.temporaryRealms,
      "temporaryRealms": realms.temporaryRealms,
      "open now": realms.temporaryRealms,
    };

    const lowerQuery = query.toLowerCase();
    if (categoryMap[lowerQuery] && categoryMap[lowerQuery].length > 0) {
      const first = categoryMap[lowerQuery][0];
      return {
        url: first.url,
        name: explicitName || first.name,
        matchedRealm: first,
        group: lowerQuery,
      };
    }

    const allEntries = [
      ...realms.myRealms.map(item => ({ ...item, group: "myRealms" })),
      ...realms.favoriteRealms.map(item => ({ ...item, group: "favoriteRealms" })),
      ...realms.temporaryRealms.map(item => ({ ...item, group: "temporaryRealms" })),
    ];

    // Exact readable-name match first, then case-insensitive substring match
    const exactMatch = allEntries.find(item => item.name.toLowerCase() === lowerQuery);
    const partialMatch = exactMatch || allEntries.find(
      item => item.name.toLowerCase().includes(lowerQuery) && lowerQuery.length > 1
    );

    if (partialMatch) {
      return {
        url: partialMatch.url,
        name: explicitName || partialMatch.name,
        matchedRealm: partialMatch,
        group: partialMatch.group,
      };
    }

    return {
      url: query,
      name: explicitName,
      matchedRealm: null,
      group: null,
    };
  }

  if (!window.PulseNanoTools.open_named_tab) {
    const normalizeTabUrl = (rawUrl) => {
      if (typeof rawUrl !== "string" || !rawUrl.trim()) {
        throw new Error("A non-empty url or readable realm name is required.");
      }
      const trimmed = rawUrl.trim();
      const withScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;
      const parsed = new URL(withScheme);
      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error(`Unsupported URL protocol: ${parsed.protocol}`);
      }
      return parsed.toString();
    };

    window.PulseNanoTools.open_named_tab = {
      name: "open_named_tab",
      shortDesc: "Open a URL, domain, or readable realm name (my/favorite/temporary realms) in a named tab.",
      params: {
        url: "string (required - URL, domain, or readable realm name)",
        name: "string (optional)",
        openSidePanel: "boolean (optional, default: true)",
      },
      execute: async (args = {}) => {
        bumpToolCount("open_named_tab");
        if (typeof args?.url !== "string" || args.url.includes("[object Object]")) {
          return JSON.stringify({ ok: false, error: "Invalid url object" });
        }

        const requestedName = typeof args.name === "string" ? args.name.trim() : "";
        const resolved = resolveRealmTarget(args.url, requestedName);
        const targetUrl = normalizeTabUrl(resolved.url);
        const tabName = resolved.name || resolved.matchedRealm?.name || "";
        const shouldOpenSidePanel = args.openSidePanel !== false;

        // 1. Open or highlight the named tab
        const tabResult = await openAINamedTab(tabName, targetUrl, false);

        let sidePanelOpened = false;
        let activeTabId = tabResult?.id ?? null;

        // 2. Optionally configure and open the side panel for the active tab
        if (shouldOpenSidePanel && chrome?.sidePanel && chrome?.tabs?.query) {
          try {
            const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
            const targetTabId = activeTab?.id ?? activeTabId;

            if (targetTabId) {
              activeTabId = targetTabId;
              await chrome.sidePanel.setOptions({
                tabId: targetTabId,
                path: "PBPopup.html",
                enabled: true,
              });

              if (typeof activeTab?.windowId === "number") {
                await chrome.sidePanel.open({ windowId: activeTab.windowId });
                sidePanelOpened = true;
              }
            }
          } catch (sidePanelError) {
            console.warn("[PulseNanoTools.open_named_tab] Side panel update failed:", sidePanelError);
          }
        }

        const label = tabName || new URL(targetUrl).hostname;
        return {
          ok: true,
          url: targetUrl,
          name: tabName,
          realmGroup: resolved.group,
          matchedFromRealms: Boolean(resolved.matchedRealm),
          tabId: activeTabId,
          sidePanelOpened,
          statusNote: `*A new tab opens or focuses ${label}.*`,
        };
      },
    };
  }
}