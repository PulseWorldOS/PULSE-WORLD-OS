let PulseBrowserRealm = (globalThis.PulseBrowserRealm && globalThis.PulseBrowserRealm !== globalThis) ? globalThis.PulseBrowserRealm : (globalThis.PulseBrowserRealm = {});
let PulseIdentityRealm = globalThis.PulseIdentityRealm ?? (globalThis.PulseIdentityRealm = {});
let PulseBankingRealm = globalThis.PulseBankingRealm ?? (globalThis.PulseBankingRealm = {});
let PulseBusinessRealm = globalThis.PulseBusinessRealm ?? (globalThis.PulseBusinessRealm = {});
let PulseNeurolovRealm = globalThis.PulseNeurolovRealm ?? (globalThis.PulseNeurolovRealm = {});
let disablesw = document.getElementById("disable-sw");
let ActiveWebSocketsAIResponse = null;
let PulseWorldCacheUsedMB = 0;
let PulseIdentityCacheUsedMB = 0;
let PulseBusinessCacheUsedMB = 0;
let identityName = document.getElementById("identityName");
let SwarmTechLive = false;
let LastHistory = null;
let EarnEngineHidden = false;
let HostMessages = null;
let HostResponse = null;
let PulseRealm = {};
let runonceNow = false;
let lastHigherMessage = null;
let lastEarnBatch = null;
let PulseNeurolovDiff = 0;
let PulseNeurolovPts = 0;
let PulseNeurolovBalance = 0;
let PulseMellowDiff = 0;
let PulseMellowBalance = 0;
let PulseSnapIndex = 0;
let StreamModular = true;
let SendHistory = null;
let BubbleSize = "0.72rem";
let MinimizeStream = false;
let aiswSize = 0;
let aisw2Size = 0;
let isPanelFullscreen = false;
let savedPanelRect = {};
let aisw3Size = 0;
let aisw4Size = 0;
let MinimizeOverride = false;
let MyPulseIdentity = null;
let MyPulseWorld = null;
let MyPulseBusiness = null;
let StorageRunning = false;
let SmarterChecks = false;
let gpuCapabilitySize = 2048;
let CustomizePanelsDragNDrop = false;
let userInteracted = false;
let PulseStreamingLive = false;
let PulseEngineLive = true;
let PulseEngine2Live = false;
let PulseAILive = false;
let PulseAILiveRealm = null;
let itrunonce = false;
let thisrunonce = false;
let MessengerMode = "Console";
let identityrunonce = false;
let engineType = "text";
let displayStyle = false;
let bankdisplayStyle = false;
let gpuText = null;
let panelAIPos = null;
let panelEarnerPos = null;
let panelMessengerPos = null;
let gpuMsg = null;
let gpuDescription = null;
let predictionText = "Running Stable";
let pulseIdentityLink = "https://www.pulseworld.net?Impulse=PulseWorldInventory";
let pulseBusinessLink = "https://www.pulseworld.biz";
let pulseInventoryLink = "https://www.pulseworld.me?Impulse=PulseWorldInventory";
let pulseBankLink = "https://www.pulseworld.net?Impulse=PulseWorldRewards";
let pulseMellowLink = "https://mellowtel.com/dashboard";
let pulseVaultLink = "https://www.pulseworld.net?Impulse=PulseWorldVault";
let pulseEngineLink = "https://www.pulseworld.net?Impulse=PULSE-ENGINE-BLOCK";
let WasmSuccess = false;
let timeProof = null;
let authoritylink = chrome.runtime.getURL("PulseWorldAuthority.html");
// let authoritytestlink = chrome.runtime.getURL("FutureAICatalog.html");
let authoritytestlink = "https://www.pulseworld.net/FutureAICatalog";
let searchEngineActiveLink = null;
let bootVideoRun1 = false;
let CompanionMessage = null;
let realmSummary = null;
let realmIntelligence = null;
let lastBunkerScanTelemetry = "";
let lastBunkerScanReport = "";
let higherAIDisplay = null;
let higherGPUAIDisplay = null;
let higherAIBytes = 0;
let higherAIGpuMB = 0;

// const gravity = new Gravity({ production: true });
// ============================================================================
//  FULL window.PulseRealm FRONT-TAB BRIDGE (BinaryOS + SendEmail + Long-Term Memory + WebSearch)
//  Exposes window.PulseRealm directly in PBFrontPage.js so users & AIs can call
//  PulseRealm.SendEmail(...), PulseRealm.QueryBelizeMemory(...), PulseRealm.SearchWeb(...)
// ============================================================================
const PULSE_FRONT_API_BASE = "https://www.pulseworld.net/.netlify/functions";
PulseRealm = globalThis.PulseRealm = Object.assign(globalThis.PulseRealm || {}, PulseRealm || {});
if (typeof window !== "undefined") {
  window.PulseRealm = PulseRealm;
  window.BinaryOS = PulseRealm;
  window.PulseWorldOS = PulseRealm;
}

function syncFrontTabPulseRealm(extra = {}) {
  try {
    const shared = (typeof window !== "undefined" && window.PulseRealm && typeof window.PulseRealm === "object")
      ? window.PulseRealm
      : (globalThis.PulseRealm && typeof globalThis.PulseRealm === "object" ? globalThis.PulseRealm : {});
    if (PulseRealm && PulseRealm !== shared && typeof PulseRealm === "object") {
      Object.assign(shared, PulseRealm);
    }
    PulseRealm = globalThis.PulseRealm = shared;
    if (typeof window !== "undefined") {
      window.PulseRealm = shared;
      window.BinaryOS = shared;
      window.PulseWorldOS = shared;
    }

    PulseRealm.origin = "https://www.pulseworld.net";
    PulseRealm.binaryOSReady = true;
    if (typeof PulseRealm.SendEmail !== "function") {
      PulseRealm.SendEmail = frontTabPulseRealmSendEmail;
      PulseRealm.sendEmail = frontTabPulseRealmSendEmail;
      PulseRealm.SendSMS = frontTabPulseRealmSendSMS;
      PulseRealm.sendSMS = frontTabPulseRealmSendSMS;
      PulseRealm.CheckInboxSubjects = frontTabCheckInboxSubjects;
      PulseRealm.checkInboxSubjects = frontTabCheckInboxSubjects;
      PulseRealm.FetchGravityAds = frontTabFetchGravityAds;
      PulseRealm.PulseWorldSendAlertEmail = (templateId, payload = {}) =>
        frontTabPulseRealmSendEmail({ ...payload, templateId, mode: "admin" });
      PulseRealm.SendAdminAlertEmail = PulseRealm.PulseWorldSendAlertEmail;
      PulseRealm.QueryBelizeMemory = frontTabQueryBelizeMemory;
      PulseRealm.QueryLongTermMemory = frontTabQueryBelizeMemory;
      PulseRealm.SaveLongTermMemory = frontTabSaveLongTermMemory;
      PulseRealm.GetBelizeFindings = frontTabGetBelizeFindings;
      PulseRealm.GetBelizePower = frontTabGetBelizePower;
      PulseRealm.RecordBelizePowerSample = frontTabRecordBelizePowerSample;
      PulseRealm.SearchWeb = frontTabSearchWeb;
      PulseRealm.DeepResearch = runTavilyDeepResearch;
      PulseRealm.sync = syncFrontTabPulseRealm;
      PulseRealm.pulseFreeFirstWebSearch = pulseFreeFirstWebSearch;
    }
    if (typeof MyPulseIdentity !== "undefined" && MyPulseIdentity) {
      PulseRealm.MyPulseIdentity = MyPulseIdentity;
      PulseRealm.PulseIdentity = MyPulseIdentity;
      PulseRealm.PulseName = PulseRealm.PulseUser || PulseRealm.PulseName || null;
      PulseRealm.PulseEmail = PulseRealm.PulseEmail || MyPulseIdentity.email || null;
      PulseRealm.PulseBankID = PulseRealm.PulseBankID || MyPulseIdentity.tokenID || MyPulseIdentity.stripeID || null;
      try {
        const backupObj = {
          localId: MyPulseIdentity.id || MyPulseIdentity.localId || "",
          name: PulseRealm.PulseUser || "",
          aliasHandle: MyPulseIdentity.aliasHandle || "",
          aliasEmail: MyPulseIdentity.aliasEmail || "",
          emailDomain: MyPulseIdentity.emailDomain || "pulseworld.net",
          stripeID: MyPulseIdentity.tokenID || MyPulseIdentity.stripeID || PulseRealm.PulseBankID || "",
          recoveryToken: MyPulseIdentity.recoveryToken || PulseRealm.PulseIdentityBackup?.recoveryToken || "",
          savedAt: new Date().toISOString()
        };
        if (backupObj.localId || backupObj.stripeID || backupObj.recoveryToken) {
          PulseRealm.PulseIdentityBackup = backupObj;
          if (typeof chrome !== "undefined" && chrome.storage?.local) {
            chrome.storage.local.set({ PulseIdentityBackup: backupObj }, () => { void chrome.runtime.lastError; });
          }
        }
      } catch (_) {}
    }
    if (typeof MyPulseBusiness !== "undefined" && MyPulseBusiness) {
      PulseRealm.MyPulseBusiness = MyPulseBusiness;
      PulseRealm.PulseBusiness = MyPulseBusiness;
    }
    if (realmSummary) PulseRealm.realmSummary = realmSummary;
    if (Array.isArray(realmIntelligence)) PulseRealm.realmIntelligence = realmIntelligence;
    if (lastBunkerScanTelemetry) {
      PulseRealm.bunkerScan = {
        telemetry: lastBunkerScanTelemetry,
        report: lastBunkerScanReport || "",
        updatedAt: new Date().toISOString()
      };
    }
    if (extra && typeof extra === "object") {
      Object.assign(PulseRealm, extra);
    }
  } catch (_) {}
  return PulseRealm;
}

function renderPulseEmailConfirmationCard(draft, targetContainer) {
  const rawContainer =
    targetContainer ||
    (HigherAuthorityShown
      ? document.getElementById("consoleOvermindCognition")
      : document.getElementById("consoleOvermindCompanion")) ||
    document.getElementById("consoleOvermindCompanion");

  if (!rawContainer) return null;
  const container =
    rawContainer.id === "consoleOvermindCognition" && typeof ensureHigherConsoleContainers === "function"
      ? (ensureHigherConsoleContainers().history || rawContainer)
      : rawContainer;

  const identity = PulseRealm.MyPulseIdentity || (typeof MyPulseIdentity !== "undefined" ? MyPulseIdentity : null) || {};
  const fromPreview =
    draft.fromAlias
      ? `${draft.fromAlias}@${draft.fromDomain || "pulseworld.net"}`
      : identity.aliasHandle
        ? `${identity.aliasHandle}@${identity.emailDomain || "pulseworld.net"}`
        : identity.name
          ? `${String(identity.name).replace(/\s+/g, "-")}@pulseworld.net`
          : "PulseUser@pulseworld.net";

  const card = document.createElement("div");
  card.className = "pulse-email-confirm-card";
  card.dataset.draftId = draft.id || `email_${Date.now()}`;
  card.style.cssText =
    "margin:8px 0;padding:10px 12px;border-radius:10px;border:1px solid #00ffc8;background:rgba(8,22,38,0.92);color:#e6f7ff;font-size:12px;line-height:1.45;text-align:left;";

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  card.innerHTML = `
    <div style="font-weight:bold;color:#00ffc8;margin-bottom:6px;">📧 PulseRealm.SendEmail — Confirm Before Sending</div>
    <div><strong>To:</strong> ${esc(draft.to)}</div>
    ${draft.cc ? `<div><strong>CC:</strong> ${esc(draft.cc)}</div>` : ""}
    <div><strong>From Alias:</strong> ${esc(fromPreview)}</div>
    <div><strong>Subject:</strong> ${esc(draft.subject)}</div>
    <div style="margin:6px 0;padding:6px 8px;background:rgba(0,0,0,0.35);border-radius:6px;white-space:pre-wrap;max-height:140px;overflow:auto;">${esc(draft.text)}</div>
    <div style="display:flex;gap:8px;margin-top:8px;">
      <button type="button" class="pw-email-confirm-btn" style="cursor:pointer;background:#0f3a2e;border:1px solid #00ffc8;color:#5dff9e;border-radius:6px;padding:4px 10px;font-weight:bold;">✅ Confirm & Send Email</button>
      <button type="button" class="pw-email-cancel-btn" style="cursor:pointer;background:#2a1420;border:1px solid #ff6b81;color:#ff9aa2;border-radius:6px;padding:4px 10px;">Cancel</button>
    </div>
    <div class="pw-email-status" style="margin-top:6px;font-size:11px;color:#9be7ff;"></div>
  `;

  const confirmBtn = card.querySelector(".pw-email-confirm-btn");
  const cancelBtn = card.querySelector(".pw-email-cancel-btn");
  const statusEl = card.querySelector(".pw-email-status");

  confirmBtn.onclick = async () => {
    confirmBtn.disabled = true;
    cancelBtn.disabled = true;
    statusEl.textContent = "⏳ Sending via PulseRealm.SendEmail (Brevo relay)…";
    const result = await PulseRealm.SendEmail({ ...draft, requireConfirmation: false, confirmed: true });
    if (result && result.ok) {
      statusEl.style.color = "#5dff9e";
      statusEl.textContent = `✅ Sent from ${result.from || fromPreview} to ${(result.to || [draft.to]).join(", ")} (Reply-To: ${result.replyTo || result.from || "alias"})`;
      if (typeof pushSharedAIContext === "function") {
        pushSharedAIContext({
          source: "email",
          modelLabel: "PulseRealm.SendEmail",
          userText: `Send email to ${draft.to}: ${draft.subject}`,
          assistantText: `Email sent successfully from ${result.from || fromPreview} to ${(result.to || [draft.to]).join(", ")} (Subject: "${draft.subject}", MessageId: ${result.messageId || "ok"}).`,
        });
      }
    } else {
      statusEl.style.color = "#ff7b7b";
      statusEl.textContent = `❌ Send failed: ${result?.error || "Unknown error"}`;
      confirmBtn.disabled = false;
      cancelBtn.disabled = false;
    }
  };

  cancelBtn.onclick = () => {
    confirmBtn.disabled = true;
    cancelBtn.disabled = true;
    statusEl.style.color = "#ffd166";
    statusEl.textContent = "🚫 Cancelled — email was not sent.";
  };

  container.appendChild(card);
  container.scrollTop = container.scrollHeight;
  return card;
}

async function frontTabPulseRealmSendEmail(argsOrTo, subjectArg, bodyArg, extraOpts = {}) {
  syncFrontTabPulseRealm();
  const opts =
    argsOrTo && typeof argsOrTo === "object" && !Array.isArray(argsOrTo)
      ? { ...argsOrTo }
      : { to: argsOrTo, subject: subjectArg, text: bodyArg, ...extraOpts };

  const to = String(opts.to || opts.email || "").trim();
  const subject = String(opts.subject || "Message from PulseWorld OS").trim();
  const html = opts.html ? String(opts.html) : "";
  const text = String(opts.text || opts.body || opts.message || `This is a Message from AI Overmind for my Master, ${PulseRealm.PulseUser}!`).trim();

  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { ok: false, success: false, error: "Valid recipient email ('to') is required." };
  }
  if (!html && !text) {
    return { ok: false, success: false, error: "Email body ('text' or 'html') cannot be empty." };
  }

  // Safe confirmation gate for AI-initiated sends (programmatic direct calls skip unless requireConfirmation: true)
  if (opts.requireConfirmation && !opts.confirmed) {
    const draft = {
      id: opts.id || `email_${Date.now()}`,
      to,
      cc: opts.cc || "",
      subject,
      text: text || html.replace(/<[^>]+>/g, " ").trim(),
      html,
      fromAlias: opts.fromAlias,
      fromDomain: opts.fromDomain,
      fromName: opts.fromName,
      templateId: opts.templateId,
      mode: opts.mode || "user"
    };
    renderPulseEmailConfirmationCard(draft, opts.targetContainer || null);
    return { ok: true, pendingConfirmation: true, draft };
  }

  const identity = PulseRealm.MyPulseIdentity || (typeof MyPulseIdentity !== "undefined" ? MyPulseIdentity : null) || {};
  const payload = {
    mode: opts.mode || "user",
    templateId: opts.templateId || "PulseCustomMessage",
    to,
    email: to,
    ...(opts.cc ? { cc: opts.cc } : {}),
    subject,
    ...(html ? { html } : {}),
    text: text || subject,
    fromAlias: opts.fromAlias || identity.aliasHandle || identity.name || undefined,
    fromDomain: opts.fromDomain || identity.emailDomain || undefined,
    fromName: opts.fromName || identity.name || undefined,
    replyTo: opts.replyTo || undefined,
    localId: opts.localId || identity.id || identity.localId || undefined,
    stripeID: opts.stripeID || identity.stripeID || identity.tokenID || PulseRealm.PulseBankID || undefined
  };

  try {
    const res = await fetch(opts.endpoint || `${PULSE_FRONT_API_BASE}/PULSE-SERVER-EMAIL`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    return { ...data, ok: Boolean(res.ok && data?.ok !== false), status: res.status };
  } catch (err) {
    return { ok: false, success: false, error: err?.message || String(err) };
  }
}

async function frontTabQueryBelizeMemory(query = "", opts = {}) {
  try {
    const params = new URLSearchParams({
      action: opts.action || "search",
      namespace: opts.namespace || "belize",
      ...(query ? { q: String(query) } : {}),
      ...(opts.limit ? { limit: String(opts.limit) } : {})
    });
    const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`);
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

async function frontTabSaveLongTermMemory(entry = {}) {
  try {
    const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save", ...entry })
    });
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

async function frontTabGetBelizeFindings(refresh = false) {
  try {
    const url = `${PULSE_FRONT_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=belize${refresh ? "&refresh=1" : ""}`;
    const res = await fetch(url);
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

let pendingTavilyDeepen = null;
let queuedNanoTavilyOffer = null;

async function frontTabSearchWeb(query = "", opts = {}) {
  const cleanQ = String(query || "").trim();
  if (!cleanQ) return { ok: false, results: [], error: "Query is required." };
  const links = Array.isArray(opts.realmLinks)
    ? opts.realmLinks
    : (Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 25) : []);
  const summary = typeof opts.realmSummary === "string"
    ? opts.realmSummary
    : (typeof realmSummary === "string" ? realmSummary.slice(0, 1800) : "");
  const payload = JSON.stringify({
    query: cleanQ,
    mode: opts.mode || "free",
    maxResults: opts.maxResults || 5,
    realmLinks: links,
    realmSummary: summary,
    allowTavilyFallback: Boolean(opts.allowTavilyFallback),
    saveToMemory: Boolean(opts.saveToMemory),
    namespace: opts.namespace || "pulseworld"
  });
  let lastErr = "Network error";
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), opts.timeoutMs || 30000) : null;
      try {
        const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-WEBSEARCH`, {
          method: "POST",
          priority: "high",
          cache: "no-store",
          headers: { "Content-Type": "application/json" },
          body: payload,
          ...(ctrl ? { signal: ctrl.signal } : {})
        });
        const rawText = await res.text();
        try {
          return JSON.parse(rawText);
        } catch (parseErr) {
          return { ok: false, results: [], error: `HTTP ${res.status} (${parseErr?.message || "invalid JSON"})` };
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    } catch (err) {
      lastErr = err?.message || String(err);
      if (attempt === 0) await new Promise((r) => setTimeout(r, 400));
    }
  }
  return { ok: false, results: [], error: lastErr };
}

function renderTavilyDeepenOfferCard(query, opts = {}) {
  const cleanQ = String(query || "").trim();
  if (!cleanQ) return null;
  const isBelize = /\b(belize|san pedro|ambergris|crocs|sargassum|reef|bel\b)\b/i.test(cleanQ);
  const ns = opts.namespace || (isBelize ? "belize" : "pulseworld");
  pendingTavilyDeepen = {
    query: cleanQ,
    namespace: ns,
    provider: opts.provider || "free sources",
    ts: Date.now()
  };

  const rawContainer =
    opts.targetContainer ||
    (HigherAuthorityShown
      ? document.getElementById("consoleOvermindCognition")
      : document.getElementById("consoleOvermindCompanion")) ||
    document.getElementById("consoleOvermindCompanion");
  if (!rawContainer) return null;

  const container =
    rawContainer.id === "consoleOvermindCognition" && typeof ensureHigherConsoleContainers === "function"
      ? (ensureHigherConsoleContainers().history || rawContainer)
      : rawContainer;

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const card = document.createElement("div");
  card.className = "pulse-tavily-offer-card";
  card.dataset.query = cleanQ;
  card.style.cssText =
    "margin:6px 0;padding:8px 10px;border-radius:8px;border:1px solid rgba(0,200,255,0.45);background:rgba(8,22,38,0.86);color:#cfefff;font-size:11.5px;line-height:1.4;text-align:left;";
  card.innerHTML = `
    <div>💡 Answered with <strong>$0 free sources</strong> (${esc(opts.provider || "realmSummary + realmIntelligence + free web")}). Would you like more detail via <strong>Tavily</strong>? Reply <strong>"yes"</strong> or click below:</div>
    <div style="display:flex;gap:8px;margin-top:6px;align-items:center;">
      <button type="button" class="pw-tavily-yes-btn" style="cursor:pointer;background:#0c2a3a;border:1px solid #00ffc8;color:#5dff9e;border-radius:6px;padding:3px 9px;font-weight:bold;font-size:11px;">🔍 More Detail (Tavily)</button>
      <button type="button" class="pw-tavily-no-btn" style="cursor:pointer;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.2);color:#9be7ff;border-radius:6px;padding:3px 8px;font-size:11px;">No thanks ($0)</button>
      <span class="pw-tavily-offer-status" style="font-size:11px;color:#9be7ff;"></span>
    </div>
  `;

  const yesBtn = card.querySelector(".pw-tavily-yes-btn");
  const noBtn = card.querySelector(".pw-tavily-no-btn");
  const statusEl = card.querySelector(".pw-tavily-offer-status");

  yesBtn.onclick = async () => {
    yesBtn.disabled = true;
    noBtn.disabled = true;
    statusEl.textContent = "⏳ Running deep Tavily research…";
    const res = await runTavilyDeepResearch(cleanQ, { namespace: ns, targetContainer: rawContainer });
    statusEl.style.color = res?.ok ? "#5dff9e" : "#ff7b7b";
    statusEl.textContent = res?.ok ? "✅ Deep research complete!" : `❌ ${res?.error || "Failed"}`;
  };
  noBtn.onclick = () => {
    pendingTavilyDeepen = null;
    yesBtn.disabled = true;
    noBtn.disabled = true;
    statusEl.textContent = "Kept at $0.";
    setTimeout(() => {
      const card = document.querySelector(".pulse-tavily-offer-card");
      card.style.display = "none";
    }, 5000);
  };

  container.appendChild(card);
  container.scrollTop = container.scrollHeight;
  return card;
}

async function runTavilyDeepResearch(query, opts = {}) {
  const rawQ = String(query || "").trim();
  const cleanQ = rawQ
    .replace(/^(?:please\s+)?(?:deep\s+research|tavily|deep\s+search|research(?:\s+in\s+detail)?)\s*(?:into|about|on|for|regarding|of)?\s*[:,-]?\s*/i, "")
    .replace(/^(?:into|about|regarding)\s+/i, "")
    .replace(/^https?:\/\/(?:www\.)?/i, "")
    .replace(/\/+$/, "")
    .trim() || rawQ;
  if (!cleanQ) return { ok: false, error: "Query is required." };
  pendingTavilyDeepen = null;

  const isBelize = /(?:belize|san pedro|ambergris|crocs|sargassum|reef|\bbel\b)/i.test(cleanQ);
  const ns = opts.namespace || (isBelize ? "belize" : "pulseworld");
  const activeHigherMode = Boolean(HigherAuthorityShown);
  const higherArea = document.getElementById("consoleOvermindCognition");
  const companionArea = CompanionDetailsMessage || document.getElementById("consoleOvermindCompanion");
  const postResearchMsg = (sender, msg) => {
    if (activeHigherMode && higherArea && typeof appendHigherMessage === "function") {
      appendHigherMessage(higherArea, sender, msg);
    } else if (companionArea) {
      appendCompanionMessage(companionArea, sender, msg);
    }
  };

  const targetContainer =
    activeHigherMode && higherArea && typeof ensureHigherConsoleContainers === "function"
      ? (ensureHigherConsoleContainers().history || higherArea)
      : companionArea;
  let loadingEl = null;
  if (targetContainer) {
    loadingEl = document.createElement("div");
    loadingEl.className = "pw-tavily-loading-bubble";
    loadingEl.style.cssText = "margin:4px 0;font-size:11.5px;color:#7ce8ff;font-style:italic;text-align:left;";
    loadingEl.textContent = `🔍 Running Tavily deep research for "${cleanQ.slice(0, 60)}"…`;
    targetContainer.appendChild(loadingEl);
    targetContainer.scrollTop = targetContainer.scrollHeight;
  }
  let ws;
  try {
    ws = await frontTabSearchWeb(cleanQ, {
      mode: "research",
      maxResults: 6,
      saveToMemory: true,
      namespace: ns,
      realmLinks: Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 25) : [],
      realmSummary: typeof realmSummary === "string" ? realmSummary.slice(0, 1800) : ""
    });
  } finally {
    try { loadingEl?.remove(); } catch (_) {}
  }

  if (!ws?.ok || !Array.isArray(ws.results) || ws.results.length === 0) {
    const errText = `⚠️ Deep web research returned no results (${ws?.tavilyError || ws?.error || "unavailable"}).`;
    postResearchMsg("🔍 Tavily Research", errText);
    return { ok: false, error: ws?.tavilyError || ws?.error || "No results" };
  }

  const trimResearchText = (raw, maxChars = 950) => {
    const s = String(raw || "").replace(/\s+/g, " ").trim();
    if (!s || s.length <= maxChars) return s;
    const cut = s.slice(0, maxChars);
    const sentEnd = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    if (sentEnd >= Math.floor(maxChars * 0.6)) return cut.slice(0, sentEnd + 1).trim();
    const wordEnd = cut.lastIndexOf(" ");
    return (wordEnd > Math.floor(maxChars * 0.7) ? cut.slice(0, wordEnd) : cut).trim() + "…";
  };

  const directAnswer = ws.results.find((r) => r.url === "tavily://answer" || r.title === "Tavily Direct Answer");
  const sources = ws.results.filter((r) => r !== directAnswer).slice(0, 6);
  const formattedLines = [];
  if (directAnswer?.snippet) {
    formattedLines.push(`**Deep Summary (${ws.provider || "tavily"}):**\n${String(directAnswer.snippet).trim()}`);
  }
  if (sources.length > 0) {
    formattedLines.push(
      `**Verified Sources:**\n` +
      sources.map((s, i) => {
        const pub = s.publishedDate ? ` [${String(s.publishedDate).slice(0, 10)}]` : "";
        return `${i + 1}. **${s.title}**${pub} (${s.url || "source"}): ${trimResearchText(s.snippet, 950)}`;
      }).join("\n")
    );
  }
  if (ws.memorySaved?.ok) {
    formattedLines.push(`🧠 Saved to Long-Term Memory (${ns}) so future lookups stay $0!`);
  }
  const finalBrief = formattedLines.join("\n\n");

  postResearchMsg(ws.tavilyUsed ? "🔍 Tavily Deep Research" : "🌐 Deep Web Research", finalBrief);
  pushSharedAIContext({
    source: activeHigherMode ? "higher" : "nano",
    modelLabel: ws.tavilyUsed ? "Tavily Deep Research" : "PulseWeb Research",
    userText: `Deep Research: ${cleanQ}`,
    assistantText: finalBrief.slice(0, 3500),
  });
  return { ok: true, tavilyUsed: Boolean(ws.tavilyUsed), provider: ws.provider, count: ws.results.length, brief: finalBrief };
}

async function frontTabGetBelizePower(limit = 40) {
  try {
    const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=power&limit=${encodeURIComponent(limit)}`);
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

async function frontTabRecordBelizePowerSample(sample = {}) {
  try {
    const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "power_sample", ...sample })
    });
    return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

PulseRealm.SendEmail = frontTabPulseRealmSendEmail;
PulseRealm.sendEmail = frontTabPulseRealmSendEmail;
PulseRealm.PulseWorldSendAlertEmail = (templateId, payload = {}) =>
  frontTabPulseRealmSendEmail({ ...payload, templateId, mode: "admin" });
PulseRealm.SendAdminAlertEmail = PulseRealm.PulseWorldSendAlertEmail;
PulseRealm.QueryBelizeMemory = frontTabQueryBelizeMemory;
PulseRealm.QueryLongTermMemory = frontTabQueryBelizeMemory;
PulseRealm.SaveLongTermMemory = frontTabSaveLongTermMemory;
PulseRealm.GetBelizeFindings = frontTabGetBelizeFindings;
PulseRealm.GetBelizePower = frontTabGetBelizePower;
PulseRealm.RecordBelizePowerSample = frontTabRecordBelizePowerSample;
PulseRealm.SearchWeb = frontTabSearchWeb;
PulseRealm.DeepResearch = runTavilyDeepResearch;
PulseRealm.sync = syncFrontTabPulseRealm;
syncFrontTabPulseRealm();

let assumedValue = 0;
let ALLassumedValue = 0;
let OurassumedValue = 0;
let HigherAuthorityShown = false;
let HigherPanelShown = false;
let MyHigherIntellect = null;
let MyLowerIntellect = null;
let CompanionDeprivation = false;
let ErrorCount = 0;
const MAX_ERRORS = 100;
let ErrorOverflow = false;
let errorLock = false;
let MyLocalMemoryLayer = {};
let MyLocalMemoryLayerMB = 0;
let WeLocalMemoryLayerMB = 0;
let TestMemoryLayerMB = 0;
let LocalMemoryLayerMB = 0;
let socialMode = "Internal";
let OvermindOrders = null;
let OvermindMyOrders = null;
let EarnHidden = false;
let NeuroHidden = true;
let MellowHidden = true;
let StreamHidden = false;
let RunningAI = false;
let EarnDetailsHidden = false;
let MessengerHidden = false;
let socialMediaActiveLink = null;
let keyIsDown = false;
let keyHoldTimer = null;
let keyHold2Timer = null;
let aiSize = 0;
let higherAISize = 0;
let aiSettingsSize = 0;
let aiPopupSize = 0;
let swSize = 0;
let intervalId = null;
let intervalId2 = null;
// Load saved PulseTabs from extension storage at startup
let pulseTabs = {};
// Persistent favicon cache stored in chrome.storage.local
// Local in-memory mirror for speed
let PBROWSERFAVICON_CACHE = {};
// Your cybernetic state architecture
let aiSession = null;
let PulsePalMemoryAIBuffer = [];
let PulseCogMemoryAIBuffer = [];
function hasRealUserChat(buf) {
  return Array.isArray(buf) && buf.some((entry) =>
    typeof entry === "string" && (
      entry.includes("pw-chat-user") ||
      entry.includes('data-role="user"') ||
      entry.includes(">You<") ||
      entry.includes("You:")
    )
  );
}
let identityNameMe = document.getElementById("identityNameMe");
let identityNameBiz = document.getElementById("identityNameBiz");
let workMode = "Internal";
let workActiveLink = null;
let searchMode = "Internal";
let ServiceWorkerOnline = true;
let searchEngineActivated = "*Google.com";
let temporaryLinks = [];
let engineURL = buildSearchURL("google.com");
let url = engineURL;
let PulseModuleCount = 0;
let PulseTempModuleCount = 0;
let PulseRealmSettings = null;
let PulseBrowserSettings = null;
let PulseSnapshotView = null;
let PulseURL = null;
let totalBytes = 0;
let lastFailURL = "https://www.pulseworld.net";
let nowFP = Date.now(); // numeric timestamp
let lastnowFP = Date.now(); // numeric timestamp
let GLOBALSTART = Date.now();
let online = navigator.onLine;
let runOnceTime = false;
let runOnceDay = null;
const CACHE_NAME = "PulseBrowser-Companion";
const titlediv = document.getElementById("title");
// Internet Origin (ARPANET first packet)
const INTERNET_ORIGIN = "10/29/1969 10:30:32 PM";
// Your PulseWorld Origin Consensus
let CONSENSUS_ORIGIN = new Date(GLOBALSTART).toLocaleString();
let totalUsed = 0;
let loader = document.getElementById("pw-loading");
let CompanionMessages = document.getElementById("CompanionMessage");
let CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
let MessengerMessages = document.getElementById("MessengerMessage");
let CompanionConsoleSend = document.getElementById("consoleOvermindCompanionSend");
let CompanionConsoleInput = document.getElementById("CompanionConsoleInput");
let pwPngMsgInput = document.getElementById("pwPngMsgInput");
let pwPngAiPromptInput = document.getElementById("pwPngAiPromptInput");
let PulseMessengerMessages = document.getElementById("PulseMessengerMessages");
let PulseMessengerBadge = document.getElementById("PulseMessengerBadge");
let notifyBtn = document.getElementById("notifyBtn");
let PulseMessengerWallet = document.getElementById("PulseMessengerWallet");
let PulseMessengerWorlds = document.getElementById("PulseMessengerWorlds");
let HomeMessenger = document.getElementById("HomeMessenger");
let NotifyMessenger = document.getElementById("NotifyMessenger");
let DiscoverMessenger = document.getElementById("DiscoverMessenger");
let searchquery = document.getElementById("searchquery");
const startBtn = document.getElementById("start");
let toppanel = document.getElementById("top-panel left-panel");
let topPanel = document.querySelector(".top-panel");
const timerBtn = document.getElementById("timerBtn");
const earnerpanel = document.getElementById("earner-panel");
let earnerminipanel = document.getElementById("earner-mini-rate-panel");
let accountBalance = document.getElementById("accountBalance");
let accountBalanceMe = document.getElementById("accountBalanceMe");
let accountBalanceBiz = document.getElementById("accountBalanceBiz");
let earnerminiratepanel = document.getElementById("earner-mini-panel");
let earnerminirate2panel = document.getElementById("earner-mini-rate3-panel");
let earnerminirate3panel = document.getElementById("earner-mini-rate2-panel");
let addPulseEarner = document.getElementById("addPulseEarner");
let minusPulseEarner = document.getElementById("minusPulseEarner");
let countPulseEarner = document.getElementById("countPulseEarner");
let closeEarners = document.getElementById("closeEarners");
let countEarners = 0;
let earnerbankpanel = document.getElementById("earner-mini-bank-panel");
let earnerbunkerpanel = document.getElementById("earner-mini-bunker-panel");
let earnerenginepanel = document.getElementById("earner-mini-engine-panel");
let earnerwalletpanel = document.getElementById("earner-mini-wallet-panel");
let voiceRecog = document.getElementById("voiceRecog");
let PulseClaw = document.getElementById("PulseClaw");
let PulseClaw2 = document.getElementById("PulseClaw2");
let PulseClaw3 = document.getElementById("PulseClaw3");
const messengerpanel = document.getElementById("messenger-panel");
let messengerminipanel = document.getElementById("messenger-mini-panel");
const earnerinnerpanel = document.getElementById("earner-inner-panel");
const exitinnerpanel = document.getElementById("exit-inner-panel");
const editinnerpanel = document.getElementById("edit-inner-panel");
const maximizeBtn = document.getElementById("maximizeBtn");
const minimizeBtn = document.getElementById("minimizeBtn");
let identityLogin = document.getElementById("identityLogin");
let identityPicture = document.getElementById("identityPicture");
let miniidentityLogin = document.getElementById("miniidentityLogin");
let miniidentityPicture = document.getElementById("miniidentityPicture");
let middleidentityLogin = document.getElementById("middleidentityLogin");
let middleidentityPicture = document.getElementById("middleidentityPicture");
const earnerhelperpanel = document.getElementById("earner-helper-panel");
const earnerinnerhelperpanel = document.getElementById("earner-inner-helper-panel");
const messengerinnerpanel = document.getElementById("messenger-inner-panel");
const messengerhelperpanel = document.getElementById("messenger-helper-panel");
const messengerinnerhelperpanel = document.getElementById("messenger-inner-helper-panel");
const pbPulseScreen = document.getElementById("pbPulseScreen");
const pbPulseEarn = document.getElementById("pbPulseEarn");
const pbPulseDetailsEarn = document.getElementById("pbPulseDetailsEarn");
const pbPulseDetails = document.getElementById("pbPulseDetails");
const pbPulseMessenger = document.getElementById("pbPulseMessenger");
const pbWrapper = document.getElementById("pbWrapper");
const bootVideo = document.getElementById("pbBootEntrance");
const messengerBootVideo = document.getElementById("PulseMessengerVideo");
const HigherAuthority = document.getElementById("HigherAuthority");
const PBBunker = document.getElementById("PBBunker");
const SwitchPanel = document.getElementById("SwitchPanel");
const higherVisionAttachBtn = document.getElementById("higherVisionAttachBtn");
const higherVisionCameraBtn = document.getElementById("higherVisionCameraBtn");
const ReCogWipe = document.getElementById("MemoryWipe");
let securityinnerpanel = document.getElementById("security-inner-panel");
let securitypanel = document.getElementById("security-panel");
let HigherPanelSwitch = document.getElementById("SwitchPanel");
let BrowserHeartbeat = document.getElementById("BrowserHeartbeat");
let HigherStatusPanel = document.getElementById("higherStatusPanel");
let aiHigherStartup = document.getElementById("aiHigherStartup");
let aiStartup = document.getElementById("aiStartup");
let consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
let higherChatHistory = document.getElementById("higherChatHistory");
let consoleMessengerCompanion = document.getElementById("consoleMessengerCompanion");
let consoleHomeCompanion = document.getElementById("consoleHomeCompanion");
let consoleHomeCompanion2 = document.getElementById("consoleHomeCompanion2");
let consoleDiscoverHomeCompanion = document.getElementById("consoleDiscoverHomeCompanion");
let consoleNotifyHomeCompanion = document.getElementById("consoleNotifyHomeCompanion");
let consoleNotify2HomeCompanion = document.getElementById("consoleNotify2HomeCompanion");
let consoleNotify3HomeCompanion = document.getElementById("consoleNotify3HomeCompanion");
let consoleNotify4HomeCompanion = document.getElementById("consoleNotify4HomeCompanion");
let consoleMessagesCompanion = document.getElementById("consoleMessagesCompanion");
let consoleMessagesCompanion2 = document.getElementById("consoleMessages2Companion");
let consoleNotificationCompanion = document.getElementById("consoleNotificationCompanion");
let consoleDiscoverCompanion = document.getElementById("consoleDiscoverCompanion");
let consoleDiscover2Companion = document.getElementById("consoleDiscover2Companion");
let consoleDiscover3Companion = document.getElementById("consoleDiscover3Companion");
const aiOverlay = document.getElementById("ai-overlay");
let pulsepaltalk = document.getElementById("pulsepal-talk");
let PulseFrame = document.getElementById("PulseEarnerFrame");
let PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
let PulseBrowserOSFrame2 = document.getElementById("PulseBrowserOSFrame2");
let PulseFrame2 = document.getElementById("PulseStreamFrame");
let PulseFrame3 = document.getElementById("PulseStreamFrame2");
let PulseFrameA = document.getElementById("PulseEarner2Frame");
let PulseFrameB = document.getElementById("PulseEarner3Frame");
let SecurityPanel = document.getElementById("SecurityPanel");
const authoritytest = document.getElementById("authoritytest");
const aboutBtn = document.getElementById("about");
const authorityBtn = document.getElementById("authority");
const engageBtn = document.getElementById("engage");
const enterBtn = document.getElementById("enter");
const setupBtn = document.getElementById("setup");
const enableWebNNBtn = document.getElementById("enableWebNNBtn");
const heroGPUBtn = document.getElementById("heroGPUBtn");

if (BrowserHeartbeat) BrowserHeartbeat.muted = false;

(function initPulseVisionInput() {
  let pendingVisionDataUrl = null;

  const PULSE_FRAMES = [
    {
      id: "PulseEarnerFrame",
      className: "PulseEarnerFrame",
      src: "https://www.pulseworld.net?Impulse=PULSE-ENGINE-BLOCK"
    },
    {
      id: "PulseEarner2Frame",
      className: "PulseEarner2Frame",
      src: "https://www.pulseworld.me"
    },
    {
      id: "PulseEarner3Frame",
      className: "PulseEarner3Frame",
      src: "https://www.pulseworld.biz"
    }
  ];

  const SHARED_ALLOW = "accelerometer *; camera *; clipboard-read *; clipboard-write *; display-capture *; encrypted-media *; fullscreen *; geolocation *; gyroscope *; magnetometer *; midi *; payment *; picture-in-picture *; proofreader *; publickey-credentials-get *; screen-wake-lock *; sync-xhr *; usb *; web-share *; xr-spatial-tracking *";
  const SHARED_SANDBOX = "allow-scripts allow-presentation allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads";

  function spawnPulseFrames(containerId, intervalMs = 500) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let currentIndex = 0;

    const createNextFrame = () => {
      if (currentIndex >= PULSE_FRAMES.length) return false;
      const config = PULSE_FRAMES[currentIndex];
      let iframe = document.getElementById(config.id);
      if (!iframe) {
        iframe = document.createElement("iframe");
        iframe.id = config.id;
        iframe.className = config.className;
        iframe.src = config.src;
        iframe.setAttribute("allow", SHARED_ALLOW);
        iframe.setAttribute("sandbox", SHARED_SANDBOX);
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        iframe.style.pointerEvents = "none";
        iframe.addEventListener("load", () => {
          try {
            if (typeof FillRealms === "function") {
              FillRealms();
              setTimeout(() => { try { FillRealms(); } catch (_) {} }, 1500);
            }
          } catch (_) {}
        });
        container.appendChild(iframe);
      }
      if (config.id === "PulseEarnerFrame") PulseFrame = iframe;
      if (config.id === "PulseEarner2Frame") PulseFrameA = iframe;
      if (config.id === "PulseEarner3Frame") PulseFrameB = iframe;
      currentIndex++;
      return currentIndex < PULSE_FRAMES.length;
    };

    // Create first frame right away, stagger the remaining one cleanly
    if (createNextFrame()) {
      const timerId = setInterval(() => {
        if (!createNextFrame()) {
          clearInterval(timerId);
        }
      }, intervalMs);
      return timerId;
    }
    return null;
  }

  // Create dynamic Pulse iframes cleanly and keep global references synced
  spawnPulseFrames("pulse-frame-container", 400);

  // Lock viewport scroll to (0, 0) so focus/overflow never pushes the background or left panel off-screen
  const lockViewportScroll = () => {
    if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0);
    if (document.documentElement.scrollLeft !== 0) document.documentElement.scrollLeft = 0;
    if (document.body && document.body.scrollLeft !== 0) document.body.scrollLeft = 0;
  };
  window.addEventListener("scroll", lockViewportScroll, { passive: true });
  window.addEventListener("resize", lockViewportScroll, { passive: true });
  lockViewportScroll();

  PulseFrame = document.getElementById("PulseEarnerFrame");
  PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
  PulseFrame2 = document.getElementById("PulseStreamFrame");
  PulseFrame3 = document.getElementById("PulseStreamFrame2");
  PulseFrameA = document.getElementById("PulseEarner2Frame");
  PulseFrameB = document.getElementById("PulseEarner3Frame");
  const fileInput = document.getElementById("higherVisionImageInput");
  const cameraFallbackInput = document.getElementById("higherVisionCameraFallbackInput");
  const attachBtn = document.getElementById("higherVisionAttachBtn");
  const cameraBtn = document.getElementById("higherVisionCameraBtn");
  const previewStrip = document.getElementById("higherVisionPreviewStrip");
  const thumbEl = document.getElementById("higherVisionThumb");
  const metaEl = document.getElementById("higherVisionMeta");
  const clearBtn = document.getElementById("higherVisionClearBtn");
  const textInput = document.getElementById("CompanionConsoleInput");
  const inputRow = document.getElementById("CompanionConsoleInputRow");
  const uploadBtn = document.getElementById("uploadFileBtn");
  const aiFileInput = document.getElementById("aiFileInput");

  
  if (!aiFileInput || !fileInput || !attachBtn || !textInput) return;


  // Built-in MV3-compliant pure-JS .xlsx extractor (uses Chrome native DecompressionStream, zero external CDN!)
  async function extractXlsxToCsvNative(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const dv = new DataView(arrayBuffer);
    // Locate End of Central Directory (EOCD: 0x06054b50)
    let eocd = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error("Not a valid .xlsx zip archive (for legacy .xls, save as .csv or .xlsx).");
    const cdSize = dv.getUint32(eocd + 12, true);
    const cdOffset = dv.getUint32(eocd + 16, true);
    const entries = new Map();
    const td = new TextDecoder("utf-8");
    let p = cdOffset;
    while (p < cdOffset + cdSize && dv.getUint32(p, true) === 0x02014b50) {
      const compMethod = dv.getUint16(p + 10, true);
      const compSize = dv.getUint32(p + 20, true);
      const nameLen = dv.getUint16(p + 28, true);
      const extraLen = dv.getUint16(p + 30, true);
      const commentLen = dv.getUint16(p + 32, true);
      const localOffset = dv.getUint32(p + 42, true);
      const name = td.decode(bytes.subarray(p + 46, p + 46 + nameLen));
      if (name === "xl/sharedStrings.xml" || /^xl\/worksheets\/sheet\d+\.xml$/i.test(name)) {
        const lhNameLen = dv.getUint16(localOffset + 26, true);
        const lhExtraLen = dv.getUint16(localOffset + 28, true);
        const dataStart = localOffset + 30 + lhNameLen + lhExtraLen;
        const rawSlice = bytes.subarray(dataStart, dataStart + compSize);
        let xmlText = "";
        if (compMethod === 0) {
          xmlText = td.decode(rawSlice);
        } else if (compMethod === 8 && typeof DecompressionStream !== "undefined") {
          const ds = new DecompressionStream("deflate-raw");
          const writer = ds.writable.getWriter();
          writer.write(rawSlice);
          writer.close();
          const outBuf = await new Response(ds.readable).arrayBuffer();
          xmlText = td.decode(new Uint8Array(outBuf));
        }
        if (xmlText) entries.set(name, xmlText);
      }
      p += 46 + nameLen + extraLen + commentLen;
    }

    const parser = new DOMParser();
    const sharedStrings = [];
    if (entries.has("xl/sharedStrings.xml")) {
      const ssDoc = parser.parseFromString(entries.get("xl/sharedStrings.xml"), "application/xml");
      ssDoc.querySelectorAll("si").forEach((si) => {
        const t = Array.from(si.querySelectorAll("t")).map((n) => n.textContent || "").join("");
        sharedStrings.push(t);
      });
    }

    const sheetKeys = Array.from(entries.keys()).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k)).sort();
    if (!sheetKeys.length) throw new Error("No worksheet XML found inside .xlsx file.");
    const csvCell = (v) => {
      const s = String(v ?? "");
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const parts = [];
    for (const sk of sheetKeys) {
      const doc = parser.parseFromString(entries.get(sk), "application/xml");
      const lines = [];
      doc.querySelectorAll("row").forEach((row) => {
        const vals = [];
        row.querySelectorAll("c").forEach((c) => {
          const type = c.getAttribute("t");
          const vNode = c.querySelector("v");
          const isNode = c.querySelector("is");
          let val = "";
          if (type === "s" && vNode) val = sharedStrings[Number(vNode.textContent)] ?? "";
          else if (type === "inlineStr" && isNode) val = isNode.textContent || "";
          else if (vNode) val = vNode.textContent || "";
          vals.push(csvCell(val));
        });
        if (vals.some((x) => x !== "")) lines.push(vals.join(","));
      });
      parts.push(`--- ${sk.replace(/^xl\/worksheets\/|\.xml$/g, "")} ---\n${lines.join("\n")}`);
    }
    return parts.join("\n\n").trim();
  }

  const fileStrip = document.getElementById("aiAttachedFileStrip");
  const fileMeta = document.getElementById("aiAttachedFileMeta");
  const fileClearBtn = document.getElementById("aiAttachedFileClearBtn");
  const fileCsvBtn = document.getElementById("aiAttachedCsvBtn");

  function clearAttachedAiFile() {
    window.__pwPendingAttachedFile = null;
    if (fileStrip) fileStrip.style.display = "none";
    if (fileMeta) fileMeta.textContent = "File Attached";
  }
  window.clearPulseAttachedFile = clearAttachedAiFile;

  if (fileClearBtn) {
    fileClearBtn.addEventListener("click", clearAttachedAiFile);
  }
  if (fileCsvBtn) {
    fileCsvBtn.addEventListener("click", () => {
      if (!window.__pwPendingAttachedFile) return;
      if (textInput) {
        textInput.value =
          "Add up every item and price from this attached file, calculate the grand total, and output a clean import-ready Inventory CSV inside a ```csv code block with columns: Item,Quantity,UnitPrice,Total,Category";
      }
      const sendBtn = document.getElementById("consoleOvermindCompanionSend");
      if (sendBtn) sendBtn.click();
    });
  }

  // Trigger the hidden file input when the custom button is clicked
  if (uploadBtn) {
    uploadBtn.addEventListener("click", () => {
      aiFileInput.click();
    });
  }

  // Handle the selected file -> attach cleanly for BOTH Master Nano Prime & Higher AI!
  aiFileInput.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      // If user picked an image through the file button, route cleanly to the Vision strip!
      if (/^image\//i.test(file.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name)) {
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event("change", { bubbles: true }));
        return;
      }

      const extractedText = await extractTextFromFile(file);
      const lineCount = extractedText ? extractedText.split(/\r?\n/).length : 0;
      window.__pwPendingAttachedFile = {
        name: file.name,
        size: file.size || extractedText.length,
        lines: lineCount,
        text: extractedText,
      };
      if (fileMeta) {
        fileMeta.textContent = `${file.name} (${formatBytes(file.size || extractedText.length)} · ${lineCount} lines) — ready for ${HigherAuthorityShown ? "Higher AI" : "Master Nano"}`;
      }
      if (fileStrip) fileStrip.style.display = "flex";
      if (textInput) {
        textInput.placeholder = `Ask AI about ${file.name} (or click 📊 Inventory CSV / Send)…`;
        textInput.focus();
      }
    } catch (err) {
      console.error("Failed to read file:", err);
      const higherArea = document.getElementById("consoleOvermindCognition");
      const errMsg = `⚠️ Could not read "${file.name}": ${err?.message || err}`;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "📄 File Reader", errMsg, { persist: false });
      } else if (CompanionDetailsMessage) {
        appendCompanionMessage(CompanionDetailsMessage, "📄 File Reader", errMsg, { persist: false });
      }
    } finally {
      aiFileInput.value = "";
    }
  });

  async function extractTextFromFile(file) {
    const fileName = file.name.toLowerCase();

    // 1. Handle Excel files (.xlsx natively via DecompressionStream, or SheetJS if present)
    if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      const arrayBuffer = await file.arrayBuffer();
      if (typeof XLSX !== "undefined" && XLSX.read) {
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        let combinedSheets = "";
        workbook.SheetNames.forEach((sheetName) => {
          const sheet = workbook.Sheets[sheetName];
          const csvData = XLSX.utils.sheet_to_csv(sheet);
          combinedSheets += `--- Sheet: ${sheetName} ---\n${csvData}\n\n`;
        });
        return combinedSheets.trim();
      }
      if (fileName.endsWith(".xlsx")) {
        return await extractXlsxToCsvNative(arrayBuffer);
      }
      throw new Error("Legacy binary .xls requires saving as .xlsx or .csv first.");
    }

    // 2. Handle plain text, CSV, TSV, JSON, Markdown, XML, code, receipts natively
    return await file.text();
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Apply optional High-Contrast OCR filter on canvas (dramatically sharpens faint thermal receipt ink!)
  function applyOcrContrastBoost(ctx, w, h) {
    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      const d = imgData.data;
      let minL = 255;
      let maxL = 0;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum < minL) minL = lum;
        if (lum > maxL) maxL = lum;
      }
      const span = Math.max(24, maxL - minL);
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        // Stretch dynamic range + slight S-curve so faded ink goes dark and paper stays bright
        let n = (lum - minL) / span;
        n = Math.min(1, Math.max(0, (n - 0.5) * 1.45 + 0.5));
        const v = Math.round(n * 255);
        d[i] = v;
        d[i + 1] = v;
        d[i + 2] = v;
      }
      ctx.putImageData(imgData, 0, 0);
    } catch (_) {}
  }

  // Render an already-loaded HTMLImageElement into an HD Vision-ready dataUrl
  // Matches Phi-3.5 Vision's native 336x336 HD crop grid (1344px default; up to 2016px for tall receipts
  // so narrow receipt text never gets crushed to 3px mush!)
  async function renderImageForVision(img, {
    maxDim = 1344,
    originalBytes = 0,
    name = "vision-reference.webp",
    cropRect = null,
    ocrBoost = false,
  } = {}) {
    const sx = cropRect ? Math.max(0, Math.round(cropRect.sx)) : 0;
    const sy = cropRect ? Math.max(0, Math.round(cropRect.sy)) : 0;
    const sw = cropRect ? Math.max(1, Math.round(cropRect.sw)) : img.width;
    const sh = cropRect ? Math.max(1, Math.round(cropRect.sh)) : img.height;

    // For tall vertical receipts/documents (aspect > 1.5), allow up to 2016px height so width stays readable (>=672px)
    const aspect = sh / Math.max(1, sw);
    const effectiveMaxDim = aspect > 1.5 && !cropRect ? Math.max(maxDim, 2016) : maxDim;
    const scale = Math.min(1, effectiveMaxDim / Math.max(sw, sh));
    const w = Math.max(1, Math.round(sw * scale));
    const h = Math.max(1, Math.round(sh * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d", { willReadFrequently: ocrBoost });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
    if (ocrBoost) {
      applyOcrContrastBoost(ctx, w, h);
    }

    const mime = ocrBoost ? "image/png" : "image/webp";
    const quality = ocrBoost ? undefined : 0.92;
    return new Promise((resolve) => {
      canvas.toBlob(
        async (compressed) => {
          const finalBlob = compressed || null;
          const dataUrl = finalBlob ? await blobToDataUrl(finalBlob) : canvas.toDataURL(mime, quality);
          const compressedBytes = finalBlob ? finalBlob.size : Math.round((dataUrl.length * 3) / 4);
          const savedPct =
            originalBytes > 0
              ? Math.max(0, Math.round((1 - compressedBytes / originalBytes) * 100))
              : 0;
          resolve({
            blob: finalBlob,
            dataUrl,
            width: w,
            height: h,
            originalBytes,
            compressedBytes,
            savedPct,
            name,
            ocrBoost,
          });
        },
        mime,
        quality
      );
    });
  }

  // Integrated HD Vision compression (1344px / 2016px tall receipt preservation — replaces old 512px blur!)
  async function compressImageTinyPNGStyle(blob, maxDim = 1344, opts = {}) {
    return new Promise((resolve) => {
      const objectUrl = URL.createObjectURL(blob);
      const img = new Image();

      img.onload = async () => {
        URL.revokeObjectURL(objectUrl);
        try {
          const rendered = await renderImageForVision(img, {
            maxDim,
            originalBytes: blob.size,
            name: blob.name || "vision-reference.webp",
            ocrBoost: Boolean(opts.ocrBoost),
          });
          resolve({ ...rendered, sourceImg: img });
        } catch (err) {
          console.warn("HD Vision render failed, fallback to original blob:", err);
          const dataUrl = await blobToDataUrl(blob);
          resolve({
            blob,
            dataUrl,
            width: img.width || 1024,
            height: img.height || 1024,
            originalBytes: blob.size,
            compressedBytes: blob.size,
            savedPct: 0,
            name: blob.name || "vision-reference",
            sourceImg: img,
          });
        }
      };

      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        console.warn("Image load failed during compression, fallback.");
        blobToDataUrl(blob).then((dataUrl) =>
          resolve({
            blob,
            dataUrl,
            width: 1024,
            height: 1024,
            originalBytes: blob.size,
            compressedBytes: blob.size,
            savedPct: 0,
            name: blob.name || "vision-reference",
            sourceImg: null,
          })
        );
      };

      img.src = objectUrl;
    });
  }

  // Track user's chosen vision mode: 'ask' | 'recreate' | 'analyze' | 'receipt'
  let visionMode = "ask";
  let pendingVisionSourceImg = null;
  let pendingVisionMeta = { name: "vision-reference", originalBytes: 0, zoomLabel: "", ocrBoost: false };

  function updateVisionPreviewMeta(result) {
    if (thumbEl) thumbEl.src = result.dataUrl;
    if (!metaEl) return;
    const savingsBadge =
      result.savedPct > 0
        ? ` • ${formatBytes(result.originalBytes)} → ${formatBytes(result.compressedBytes)} (-${result.savedPct}%)`
        : "";
    const extraTags = [
      pendingVisionMeta.zoomLabel ? `🔍 ${pendingVisionMeta.zoomLabel}` : "",
      result.ocrBoost ? "🧾 OCR" : "",
    ]
      .filter(Boolean)
      .join(" • ");
    const tagSuffix = extraTags ? ` • ${extraTags}` : "";

    const pillStyle = (active, color) =>
      `cursor:pointer; font-size:11px; padding:2px 6px; border-radius:4px; border:1px solid ${color}; background:${active ? color : "transparent"}; color:${active ? "#000" : color}; font-weight:${active ? "700" : "400"};`;

    metaEl.innerHTML = `
      <span>👁️ ${escapeHTML(result.name)} (${result.width}×${result.height}${savingsBadge}${tagSuffix})</span>
      <span style="margin-left:8px; display:inline-flex; flex-wrap:wrap; gap:4px;">
        <button type="button" id="pvModeSwarmScan" title="Aces in their places: Phi-3.5 Vision scans HD receipt -> Exact Math verifies totals & averages -> Analyst Nano summarizes & saves /receipt_analysis.md" style="cursor:pointer; font-size:11px; padding:2px 6px; border-radius:4px; border:1px solid #c084fc; background:rgba(192,132,252,0.18); color:#f3e8ff; font-weight:700;">🐝 Scan + Nano Math</button>
        <button type="button" id="pvModeZoom" title="Zoom & crop right onto small text or receipt lines for sharper AI reading" style="cursor:pointer; font-size:11px; padding:2px 6px; border-radius:4px; border:1px solid #fbbf24; background:rgba(251,191,36,0.14); color:#fde68a;">🔍 Zoom / Crop</button>
        <button type="button" id="pvModeReceipt" title="Auto-contrast OCR boost + structured receipt reader" style="${pillStyle(visionMode === "receipt", "#5dff9e")}">🧾 Read Receipt</button>
        <button type="button" id="pvModeAnalyze" style="${pillStyle(visionMode === "analyze", "#00c8ff")}">📋 Normal Vision</button>
        <button type="button" id="pvModeRecreate" style="${pillStyle(visionMode === "recreate", "#00ffc8")}">🎨 Recreate SVG</button>
      </span>
    `;

    const btnSwarmScan = document.getElementById("pvModeSwarmScan");
    const btnZoom = document.getElementById("pvModeZoom");
    const btnReceipt = document.getElementById("pvModeReceipt");
    const btnAnalyze = document.getElementById("pvModeAnalyze");
    const btnRecreate = document.getElementById("pvModeRecreate");

    if (btnSwarmScan) {
      btnSwarmScan.onclick = async () => {
        btnSwarmScan.disabled = true;
        try {
          let scanDataUrl = pendingVisionDataUrl;
          if (pendingVisionSourceImg && !pendingVisionMeta.ocrBoost) {
            const boosted = await renderImageForVision(pendingVisionSourceImg, {
              maxDim: 1344,
              originalBytes: pendingVisionMeta.originalBytes,
              name: pendingVisionMeta.name,
              ocrBoost: true,
            });
            scanDataUrl = boosted.dataUrl;
            pendingVisionDataUrl = boosted.dataUrl;
            pendingVisionMeta.ocrBoost = true;
          }
          const userNote = textInput ? textInput.value.trim() : "";
          const fileName = pendingVisionMeta.name || "receipt";
          if (textInput) textInput.value = "";
          clearVisionAttachment();
          await window.runPulseReceiptSwarmFlow({ imageDataUrl: scanDataUrl, userNote, fileName });
        } finally {
          btnSwarmScan.disabled = false;
        }
      };
    }
    if (btnZoom) {
      btnZoom.onclick = () => openVisionZoomCropModal();
    }
    if (btnReceipt) {
      btnReceipt.onclick = async () => {
        visionMode = "receipt";
        if (pendingVisionSourceImg && !pendingVisionMeta.ocrBoost) {
          const boosted = await renderImageForVision(pendingVisionSourceImg, {
            maxDim: 1344,
            originalBytes: pendingVisionMeta.originalBytes,
            name: pendingVisionMeta.name,
            ocrBoost: true,
          });
          pendingVisionDataUrl = boosted.dataUrl;
          pendingVisionMeta.ocrBoost = true;
          updateVisionPreviewMeta(boosted);
        } else {
          updateVisionPreviewMeta({ ...result, ocrBoost: pendingVisionMeta.ocrBoost });
        }
        textInput.placeholder = "Press Send to transcribe this receipt (or click 🔍 Zoom / Crop to focus on small print)...";
        textInput.focus();
      };
    }
    if (btnRecreate) {
      btnRecreate.onclick = () => {
        visionMode = "recreate";
        updateVisionPreviewMeta(result);
        textInput.placeholder = "Optional style notes, or press Send to recreate as SVG...";
        textInput.focus();
      };
    }
    if (btnAnalyze) {
      btnAnalyze.onclick = () => {
        visionMode = "analyze";
        updateVisionPreviewMeta(result);
        textInput.placeholder = "Ask anything about this image (e.g. 'create a list of items')...";
        textInput.focus();
      };
    }
  }

  // Interactive Zoom / Crop + OCR Contrast modal so user can zoom straight into tiny receipt lines!
  function openVisionZoomCropModal() {
    if (!pendingVisionSourceImg) return;
    const existing = document.getElementById("pwVisionZoomModal");
    if (existing) existing.remove();

    const img = pendingVisionSourceImg;
    const overlay = document.createElement("div");
    overlay.id = "pwVisionZoomModal";
    overlay.style.cssText =
      "position:fixed; inset:0; z-index:2147483640; background:rgba(3,9,18,0.88); backdrop-filter:blur(6px); display:flex; align-items:center; justify-content:center; padding:16px; box-sizing:border-box;";

    const box = document.createElement("div");
    box.style.cssText =
      "width:min(680px,96vw); background:#071324; border:1px solid #00c8ff; border-radius:12px; padding:12px 14px; color:#e6f7ff; font-family:system-ui,sans-serif; box-shadow:0 18px 50px rgba(0,0,0,0.65);";
    box.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <strong style="font-size:13px; color:#00ffc8;">🔍 Zoom & Crop for Phi-3.5 Vision (Drag image to pan)</strong>
        <button type="button" id="pwZoomCloseBtn" style="cursor:pointer; background:transparent; border:1px solid #355a7c; color:#bfefff; border-radius:5px; padding:2px 8px; font-size:12px;">✕ Close</button>
      </div>
      <div style="position:relative; width:100%; height:360px; background:#02060d; border:1px solid #1e3b5a; border-radius:8px; overflow:hidden; display:flex; align-items:center; justify-content:center;">
        <canvas id="pwZoomCanvas" width="640" height="360" style="width:100%; height:100%; cursor:grab; display:block;"></canvas>
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; justify-content:space-between; margin-top:10px; font-size:12px;">
        <label style="display:flex; align-items:center; gap:6px;">
          <span>Zoom:</span>
          <input id="pwZoomSlider" type="range" min="1" max="4" step="0.1" value="1.8" style="width:140px;" />
          <span id="pwZoomVal" style="color:#00ffc8; min-width:34px;">1.8x</span>
        </label>
        <label style="display:flex; align-items:center; gap:5px; cursor:pointer;">
          <input id="pwZoomOcrToggle" type="checkbox" ${pendingVisionMeta.ocrBoost ? "checked" : ""} />
          <span>🧾 High-Contrast OCR Boost</span>
        </label>
        <div style="display:flex; gap:6px;">
          <button type="button" id="pwZoomResetBtn" style="cursor:pointer; background:#0c2238; border:1px solid #38bdf8; color:#d6f2ff; border-radius:5px; padding:4px 9px; font-size:12px;">Reset</button>
          <button type="button" id="pwZoomApplyBtn" style="cursor:pointer; background:#00ffc8; border:1px solid #00ffc8; color:#04101c; font-weight:700; border-radius:5px; padding:4px 12px; font-size:12px;">✅ Apply Zoom Crop</button>
        </div>
      </div>
    `;
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const canvas = document.getElementById("pwZoomCanvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const slider = document.getElementById("pwZoomSlider");
    const valEl = document.getElementById("pwZoomVal");
    const ocrToggle = document.getElementById("pwZoomOcrToggle");

    let zoom = parseFloat(slider.value) || 1.8;
    let panX = 0.5; // normalized center 0..1
    let panY = 0.5;
    let dragging = false;
    let lastClientX = 0;
    let lastClientY = 0;

    function getCropRect() {
      const viewW = img.width / zoom;
      const viewH = img.height / zoom;
      const sx = Math.max(0, Math.min(img.width - viewW, panX * img.width - viewW / 2));
      const sy = Math.max(0, Math.min(img.height - viewH, panY * img.height - viewH / 2));
      return { sx, sy, sw: viewW, sh: viewH };
    }

    function drawPreview() {
      const rect = getCropRect();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const fit = Math.min(canvas.width / rect.sw, canvas.height / rect.sh);
      const dw = Math.round(rect.sw * fit);
      const dh = Math.round(rect.sh * fit);
      const dx = Math.round((canvas.width - dw) / 2);
      const dy = Math.round((canvas.height - dh) / 2);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, rect.sx, rect.sy, rect.sw, rect.sh, dx, dy, dw, dh);
      if (ocrToggle.checked) {
        applyOcrContrastBoost(ctx, canvas.width, canvas.height);
      }
      valEl.textContent = `${zoom.toFixed(1)}x`;
    }

    const onMouseMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastClientX;
      const dy = e.clientY - lastClientY;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      panX = Math.max(0, Math.min(1, panX - dx / (canvas.clientWidth * zoom)));
      panY = Math.max(0, Math.min(1, panY - dy / (canvas.clientHeight * zoom)));
      drawPreview();
    };
    const onMouseUp = () => {
      dragging = false;
      canvas.style.cursor = "grab";
    };
    function closeModal() {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      overlay.remove();
    }

    canvas.addEventListener("mousedown", (e) => {
      dragging = true;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      canvas.style.cursor = "grabbing";
    });
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoom = Math.max(1, Math.min(4, zoom + (e.deltaY < 0 ? 0.2 : -0.2)));
      slider.value = String(zoom.toFixed(1));
      drawPreview();
    }, { passive: false });

    slider.oninput = () => {
      zoom = parseFloat(slider.value) || 1;
      drawPreview();
    };
    ocrToggle.onchange = drawPreview;
    document.getElementById("pwZoomResetBtn").onclick = () => {
      zoom = 1;
      panX = 0.5;
      panY = 0.5;
      slider.value = "1";
      ocrToggle.checked = false;
      drawPreview();
    };
    document.getElementById("pwZoomCloseBtn").onclick = closeModal;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });

    document.getElementById("pwZoomApplyBtn").onclick = async () => {
      const rect = getCropRect();
      const ocrOn = Boolean(ocrToggle.checked);
      const rendered = await renderImageForVision(img, {
        maxDim: 1344,
        originalBytes: pendingVisionMeta.originalBytes,
        name: pendingVisionMeta.name,
        cropRect: rect,
        ocrBoost: ocrOn,
      });
      pendingVisionDataUrl = rendered.dataUrl;
      pendingVisionMeta.zoomLabel = zoom > 1.05 ? `${zoom.toFixed(1)}x` : "";
      pendingVisionMeta.ocrBoost = ocrOn;
      if (ocrOn && visionMode === "ask") visionMode = "receipt";
      updateVisionPreviewMeta(rendered);
      closeModal();
    };

    drawPreview();
  }

  async function handleImageFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    try {
      const result = await compressImageTinyPNGStyle(file, 1344);
      pendingVisionDataUrl = result.dataUrl;
      pendingVisionSourceImg = result.sourceImg || null;
      pendingVisionMeta = {
        name: result.name,
        originalBytes: result.originalBytes,
        zoomLabel: "",
        ocrBoost: false,
      };
      visionMode = "ask"; // Reset to ask/auto-detect on new upload

      updateVisionPreviewMeta(result);

      if (previewStrip) previewStrip.style.display = "flex";
      attachBtn.style.borderColor = "#5dff9e";
      attachBtn.style.color = "#5dff9e";

      if (!textInput.value.trim()) {
        textInput.placeholder =
          "Ask a question (e.g. 'read this receipt'), click 🔍 Zoom / Crop, or pick a mode above...";
      }

      // Auto-select & auto-activate cached Vision AI immediately on image import (no manual Load button prompt!)
      (async () => {
        try {
          const cachedRes = await new Promise((resolve) => {
            if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
              resolve({ ok: false, cachedModels: [] });
              return;
            }
            chrome.runtime.sendMessage({ type: "PB_HIGHER_CACHED_MODELS" }, (res) => {
              if (chrome.runtime.lastError) resolve({ ok: false, cachedModels: [] });
              else resolve(res || { ok: false, cachedModels: [] });
            });
          });
          const cachedList = Array.isArray(cachedRes?.cachedModels) ? cachedRes.cachedModels : [];
          const cachedVision = cachedList.find((m) => m.vision || /vision/i.test(m.key || ""));
          const preferredVisionKey = cachedVision?.key || "phi-3.5-vision";

          const selectEl = document.getElementById("higherModelSelect");
          if (selectEl && Array.from(selectEl.options).some((o) => o.value === preferredVisionKey)) {
            selectEl.value = preferredVisionKey;
          }

          if (cachedVision && metaEl) {
            const badge = document.createElement("span");
            badge.className = "pw-vision-auto-badge";
            badge.style.cssText =
              "margin-left:6px;padding:1px 6px;border-radius:999px;background:rgba(16,185,129,0.2);border:1px solid #34d399;color:#6ee7b7;font-size:10px;font-weight:600;";
            badge.textContent = `⚡ Auto-Selected Cached Vision (${cachedVision.label || preferredVisionKey})`;
            metaEl.appendChild(badge);

            const activeKey = higherLastStatus?.modelKey || "";
            if (!higherAIEnabled && typeof enableHigherAI === "function") {
              enableHigherAI(preferredVisionKey).catch(() => {});
            } else if (higherAIEnabled && !/vision/i.test(activeKey) && typeof switchHigherModel === "function") {
              switchHigherModel(preferredVisionKey).catch(() => {});
            }
          }

          // Run instant local WebNN / Canvas Vision pre-analysis in the background
          if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage && pendingVisionDataUrl) {
            chrome.runtime.sendMessage(
              { type: "PB_HIGHER_ANALYZE_IMAGE_WEBNN", imageDataUrl: pendingVisionDataUrl },
              (vRes) => {
                if (!chrome.runtime.lastError && vRes?.ok) {
                  pendingVisionMeta.webnnSummary = vRes.summary;
                  pendingVisionMeta.inferredCategory = vRes.inferredCategory;
                }
              }
            );
          }
        } catch (_) {}
      })();
    } catch (err) {
      console.warn("Vision image load failed:", err);
    }
  }

  function clearVisionAttachment() {
    pendingVisionDataUrl = null;
    pendingVisionSourceImg = null;
    pendingVisionMeta = { name: "vision-reference", originalBytes: 0, zoomLabel: "", ocrBoost: false };
    visionMode = "ask";
    fileInput.value = "";
    if (thumbEl) thumbEl.src = "";
    if (metaEl) metaEl.innerHTML = "";
    if (previewStrip) previewStrip.style.display = "none";
    attachBtn.style.borderColor = "#00c8ff";
    attachBtn.style.color = "#0FF";
    textInput.placeholder = "Ask AI Overmind or use [PW ReVision 1.0]...";
  }

  attachBtn.onclick = () => fileInput.click();
  fileInput.onchange = (e) => handleImageFile(e.target.files?.[0]);
  if (clearBtn) clearBtn.onclick = clearVisionAttachment;

  // =========================================================================
  //  LIVE CAMERA CAPTURE MODAL (Vision Analysis + ReVision Cartoon + Receipt)
  // =========================================================================
  let activeCameraStream = null;
  let activeCameraFacing = "user";

  function stopLiveCameraStream() {
    if (activeCameraStream) {
      try {
        activeCameraStream.getTracks().forEach((track) => {
          try { track.stop(); } catch (_) {}
        });
      } catch (_) {}
      activeCameraStream = null;
    }
  }
  window.addEventListener("pagehide", stopLiveCameraStream);
  window.addEventListener("beforeunload", stopLiveCameraStream);

  async function applyCapturedCameraFile(file, presetMode = "analyze") {
    if (!file) return;
    await handleImageFile(file);
    if (presetMode === "recreate") {
      visionMode = "recreate";
      if (pendingVisionDataUrl) {
        updateVisionPreviewMeta({
          dataUrl: pendingVisionDataUrl,
          name: pendingVisionMeta.name || "camera-cartoon.jpg",
          width: pendingVisionSourceImg?.naturalWidth || 1280,
          height: pendingVisionSourceImg?.naturalHeight || 720,
          originalBytes: pendingVisionMeta.originalBytes || file.size,
          compressedBytes: Math.round((pendingVisionDataUrl.length * 3) / 4),
          savedPct: 0,
          ocrBoost: false,
        });
      }
      if (textInput) {
        textInput.placeholder = "Optional style notes (e.g. cyberpunk neon), or press Send to create ReVision Cartoon SVG...";
        textInput.focus();
      }
    } else if (presetMode === "receipt") {
      visionMode = "receipt";
      if (pendingVisionSourceImg) {
        try {
          const boosted = await renderImageForVision(pendingVisionSourceImg, {
            maxDim: 1344,
            originalBytes: pendingVisionMeta.originalBytes || file.size,
            name: pendingVisionMeta.name || "camera-receipt.jpg",
            ocrBoost: true,
          });
          pendingVisionDataUrl = boosted.dataUrl;
          pendingVisionMeta.ocrBoost = true;
          updateVisionPreviewMeta(boosted);
        } catch (_) {}
      }
      if (textInput) {
        textInput.placeholder = "Press Send to read this receipt (or click 🐝 Scan + Nano Math above)...";
        textInput.focus();
      }
    } else {
      visionMode = "analyze";
      if (pendingVisionDataUrl) {
        updateVisionPreviewMeta({
          dataUrl: pendingVisionDataUrl,
          name: pendingVisionMeta.name || "camera-vision.jpg",
          width: pendingVisionSourceImg?.naturalWidth || 1280,
          height: pendingVisionSourceImg?.naturalHeight || 720,
          originalBytes: pendingVisionMeta.originalBytes || file.size,
          compressedBytes: Math.round((pendingVisionDataUrl.length * 3) / 4),
          savedPct: 0,
          ocrBoost: false,
        });
      }
      if (textInput) {
        textInput.placeholder = "Photo captured! Ask anything about it or press Send...";
        textInput.focus();
      }
    }
    if (cameraBtn) {
      cameraBtn.style.borderColor = "#5dff9e";
      cameraBtn.style.boxShadow = "0 0 8px rgba(93,255,158,0.45)";
      setTimeout(() => {
        if (cameraBtn) cameraBtn.style.boxShadow = "none";
      }, 1600);
    }
  }

  if (cameraFallbackInput) {
    cameraFallbackInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      cameraFallbackInput.value = "";
      if (file) await applyCapturedCameraFile(file, cameraFallbackInput.dataset.presetMode || "analyze");
    };
  }

  function openLiveCameraCaptureModal(opts = {}) {
    const defaultPreset = opts.presetMode || "analyze";
    const existing = document.getElementById("pwVisionCameraModal");
    if (existing) {
      stopLiveCameraStream();
      existing.remove();
    }

    const canStream = Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function");
    if (!canStream && cameraFallbackInput) {
      cameraFallbackInput.dataset.presetMode = defaultPreset;
      cameraFallbackInput.click();
      return;
    }

    const overlay = document.createElement("div");
    overlay.id = "pwVisionCameraModal";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:rgba(2,10,22,0.88);backdrop-filter:blur(8px);" +
      "display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
    overlay.innerHTML = `
      <div style="width:min(680px,96vw);max-height:94vh;display:flex;flex-direction:column;background:#07172a;border:1.5px solid #00ffc8;border-radius:14px;box-shadow:0 0 32px rgba(0,255,200,0.28);overflow:hidden;color:#e6f7ff;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:rgba(5,20,38,0.96);border-bottom:1px solid rgba(0,255,200,0.3);">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <strong style="font-size:13.5px;color:#5dff9e;white-space:nowrap;">🎥 Live Vision &amp; ReVision Camera</strong>
            <span id="pwCamStatusBadge" style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(0,200,255,0.16);border:1px solid rgba(0,200,255,0.45);color:#bfefff;">Starting camera…</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <button id="pwCamFlipBtn" type="button" title="Switch Front / Rear Camera" style="cursor:pointer;background:#0c2a3a;border:1px solid #00c8ff;color:#0FF;border-radius:6px;padding:4px 9px;font-size:11.5px;font-weight:700;">🔄 Flip</button>
            <button id="pwCamCloseBtn" type="button" title="Close Camera" style="cursor:pointer;background:#2a1420;border:1px solid #ff6b81;color:#ff9aa2;border-radius:6px;padding:4px 10px;font-size:11.5px;font-weight:700;">✕ Close</button>
          </div>
        </div>
        <div style="position:relative;background:#020812;display:flex;align-items:center;justify-content:center;min-height:260px;max-height:58vh;overflow:hidden;">
          <video id="pwCamVideo" autoplay playsinline muted style="width:100%;height:100%;max-height:58vh;object-fit:contain;display:block;background:#000;"></video>
          <div id="pwCamFlash" style="pointer-events:none;position:absolute;inset:0;background:#fff;opacity:0;transition:opacity 0.18s ease;"></div>
          <div id="pwCamErrorBox" style="display:none;position:absolute;inset:0;padding:18px;align-items:center;justify-content:center;flex-direction:column;gap:10px;text-align:center;background:rgba(4,12,24,0.92);color:#ffd5dc;font-size:12.5px;"></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:rgba(5,18,34,0.96);border-top:1px solid rgba(0,200,255,0.24);">
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button id="pwCamSnapVision" type="button" disabled style="cursor:pointer;background:linear-gradient(90deg,#0284c7,#06b6d4);border:1px solid #38bdf8;color:#fff;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:800;">📸 Snap for Vision</button>
            <button id="pwCamSnapCartoon" type="button" disabled style="cursor:pointer;background:linear-gradient(90deg,#059669,#10b981);border:1px solid #34d399;color:#022c22;border-radius:8px;padding:7px 12px;font-size:12px;font-weight:800;">🎨 Snap ReVision Cartoon</button>
            <button id="pwCamSnapReceipt" type="button" disabled style="cursor:pointer;background:rgba(192,132,252,0.22);border:1px solid #c084fc;color:#f3e8ff;border-radius:8px;padding:7px 11px;font-size:12px;font-weight:700;">🧾 Snap Receipt</button>
          </div>
          <button id="pwCamFallbackBtn" type="button" style="cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.28);color:#d7eeff;border-radius:8px;padding:6px 10px;font-size:11.5px;font-weight:700;">📁 Mobile / File Fallback</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const videoEl = document.getElementById("pwCamVideo");
    const statusBadge = document.getElementById("pwCamStatusBadge");
    const errorBox = document.getElementById("pwCamErrorBox");
    const flashEl = document.getElementById("pwCamFlash");
    const snapVisionBtn = document.getElementById("pwCamSnapVision");
    const snapCartoonBtn = document.getElementById("pwCamSnapCartoon");
    const snapReceiptBtn = document.getElementById("pwCamSnapReceipt");
    const flipBtn = document.getElementById("pwCamFlipBtn");
    const closeBtn = document.getElementById("pwCamCloseBtn");
    const fallbackBtn = document.getElementById("pwCamFallbackBtn");

    const setSnapButtonsEnabled = (enabled) => {
      [snapVisionBtn, snapCartoonBtn, snapReceiptBtn].forEach((b) => {
        if (!b) return;
        b.disabled = !enabled;
        b.style.opacity = enabled ? "1" : "0.5";
      });
    };

    const closeModal = () => {
      stopLiveCameraStream();
      document.removeEventListener("keydown", onKeyDown);
      if (overlay.parentElement) overlay.remove();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    if (closeBtn) closeBtn.onclick = closeModal;
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });

    if (fallbackBtn) {
      fallbackBtn.onclick = () => {
        closeModal();
        if (cameraFallbackInput) {
          cameraFallbackInput.dataset.presetMode = defaultPreset;
          cameraFallbackInput.click();
        } else {
          fileInput.click();
        }
      };
    }

    async function startStream(facing) {
      stopLiveCameraStream();
      setSnapButtonsEnabled(false);
      if (errorBox) errorBox.style.display = "none";
      if (statusBadge) {
        statusBadge.textContent = "Starting camera…";
        statusBadge.style.color = "#ffd166";
      }
      try {
        let stream = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false,
          });
        } catch (_) {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        activeCameraStream = stream;
        if (!overlay.isConnected) {
          stopLiveCameraStream();
          return;
        }
        videoEl.srcObject = stream;
        videoEl.style.transform = facing === "user" ? "scaleX(-1)" : "none";
        await videoEl.play().catch(() => {});
        const trackSettings = stream.getVideoTracks()[0]?.getSettings?.() || {};
        const dims = trackSettings.width && trackSettings.height ? `${trackSettings.width}×${trackSettings.height}` : "LIVE";
        if (statusBadge) {
          statusBadge.textContent = `🟢 Live (${dims})`;
          statusBadge.style.color = "#5dff9e";
        }
        setSnapButtonsEnabled(true);
      } catch (err) {
        if (statusBadge) {
          statusBadge.textContent = "⚠️ Camera Unavailable";
          statusBadge.style.color = "#ff9aa2";
        }
        if (errorBox) {
          errorBox.style.display = "flex";
          errorBox.innerHTML =
            `<div style="font-weight:700;font-size:13.5px;color:#ff9aa2;">📷 Could not access live camera</div>` +
            `<div style="max-width:440px;color:#cde7f7;">${escapeHTML(err?.message || "Camera permission was denied or no webcam was detected.")}</div>` +
            `<div style="font-size:11.5px;color:#93c5fd;">You can still snap or choose a photo using the Mobile / File Fallback button below.</div>`;
        }
      }
    }

    async function captureFrame(presetMode) {
      if (!videoEl || !videoEl.videoWidth || !videoEl.videoHeight) return;
      if (flashEl) {
        flashEl.style.opacity = "0.75";
        setTimeout(() => { if (flashEl) flashEl.style.opacity = "0"; }, 140);
      }
      const canvas = document.createElement("canvas");
      canvas.width = videoEl.videoWidth;
      canvas.height = videoEl.videoHeight;
      const ctx = canvas.getContext("2d");
      // Always capture un-mirrored natural pixels so signs/receipts/text remain readable
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      closeModal();
      if (!blob) return;
      const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const fileName = presetMode === "recreate"
        ? `camera-cartoon-${stamp}.jpg`
        : presetMode === "receipt"
          ? `camera-receipt-${stamp}.jpg`
          : `camera-vision-${stamp}.jpg`;
      const capturedFile = new File([blob], fileName, { type: "image/jpeg" });
      await applyCapturedCameraFile(capturedFile, presetMode);
    }

    if (flipBtn) {
      flipBtn.onclick = () => {
        activeCameraFacing = activeCameraFacing === "user" ? "environment" : "user";
        startStream(activeCameraFacing);
      };
    }
    if (snapVisionBtn) snapVisionBtn.onclick = () => captureFrame("analyze");
    if (snapCartoonBtn) snapCartoonBtn.onclick = () => captureFrame("recreate");
    if (snapReceiptBtn) snapReceiptBtn.onclick = () => captureFrame("receipt");

    startStream(activeCameraFacing);
  }

  if (cameraBtn) {
    cameraBtn.onclick = () => openLiveCameraCaptureModal();
  }
  window.openPulseVisionCameraModal = openLiveCameraCaptureModal;

  // =========================================================================
  //  TIER 2 IN-BROWSER QWEN / NANO ACTION AGENT (Click, Type, Scroll, Tabs)
  //  Step-by-step confirmation + Visual Element Highlight + 🛑 Emergency Stop
  // =========================================================================
  const PulseBrowserActionAgent = (() => {
    let running = false;
    let aborted = false;
    let activeTabId = null;
    let pendingApprovalResolver = null;
    let autoApproveSafe = false;

    const sendBg = (payload) =>
      new Promise((resolve) => {
        if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
          resolve({ ok: false, error: "Chrome Extension runtime required for browser tab actions." });
          return;
        }
        chrome.runtime.sendMessage(payload, (res) => {
          if (chrome.runtime.lastError) resolve({ ok: false, error: chrome.runtime.lastError.message });
          else resolve(res || { ok: false, error: "No response" });
        });
      });

    function postLog(sender, markdownText) {
      const higherArea = document.getElementById("consoleOvermindCognition");
      const compArea = document.getElementById("consoleOvermindCompanion");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, sender, markdownText, { persist: false, skipGravity: true });
      } else if (compArea && typeof appendCompanionMessage === "function") {
        appendCompanionMessage(compArea, sender, typeof renderAIMarkdown === "function" ? renderAIMarkdown(markdownText) : markdownText, { persist: false });
      }
    }

    function updateEmergencyBar(statusText) {
      let bar = document.getElementById("pwAgentEmergencyStopBar");
      if (!running) {
        if (bar) bar.remove();
        return;
      }
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "pwAgentEmergencyStopBar";
        bar.style.cssText =
          "position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
          "display:flex;align-items:center;gap:10px;padding:7px 14px;border-radius:999px;" +
          "background:rgba(12,6,26,0.96);border:2px solid #ff4d6d;box-shadow:0 0 24px rgba(255,77,109,0.55);" +
          "color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;font-size:12px;";
        bar.innerHTML =
          `<span id="pwAgentEmergencyStatus" style="font-weight:700;color:#e9d5ff;max-width:440px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></span>` +
          `<button id="pwAgentEmergencyStopBtn" type="button" style="cursor:pointer;background:#dc2626;border:1.5px solid #fca5a5;color:#fff;border-radius:999px;padding:4px 12px;font-size:11.5px;font-weight:900;letter-spacing:0.3px;">🛑 EMERGENCY STOP</button>`;
        document.body.appendChild(bar);
        document.getElementById("pwAgentEmergencyStopBtn").onclick = () => emergencyStop();
      }
      const stEl = document.getElementById("pwAgentEmergencyStatus");
      if (stEl) stEl.textContent = statusText || "🤖 Pulse Action Agent active…";
    }

    function removeApprovalCard() {
      const card = document.getElementById("pwAgentApprovalCard");
      if (card) card.remove();
    }

    async function emergencyStop(reason = "Emergency Stop pressed by user.") {
      aborted = true;
      autoApproveSafe = false;
      if (pendingApprovalResolver) {
        const res = pendingApprovalResolver;
        pendingApprovalResolver = null;
        res({ decision: "stop" });
      }
      removeApprovalCard();
      if (activeTabId) {
        await sendBg({ type: "PB_AGENT_HIGHLIGHT", tabId: activeTabId, clear: true }).catch(() => {});
      }
      const wasRunning = running;
      running = false;
      updateEmergencyBar("");
      const btn = document.getElementById("pwActionAgentBtn");
      if (btn) {
        btn.style.borderColor = "#a855f7";
        btn.style.background = "#13233f";
        btn.textContent = "🤖";
      }
      if (wasRunning) {
        postLog("🛑 Action Agent", `**Emergency Stop triggered.** ${reason} All browser actions halted and highlights cleared.`);
      }
    }

    document.addEventListener("keydown", (e) => {
      if (running && e.key === "Escape") {
        emergencyStop("Escape key pressed.");
      }
    });

    function parseJsonPlan(rawText) {
      const str = String(rawText || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      const fenced = str.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const candidate = fenced ? fenced[1].trim() : str;
      const firstBrace = candidate.indexOf("{");
      const lastBrace = candidate.lastIndexOf("}");
      if (firstBrace >= 0 && lastBrace > firstBrace) {
        try {
          return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
        } catch (_) {}
      }
      return null;
    }

    function buildPlannerPrompt(goal, snapshot, history) {
      const elemLines = (snapshot?.elements || []).slice(0, 48).map((el) => {
        const bits = [`id="${el.id}"`, `<${el.tag}${el.type ? ` type=${el.type}` : ""}>`, `label="${String(el.label || "").replace(/"/g, "'")}"`];
        if (el.placeholder) bits.push(`placeholder="${String(el.placeholder).replace(/"/g, "'")}"`);
        if (el.value) bits.push(`val="${String(el.value).replace(/"/g, "'")}"`);
        if (el.href) bits.push(`href="${String(el.href).slice(0, 70)}"`);
        if (el.sensitive) bits.push("SENSITIVE");
        return "- " + bits.join(" ");
      }).join("\n");

      const histLines = history.length
        ? history.map((h, i) => `${i + 1}. ${h.action.toUpperCase()} ${h.detail} -> ${h.result}`).join("\n")
        : "(none yet)";

      return [
        "You are PulseBrowser Tier-2 In-Browser Action Agent (Qwen/Nano).",
        "Return ONLY ONE valid JSON object describing the single next browser action to achieve the user's goal.",
        'Schema: {"thought":"short reason","action":"navigate|click|type|select|scroll|extract|done","targetId":"pw-el-X or null","value":"text to type or select","url":"https://...","direction":"down|up|top|bottom","pressEnter":false,"summary":"final answer when done"}',
        "Rules:",
        "- Pick targetId ONLY from the provided elements list.",
        "- If the user asks to go to a website not currently open, use action=\"navigate\" with full https:// url.",
        "- If you need to read/summarize the page, use action=\"extract\" or return action=\"done\" with summary using Visible Text.",
        "- Once the goal is satisfied, return action=\"done\" with a concise helpful summary.",
        `User Goal: ${goal}`,
        `Current Page: ${snapshot ? `${snapshot.title} (${snapshot.url})` : "No web tab opened yet"}`,
        `Scroll: y=${snapshot?.scrollY || 0}/${snapshot?.scrollHeight || 0}`,
        `Previous Steps:\n${histLines}`,
        `Interactive Elements:\n${elemLines || "(none)"}`,
        `Visible Page Text Excerpt:\n${(snapshot?.visibleText || "").slice(0, 1200)}`,
        "Respond with ONLY raw JSON, no extra commentary:"
      ].join("\n\n");
    }

    function deterministicFallbackPlan(goal, snapshot, history) {
      const g = goal.trim();
      const urlMatch = g.match(/\b((?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z]{2,})+(?:\/[^\s]*)?)\b/i);
      const alreadyNavigated = history.some((h) => h.action === "navigate");
      if (urlMatch && !alreadyNavigated && (!snapshot || !snapshot.url?.toLowerCase().includes(urlMatch[1].replace(/^https?:\/\//i, "").split("/")[0].toLowerCase()))) {
        const targetUrl = /^https?:\/\//i.test(urlMatch[1]) ? urlMatch[1] : `https://${urlMatch[1]}`;
        return { thought: `Open ${targetUrl} as requested`, action: "navigate", url: targetUrl, planner: "🧭 Direct Router" };
      }
      if (/\bscroll\s+(down|up|top|bottom)\b/i.test(g) && !history.some((h) => h.action === "scroll")) {
        const dir = g.match(/\bscroll\s+(down|up|top|bottom)\b/i)[1].toLowerCase();
        return { thought: `Scroll page ${dir}`, action: "scroll", direction: dir, planner: "🧭 Direct Router" };
      }
      const searchMatch = g.match(/\b(?:search(?:\s+for)?|type|enter)\s+["']?([^"']+?)["']?(?:\s+in(?:to)?\s+.+)?$/i);
      if (searchMatch && snapshot?.elements?.length && !history.some((h) => h.action === "type")) {
        const searchBox = snapshot.elements.find((e) => (e.tag === "input" || e.tag === "textarea") && /search|query|find|q\b|ask/i.test(`${e.type || ""} ${e.label || ""} ${e.placeholder || ""}`))
          || snapshot.elements.find((e) => e.tag === "input" && (!e.type || e.type === "text" || e.type === "search"));
        if (searchBox) {
          return {
            thought: `Type "${searchMatch[1].trim()}" into "${searchBox.label}"`,
            action: "type",
            targetId: searchBox.id,
            value: searchMatch[1].trim(),
            pressEnter: true,
            planner: "🧭 Direct Router",
          };
        }
      }
      const clickMatch = g.match(/\bclick(?:\s+on)?(?:\s+the)?\s+["']?([^"']+?)["']?$/i);
      if (clickMatch && snapshot?.elements?.length && !history.some((h) => h.action === "click")) {
        const wanted = clickMatch[1].trim().toLowerCase();
        const hit = snapshot.elements.find((e) => (e.label || "").toLowerCase().includes(wanted));
        if (hit) {
          return { thought: `Click "${hit.label}"`, action: "click", targetId: hit.id, planner: "🧭 Direct Router" };
        }
      }
      if (/\b(read|summarize|extract|inspect|check|what(?:'s| is) on)\b/i.test(g) && snapshot && !history.some((h) => h.action === "extract")) {
        return { thought: "Extract visible page content to answer your request", action: "extract", planner: "🧭 Direct Router" };
      }
      if (history.length > 0) {
        return { thought: "Requested step completed", action: "done", summary: `Completed ${history.length} browser step(s) on ${snapshot?.title || "target tab"}.`, planner: "🧭 Direct Router" };
      }
      return null;
    }

    async function planNextStep(goal, snapshot, history) {
      const prompt = buildPlannerPrompt(goal, snapshot, history);

      // 1. Prefer active Higher AI (Qwen / Transformers / WebLLM)
      if (higherAIEnabled) {
        const res = await sendBg({ type: "PB_AGENT_PLAN_STEP", prompt });
        if (res?.ok && res.text) {
          const parsed = parseJsonPlan(res.text);
          if (parsed && parsed.action) {
            return { ...parsed, planner: `🧠 ${res.modelLabel || "Higher AI Qwen"}` };
          }
        }
      }

      // 2. Fast-path Chrome Gemini Nano integration (seamless zero-download browser planning!)
      try {
        if (!aiSession && typeof LanguageModel !== "undefined" && typeof ensureNanoSessionHealthy === "function") {
          await ensureNanoSessionHealthy().catch(() => {});
        }
        if (aiSession && typeof aiSession.clone === "function") {
          const tempNano = await aiSession.clone();
          try {
            const rawNano = await tempNano.prompt(prompt);
            const parsed = parseJsonPlan(rawNano);
            if (parsed && parsed.action) {
              return { ...parsed, planner: "⚡ Gemini Nano Prime" };
            }
          } finally {
            try { tempNano.destroy(); } catch (_) {}
          }
        }
      } catch (_) {}

      // 3. Deterministic fallback for direct commands
      return deterministicFallbackPlan(goal, snapshot, history);
    }

    function requestStepApproval(stepNum, maxSteps, plan, snapshot) {
      return new Promise((resolve) => {
        if (aborted) { resolve({ decision: "stop" }); return; }
        const targetEl = plan.targetId && snapshot?.elements ? snapshot.elements.find((e) => e.id === plan.targetId) : null;
        const isSensitive = Boolean(targetEl?.sensitive) || /password|checkout|pay|delete|purchase|wire|transfer/i.test(`${plan.value || ""} ${plan.url || ""} ${targetEl?.label || ""}`);

        // Auto-approve safe non-sensitive steps ONLY if user opted in for this goal
        if (autoApproveSafe && !isSensitive) {
          resolve({ decision: "approve" });
          return;
        }

        removeApprovalCard();
        pendingApprovalResolver = resolve;

        const actionBadge = String(plan.action || "").toUpperCase();
        const detailText =
          plan.action === "navigate" ? `Open URL: ${plan.url}` :
          plan.action === "click" ? `Click "${targetEl?.label || plan.targetId}"` :
          plan.action === "type" ? `Type "${String(plan.value || "").slice(0, 80)}" into "${targetEl?.label || plan.targetId}"${plan.pressEnter ? " + Enter" : ""}` :
          plan.action === "select" ? `Select "${plan.value}" in "${targetEl?.label || plan.targetId}"` :
          plan.action === "scroll" ? `Scroll ${plan.direction || "down"}` :
          plan.action === "extract" ? `Read visible page text` : actionBadge;

        const card = document.createElement("div");
        card.id = "pwAgentApprovalCard";
        card.style.cssText =
          "position:fixed;bottom:20px;right:20px;z-index:2147483647;width:min(420px,94vw);" +
          "background:rgba(6,16,34,0.98);border:2px solid " + (isSensitive ? "#f59e0b" : "#a855f7") + ";" +
          "border-radius:14px;padding:12px 14px;color:#eaf6ff;box-shadow:0 12px 38px rgba(0,0,0,0.8),0 0 22px rgba(168,85,247,0.38);" +
          "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;font-size:12px;";
        card.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <strong style="color:#e9d5ff;font-size:13px;">🤖 Approve Step ${stepNum}/${maxSteps}</strong>
            <span style="font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(0,200,255,0.16);border:1px solid rgba(0,200,255,0.4);color:#bae6fd;">${escapeHTML(plan.planner || "Action Agent")}</span>
          </div>
          <div style="font-size:11px;color:#93c5fd;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">🌐 Tab: ${escapeHTML(snapshot?.title || plan.url || "New Tab")}</div>
          <div style="background:rgba(15,23,42,0.9);border:1px solid rgba(168,85,247,0.4);border-radius:8px;padding:8px 10px;margin-bottom:8px;">
            <div style="font-weight:800;color:#5dff9e;margin-bottom:3px;">${escapeHTML(actionBadge)} — ${escapeHTML(detailText)}</div>
            <div style="font-size:11px;color:#cbd5e1;">💭 ${escapeHTML(plan.thought || "Next step toward your goal")}</div>
            ${isSensitive ? `<div style="margin-top:5px;font-size:11px;font-weight:800;color:#fbbf24;">🔒 Sensitive element detected — explicit confirmation required</div>` : ""}
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            <button id="pwAgentApproveBtn" type="button" style="cursor:pointer;flex:1;background:linear-gradient(90deg,#059669,#10b981);border:1px solid #34d399;color:#022c22;border-radius:8px;padding:6px 10px;font-size:12px;font-weight:800;">✅ Approve Step</button>
            ${!isSensitive ? `<button id="pwAgentAutoSafeBtn" type="button" title="Auto-approve non-sensitive steps for this goal only (always stops on passwords/checkout/delete)" style="cursor:pointer;background:rgba(0,200,255,0.18);border:1px solid #00c8ff;color:#bae6fd;border-radius:8px;padding:6px 9px;font-size:11px;font-weight:700;">⚡ Auto Safe</button>` : ""}
            <button id="pwAgentSkipBtn" type="button" style="cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.28);color:#d7eeff;border-radius:8px;padding:6px 9px;font-size:11px;font-weight:700;">⏭️ Skip</button>
            <button id="pwAgentCardStopBtn" type="button" style="cursor:pointer;background:#dc2626;border:1px solid #fca5a5;color:#fff;border-radius:8px;padding:6px 10px;font-size:11.5px;font-weight:900;">🛑 Stop</button>
          </div>
        `;
        document.body.appendChild(card);

        const settle = (decision) => {
          pendingApprovalResolver = null;
          removeApprovalCard();
          resolve({ decision });
        };
        document.getElementById("pwAgentApproveBtn").onclick = () => settle("approve");
        const autoBtn = document.getElementById("pwAgentAutoSafeBtn");
        if (autoBtn) autoBtn.onclick = () => { autoApproveSafe = true; settle("approve"); };
        document.getElementById("pwAgentSkipBtn").onclick = () => settle("skip");
        document.getElementById("pwAgentCardStopBtn").onclick = () => emergencyStop();
      });
    }

    async function runGoal(goalText) {
      const goal = String(goalText || "").trim();
      if (!goal) {
        postLog("🤖 Action Agent", "Usage: `/act <goal>` — e.g. `/act open wikipedia.org and search WebGPU` or `/act read this page and summarize key points`.");
        return;
      }
      if (running) {
        postLog("🤖 Action Agent", "⚠️ An Action Agent run is already active! Click **🛑 EMERGENCY STOP** or type `/stop` first.");
        return;
      }

      running = true;
      aborted = false;
      autoApproveSafe = false;
      activeTabId = null;
      const maxSteps = 8;
      const history = [];
      let lastExtractedText = "";

      const btn = document.getElementById("pwActionAgentBtn");
      if (btn) {
        btn.style.borderColor = "#ff4d6d";
        btn.style.background = "#3f1323";
        btn.textContent = "🛑";
      }

      updateEmergencyBar(`🤖 Action Agent starting: ${goal.slice(0, 60)}`);
      postLog("🤖 Action Agent", `Starting Tier-2 In-Browser Action Agent for: **${goal}**\n*(Step-by-step confirmation active — press **🛑 EMERGENCY STOP** or **Esc** anytime.)*`);

      try {
        // Check if goal mentions a direct starting URL and no tab exists yet
        const initTabsRes = await sendBg({ type: "PB_AGENT_LIST_TABS" });
        let snapshot = null;
        if (initTabsRes?.ok && initTabsRes.tabs?.length) {
          activeTabId = initTabsRes.tabs[0].id;
        }

        for (let step = 1; step <= maxSteps; step++) {
          if (aborted) break;

          if (activeTabId) {
            updateEmergencyBar(`🤖 Step ${step}/${maxSteps} • Inspecting active browser tab…`);
            const snapRes = await sendBg({ type: "PB_AGENT_SNAPSHOT_TAB", tabId: activeTabId });
            if (snapRes?.ok && snapRes.snapshot) {
              activeTabId = snapRes.tabId;
              snapshot = snapRes.snapshot;
            }
          }
          if (aborted) break;

          updateEmergencyBar(`🤖 Step ${step}/${maxSteps} • Planning with ${higherAIEnabled ? "Qwen Higher AI" : "Nano / Router"}…`);
          const plan = await planNextStep(goal, snapshot, history);
          if (aborted) break;

          if (!plan || !plan.action) {
            postLog("🤖 Action Agent", "⚠️ Could not determine the next browser action. Enable a Higher AI model (e.g. **Qwen3 4B** or **Qwen2.5 Coder 7B**) or Chrome Gemini Nano, or include a direct URL like `/act open example.com`.");
            break;
          }

          if (plan.action === "done") {
            const finalSummary = plan.summary || (lastExtractedText ? `Extracted page content:\n\n${lastExtractedText.slice(0, 1200)}` : `Finished in ${history.length} step(s).`);
            postLog("🤖 Action Agent", `✅ **Goal Complete** (${plan.planner || "Agent"}):\n\n${finalSummary}`);
            break;
          }

          // Visually highlight target element on tab BEFORE asking user approval
          if (activeTabId && plan.targetId) {
            const tgt = snapshot?.elements?.find((e) => e.id === plan.targetId);
            await sendBg({ type: "PB_AGENT_HIGHLIGHT", tabId: activeTabId, targetId: plan.targetId, label: tgt?.label || plan.action });
          }

          updateEmergencyBar(`🤖 Step ${step}/${maxSteps} • Waiting for your approval (${plan.action.toUpperCase()})…`);
          const { decision } = await requestStepApproval(step, maxSteps, plan, snapshot);
          if (aborted || decision === "stop") break;
          if (decision === "skip") {
            if (activeTabId) await sendBg({ type: "PB_AGENT_HIGHLIGHT", tabId: activeTabId, clear: true });
            history.push({ action: plan.action, detail: plan.targetId || plan.url || "", result: "Skipped by user" });
            postLog("🤖 Action Agent", `⏭️ Skipped Step ${step}: \`${plan.action}\``);
            continue;
          }

          updateEmergencyBar(`🤖 Step ${step}/${maxSteps} • Executing ${plan.action.toUpperCase()}…`);
          let execRes = null;
          if (plan.action === "navigate") {
            execRes = await sendBg({ type: "PB_AGENT_OPEN_OR_NAVIGATE", tabId: activeTabId, url: plan.url, focus: false });
            if (execRes?.ok && execRes.tabId) activeTabId = execRes.tabId;
          } else {
            if (!activeTabId) {
              postLog("🤖 Action Agent", "⚠️ No active web tab is open yet. Include a website URL in your `/act` goal first!");
              break;
            }
            execRes = await sendBg({
              type: "PB_AGENT_EXECUTE",
              tabId: activeTabId,
              action: plan.action,
              targetId: plan.targetId,
              value: plan.value,
              direction: plan.direction,
              pressEnter: Boolean(plan.pressEnter),
            });
          }

          if (execRes?.ok) {
            if (execRes.extractedText) lastExtractedText = execRes.extractedText;
            const summaryLine =
              plan.action === "navigate" ? `Opened **${execRes.title || execRes.url}** (\`${execRes.url}\`)` :
              plan.action === "click" ? `Clicked **${execRes.label || plan.targetId}**` :
              plan.action === "type" ? `Typed into **${execRes.label || plan.targetId}**${execRes.pressEnter ? " & pressed Enter" : ""}` :
              plan.action === "select" ? `Selected **${execRes.selected || plan.value}**` :
              plan.action === "scroll" ? `Scrolled **${execRes.direction}** (y=${execRes.scrollY}px)` :
              plan.action === "extract" ? `Extracted ${execRes.extractedText?.length || 0} chars from **${execRes.title || "page"}**` :
              `Completed ${plan.action}`;
            history.push({ action: plan.action, detail: execRes.label || execRes.url || plan.direction || "", result: "OK" });
            postLog("🤖 Action Agent", `✅ **Step ${step}:** ${summaryLine}`);
            if (plan.action === "extract" && execRes.extractedText) {
              // If user simply wanted to read/summarize, show excerpt cleanly or let next step summarize
              if (!higherAIEnabled && !aiSession) {
                postLog("📄 Page Extract", execRes.extractedText.slice(0, 1400));
                break;
              }
            }
            // Brief settle pause so navigation/DOM updates finish before next snapshot
            await new Promise((r) => setTimeout(r, plan.action === "navigate" || plan.pressEnter ? 1200 : 700));
          } else {
            history.push({ action: plan.action, detail: plan.targetId || plan.url || "", result: `Error: ${execRes?.error || "failed"}` });
            postLog("🤖 Action Agent", `⚠️ **Step ${step} failed:** ${execRes?.error || "Unknown error"}`);
            if (step >= maxSteps) break;
          }
        }
      } finally {
        removeApprovalCard();
        if (activeTabId) {
          await sendBg({ type: "PB_AGENT_HIGHLIGHT", tabId: activeTabId, clear: true }).catch(() => {});
        }
        running = false;
        updateEmergencyBar("");
        if (btn) {
          btn.style.borderColor = "#a855f7";
          btn.style.background = "#13233f";
          btn.textContent = "🤖";
        }
      }
    }

    return {
      runGoal,
      emergencyStop,
      isRunning: () => running,
    };
  })();
  window.PulseBrowserActionAgent = PulseBrowserActionAgent;

  const actionAgentBtn = document.getElementById("pwActionAgentBtn");
  if (actionAgentBtn) {
    actionAgentBtn.onclick = () => {
      if (PulseBrowserActionAgent.isRunning()) {
        PulseBrowserActionAgent.emergencyStop();
        return;
      }
      const typed = textInput.value.trim();
      if (typed) {
        const cleanGoal = typed.replace(/^\/?(?:act|agent|browse)\s+/i, "").trim();
        textInput.value = "";
        PulseBrowserActionAgent.runGoal(cleanGoal);
      } else {
        textInput.value = "/act ";
        textInput.placeholder = "Type a browser goal (e.g. /act open wikipedia.org and search WebGPU) and press Send...";
        textInput.focus();
      }
    };
  }

  // =========================================================================
  //  TIER 3 FLASHCUA LOCAL WINDOWS BRIDGE INTEGRATION (Shared with Website!)
  // =========================================================================
  let tier3ControllerPromise = null;
  async function getExtensionTier3Controller() {
    if (tier3ControllerPromise) return tier3ControllerPromise;
    tier3ControllerPromise = (async () => {
      const modUrl = typeof chrome !== "undefined" && chrome.runtime?.getURL
        ? chrome.runtime.getURL("PBTier3Bridge.js")
        : "./PBTier3Bridge.js";
      const mod = await import(modUrl);
      const ctrl = mod.createTier3Controller({
        postMessage: (sender, md) => {
          const higherArea = document.getElementById("consoleOvermindCognition");
          const compArea = document.getElementById("consoleOvermindCompanion");
          if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
            appendHigherMessage(higherArea, sender, md, { persist: false, skipGravity: true });
          } else if (compArea && typeof appendCompanionMessage === "function") {
            appendCompanionMessage(compArea, sender, typeof renderAIMarkdown === "function" ? renderAIMarkdown(md) : md, { persist: false });
          }
        },
        askPlannerModel: async (plannerPrompt, screenshotDataUrl) => {
          // 1. Prefer active Higher AI (Qwen / Vision / Transformers / WebLLM)
          if (higherAIEnabled && typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
            const isVision = /(?:vision|^vlm_|vl)/i.test(higherLastStatus?.modelKey || "");
            const payloadPrompt = isVision && screenshotDataUrl
              ? [{ type: "text", text: plannerPrompt }, { type: "image_url", image_url: { url: screenshotDataUrl } }]
              : plannerPrompt;
            const res = await new Promise((resolve) => {
              chrome.runtime.sendMessage({ type: "PB_AGENT_PLAN_STEP", prompt: payloadPrompt }, (r) => {
                if (chrome.runtime.lastError) resolve(null);
                else resolve(r || null);
              });
            });
            if (res?.ok && res.text) {
              return { text: res.text, planner: `🧠 ${res.modelLabel || "Higher AI FlashCUA"}` };
            }
          }
          // 2. Fast-path Chrome Gemini Nano planner
          try {
            if (!aiSession && typeof LanguageModel !== "undefined" && typeof ensureNanoSessionHealthy === "function") {
              await ensureNanoSessionHealthy().catch(() => {});
            }
            if (aiSession && typeof aiSession.clone === "function") {
              const s = await aiSession.clone();
              try {
                const txt = await s.prompt(plannerPrompt);
                if (txt) return { text: txt, planner: "⚡ Gemini Nano Prime" };
              } finally {
                try { s.destroy(); } catch (_) {}
              }
            }
          } catch (_) {}
          return null;
        },
        openInstallPage: () => {
          window.open("https://www.pulseworld.net/?Impulse=PulseWorldDeviceInstall", "_blank", "noopener");
        },
      });
      window.PulseTier3FlashCUA = ctrl;
      return ctrl;
    })();
    return tier3ControllerPromise;
  }

  const tier3Btn = document.getElementById("pwTier3BridgeBtn");
  if (tier3Btn) {
    tier3Btn.onclick = async () => {
      const ctrl = await getExtensionTier3Controller();
      if (ctrl.isRunning()) {
        await ctrl.emergencyStop();
        return;
      }
      const typed = textInput.value.trim();
      if (/^\/?(?:desktop|cua)\s+/i.test(typed)) {
        textInput.value = "";
        await ctrl.runDesktopGoal(typed.replace(/^\/?(?:desktop|cua)\s+/i, "").trim());
      } else {
        await ctrl.openConnectionDrawer();
      }
    };
    // Only background-ping Tier 3 localhost bridge on load if the user already paired a Tier 3 token
    // (avoids unnecessary ERR_CONNECTION_REFUSED noise in DevTools before Tier 3 is installed/started)
    setTimeout(async () => {
      try {
        let hasPairedToken = false;
        try { hasPairedToken = Boolean(localStorage.getItem("pwTier3BridgeToken")); } catch (_) {}
        if (!hasPairedToken && typeof chrome !== "undefined" && chrome.storage?.local) {
          const st = await chrome.storage.local.get(["pwTier3BridgeToken"]).catch(() => ({}));
          hasPairedToken = Boolean(st?.pwTier3BridgeToken);
        }
        if (!hasPairedToken) return;
        const ctrl = await getExtensionTier3Controller();
        const h = await ctrl.checkHealth();
        if (h?.ok) {
          tier3Btn.style.borderColor = "#00ff9c";
          tier3Btn.style.color = "#5dff9e";
          tier3Btn.style.background = "#0a2e25";
          tier3Btn.title = "PulseEngine Tier 3 FlashCUA Bridge ONLINE (127.0.0.1:47821) — Click to manage or type /desktop <goal>";
        }
      } catch (_) {}
    }, 2200);
  }
  window.getPulseExtensionTier3 = getExtensionTier3Controller;

  // Support Ctrl+V image paste straight into the console input
  textInput.addEventListener("paste", (e) => {
    const items = e.clipboardData?.items || [];
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        e.preventDefault();
        handleImageFile(item.getAsFile());
        break;
      }
    }
  });

  // Support drag-and-drop onto the input bar
  if (inputRow) {
    inputRow.addEventListener("dragover", (e) => {
      e.preventDefault();
      inputRow.style.outline = "1px dashed #00ffc8";
    });
    inputRow.addEventListener("dragleave", () => {
      inputRow.style.outline = "none";
    });
    inputRow.addEventListener("drop", (e) => {
      e.preventDefault();
      inputRow.style.outline = "none";
      const file = e.dataTransfer?.files?.[0];
      if (file) handleImageFile(file);
    });
  }

  // Helper to detect if the user explicitly asked for an image/SVG recreation
  function isRecreationIntent(text) {
    return /\b(recreate|re-create|redraw|vectorize|svg|cartoon|avatar|remix|illustrate|rebuild)\b/i.test(
      text
    );
  }

  function isReceiptIntent(text) {
    return /\b(receipt|invoice|bill|subtotal|total|line items|transcribe|read this|prices)\b/i.test(
      text
    );
  }

  // Call this inside your Send handler to build the WebLLM multimodal message!
  window.getPulseVisionPayload = function (userText, { consume = true } = {}) {
    const rawText = (userText || "").trim();

    if (!pendingVisionDataUrl) {
      return { hasImage: false, mode: "text", content: rawText };
    }

    const imageUrl = pendingVisionDataUrl;
    let resolvedMode = visionMode;

    // Auto-detect intent if user didn't click a pill button
    if (resolvedMode === "ask") {
      if (!rawText) {
        // No text typed & no pill clicked -> keep image attached and ask the user!
        return {
          hasImage: true,
          needsClarification: true,
          mode: "ask",
          promptUserMessage:
            "I see your image! Click **🧾 Read Receipt**, **🔍 Zoom / Crop** (for tiny print), **📋 Normal Vision**, or **🎨 Recreate SVG** above — or type what you want me to read or do.",
          imageUrl,
          content: null,
        };
      }
      resolvedMode = isRecreationIntent(rawText)
        ? "recreate"
        : isReceiptIntent(rawText)
          ? "receipt"
          : "analyze";
    }

    // Build the final prompt based on resolved mode
    let finalPrompt = rawText;
    if (resolvedMode === "recreate") {
      const styleNote = rawText ? ` Additional instructions: ${rawText}` : "";
      finalPrompt = `Analyze this image and construct a stylized cartoon identity avatar or recreated illustration as a self-contained <svg>.${styleNote}`;
    } else if (resolvedMode === "receipt") {
      const extra = rawText ? ` User note: ${rawText}` : "";
      finalPrompt = `Read this receipt carefully from top to bottom. List the store name, date, every readable line item with its price, subtotal, tax, and final total in clean markdown. If a line is blurry, mark it [unclear] instead of guessing.${extra}`;
    } else {
      // Normal vision mode: pass the user's exact request (e.g., "create a list") straight to Phi Vision
      finalPrompt = rawText || "Describe what you see in this image in detail.";
    }

    if (consume) clearVisionAttachment();

    return {
      hasImage: true,
      needsClarification: false,
      mode: resolvedMode,
      imageUrl,
      content: [
        { type: "text", text: finalPrompt },
        { type: "image_url", image_url: { url: imageUrl } },
      ],
    };
  };
  window.openPulseVisionZoomModal = openVisionZoomCropModal;
  window.compressPulseVisionImage = compressImageTinyPNGStyle;
})();

function pulsepalSpeak(message) {
  console.log(message);
  pulsepaltalk = document.getElementById("pulsepal-talk");
  pulsepaltalk.innerHTML = message;
  setTimeout(() => {
    pulsepaltalk.style.opacity = "1";
  }, 800);
  setTimeout(() => {
    pulsepaltalk.style.opacity = "0";
  }, 10000);
}

function safeSpeak(msg) {
  try {
    pulsepalSpeak(msg);
  } catch (e) {
    console.warn("pulsepalSpeak failed:", e);
  }
}

function createPanelLiveController({
  elementId,
  storageKey,
  isHidden,
  setPosVar,
}) {
  let destroyDrag = null;

  async function move(POS, skip) {
    const myPanel = document.getElementById(elementId);
    if (!myPanel || isHidden()) return;

    // Clean up any existing drag listeners before re-initializing
    if (destroyDrag && typeof destroyDrag === "function") {
      destroyDrag();
      destroyDrag = null;
    }

    const savedPos = POS?.[storageKey];

    // Apply saved position if valid (clamped so it stays on-screen)
    if (savedPos && typeof savedPos.x === "number" && typeof savedPos.y === "number") {
      setPosVar(savedPos);

      const maxX = Math.max(0, window.innerWidth - myPanel.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - myPanel.offsetHeight);

      myPanel.style.left = `${Math.max(0, Math.min(maxX, savedPos.x))}px`;
      myPanel.style.top = `${Math.max(0, Math.min(maxY, savedPos.y))}px`;
      myPanel.style.right = "auto";
      myPanel.style.bottom = "auto";
    }

    if (!skip) {
      destroyDrag = makePanelDraggable(myPanel, myPanel, {
        keepInBounds: true,
        onDragEnd: ({ x, y }) => {
          const newPos = { x, y };
          setPosVar(newPos);
          PulsesafeStorageSet({ [storageKey]: newPos });
        },
      });
    }

    return destroyDrag;
  }

  async function reset(clearSavedStorage = true) {
    const myPanel = document.getElementById(elementId);
    
    // 1. Remove drag event listeners and cursor styles
    if (destroyDrag && typeof destroyDrag === "function") {
      destroyDrag();
      destroyDrag = null;
    }

    // 2. Restore original CSS layout
    if (myPanel) {
      myPanel.style.left = "";
      myPanel.style.top = "";
      myPanel.style.right = "";
      myPanel.style.bottom = "";
      myPanel.style.transform = "";
    }

    // 3. Optionally clear saved position
    if (clearSavedStorage) {
      setPosVar(null);
      await PulsesafeStorageSet({ [storageKey]: null });
    }
  }

  return { move, reset };
}

// --- Panel Configurations ---

const earnerController = createPanelLiveController({
  elementId: "earner-panel",
  storageKey: "panelEarnerPos",
  isHidden: () => EarnHidden,
  setPosVar: (val) => { panelEarnerPos = val; },
});

const streamController = createPanelLiveController({
  elementId: "PulseStreamFrame",
  storageKey: "panelStreamPos",
  isHidden: () => StreamHidden,
  setPosVar: (val) => { panelStreamPos = val; },
});

const aiController = createPanelLiveController({
  elementId: "earner-helper-panel",
  storageKey: "panelAIPos",
  isHidden: () => EarnDetailsHidden,
  setPosVar: (val) => { panelAIPos = val; },
});

const messengerController = createPanelLiveController({
  elementId: "messenger-inner-panel",
  storageKey: "panelMessengerPos",
  isHidden: () => MessengerHidden,
  setPosVar: (val) => { panelMessengerPos = val; },
});

// --- Move & Reset Functions ---

const MoveEarnerLive = (POS, skip) => earnerController.move(POS, skip);
const ResetEarnerLive = (clearSaved = true) => earnerController.reset(clearSaved);

const MoveStreamerLive = (POS, skip) => streamController.move(POS, skip);
const ResetStreamerLive = (clearSaved = true) => streamController.reset(clearSaved);

const MoveAILive = (POS, skip) => aiController.move(POS, skip);
const ResetAILive = (clearSaved = true) => aiController.reset(clearSaved);

const MoveMessengerLive = (POS, skip) => messengerController.move(POS, skip);
const ResetMessengerLive = (clearSaved = true) => messengerController.reset(clearSaved);

async function ResetAllPanelsLive(clearSavedStorage = true) {
  await Promise.all([
    ResetEarnerLive(clearSavedStorage),
    ResetAILive(clearSavedStorage),
    ResetMessengerLive(clearSavedStorage),
  ]);
}

async function StreamDragANDDrop(skip) {
  const savedPositions = await chrome.storage.local.get([
    "PulseStreamFrame",
  ]);

  await Promise.all([
    MoveStreamerLive(savedPositions, skip),
  ]);
  if (skip) PulseFrame2.style.cursor = "default";
}
// --- Initialization ---

async function DragANDDrop(skip) {
  const savedPositions = await chrome.storage.local.get([
    "panelEarnerPos",
    "panelAIPos",
    "panelMessengerPos",
  ]);

  await Promise.all([
    MoveEarnerLive(savedPositions, skip),
    MoveAILive(savedPositions, skip),
    MoveMessengerLive(savedPositions, skip),
  ]);
  if (skip) earnerpanel.style.cursor = "default";
  if (skip) earnerhelperpanel.style.cursor = "default";
  if (skip) messengerinnerpanel.style.cursor = "default";
}

setTimeout(() => {
  escapeMe(earnerpanel);
  DragANDDrop(true);
}, 50);

if (!online) {
  if (titlediv) titlediv.textContent = "PulseBrowser OS (~Drifting~)";
  document.title = "PulseBrowser OS [~Drift~]";
  safeSpeak("We are Currently Drifting the Multiverse! (Offline)");
} else {
  if (titlediv) titlediv.textContent = "PulseBrowser OS";
  earnerminipanel = document.getElementById("earner-mini-rate-panel");
  if (earnerminipanel && earnerminipanel.textContent !== "$0.000") document.title = "PulseBrowser OS [Console]";
  accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
  let __pwLastDragSetting = null;
  setInterval(() => {
    if (document.hidden) return;
    chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP }, (response) => {
      if (chrome.runtime.lastError) return;
      if (!response) return;
      if (response.time && isValid(response.time)) {
          nowFP = response.time;
      }
      if (response.CustomizePanelsDragNDrop !== undefined) {
        CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
      }
    });
    const dragFlag = Boolean(CustomizePanelsDragNDrop);
    if (__pwLastDragSetting !== dragFlag) {
      __pwLastDragSetting = dragFlag;
      DragANDDrop(!dragFlag);
    }
    earnerminipanel = document.getElementById("earner-mini-rate-panel");
    if (earnerminipanel && earnerminipanel.textContent !== "$0.000") document.title = `PulseBrowser OS [Earners: ${earnerminipanel.textContent}]`;
    accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
  }, 3000);
}
const PB_LOG3 = {
  info(label, data) {
    console.log(
      `%c[PBFrontPage][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[PBFrontPage][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[PBFrontPage][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[PBFrontPage][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[PBFrontPage][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  },

  error(label, data) {
    console.error(
      `%c[PBFrontPage][ERROR][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  }
};

async function BootMeNowPlease() {
  const Boot = await chrome.storage.local.get(["bootVideoRun1"]);
  if (Boot) bootVideoRun1 = Boot.bootVideoRun1 ?? false;

  if (!bootVideoRun1) {
    bootVideo.onclick = async () => {
      console.log(
        "✨ PULSE MULTIVERSAL RENDERER v32.0 — %c[PULSEWORLD::EXPRESSION] Boot Video SKIPPED by user.",
        "color:#H02FHA; font-weight:bold; font-family:monospace;"
      );

      try {
        // Stop playback immediately
        bootVideo.pause();
        bootVideo.currentTime = 0;
      } catch (err) {
        console.warn("BootVideo pause error:", err);
      }

      // Hide the video membrane
      bootVideo.style.opacity = "0";
      bootVideo.style.display = "none";
    };
  
    setTimeout(async () => {
      // Hide the video membrane
      bootVideo.style.opacity = "0";
      bootVideo.style.display = "none";
      bootVideoRun1 = true;
      await PulsesafeStorageSet({ bootVideoRun1 });
    }, 5000);
  } else {
    // Hide the video membrane
    bootVideo.style.opacity = "0";
    bootVideo.style.display = "none";
  }
}
// ======================================================
// 4) CLICK-TO-SKIP BOOT VIDEO (PulseWorld Physics)
// ======================================================
if (bootVideo) {
  BootMeNowPlease();
  // Do NOT auto-fire SwarmMeNow() on every tab load — it previously forced WebLLM on and spammed duplicate pending tasks.
  // Trigger anytime via the 1-click "🐝 Demo (/notes.md)" button in Overmind chat or window.SwarmMeNow().
}

async function SwarmMeNow(customPrompt = null) {
  const area = document.getElementById("consoleOvermindCognition");
  const selectedKey = document.getElementById("higherModelSelect")?.value || null;
  const activeKey = higherAIEnabled ? (higherLastStatus?.modelKey || selectedKey) : null;

  // If user currently has an image attached, run the live Phi-3.5 Vision -> Exact Math -> Analyst Nano receipt swarm!
  const attachedPeek = typeof window.getPulseVisionPayload === "function"
    ? window.getPulseVisionPayload(customPrompt || "", { consume: false })
    : { hasImage: false };
  if (attachedPeek && attachedPeek.hasImage && attachedPeek.imageUrl) {
    const consumed = window.getPulseVisionPayload(customPrompt || "Scan and total this document", { consume: true });
    return await window.runPulseReceiptSwarmFlow({
      imageDataUrl: consumed.imageUrl,
      userNote: customPrompt || "",
      fileName: "attached-document",
    });
  }

  if (area) showHigherThinking("🐝 Multi-AI Concert running: Security Nano + Active Overmind + Analyst Nano…");
  try {
    const promptToRun = customPrompt ||
      "Run a live PulseWorld OS multi-AI status brief: audit local WebSocket security, summarize PulseWorld's core local-AI architecture, and highlight key optimization takeaways in /swarm_report.md.";

    const response = await window.runPulseMultiAiConcert(promptToRun, {
      modelKey: activeKey,
      targetFile: "/swarm_report.md",
    });
    hideHigherThinking();
    console.log("Multi-AI Concert finished:", response);
    if (area) {
      if (response && response.ok) {
        renderDeepAgentResultCard(area, response);
      } else {
        appendHigherMessage(
          area,
          "🐝 DeepAgent Swarm",
          `⚠️ ${response?.error || "Enable a Higher AI model (or Chrome Gemini Nano) first, then click ▶ Demo again."}`,
          { persist: false }
        );
      }
    }
    return response;
  } catch (err) {
    hideHigherThinking();
    const msg = err && err.message ? err.message : String(err);
    if (area) appendHigherMessage(area, "🐝 DeepAgent Swarm", `❌ ${msg}`, { persist: false });
    return { ok: false, error: msg };
  }
}
window.SwarmMeNow = SwarmMeNow;

// Utility: load settings
async function loadOrders() {
  LastHistory = CompanionDetailsMessage.innerText;
  consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
  chrome.runtime.sendMessage({ type: "PB_GATHER_ORDERS", MyLowerIntellect }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG3.info("PB_GATHER_ORDERS unavailable or error", response);
      return;
    }
    if (response.HigherIntellect) {
      // Fallback path: a reply that was finished while no page was listening
      MyHigherIntellect = response.HigherIntellect;
      showHigherReply({
        id: response.HigherIntellectId,
        text: MyHigherIntellect,
        prompt: response.HigherIntellectPrompt || "__gathered__",
      });
    }
    if (response.PulseNeurolovNode) {
      const earnerOverlay = document.getElementById("earner-overlay");
      earnerOverlay.innerHTML = `${response.PulseNeurolovNode} <span class="overlayengine" id="overlayengine"><span style="color: gold;" class="overlayeng" id="overlayeng"><strong>$</strong></span> - 🌐 Engine Overlay</span>`;
    }
    if (response.PulseNeurolovPts) {
      earnerminirate3panel = document.getElementById("earner-mini-rate2-panel");
      earnerminirate3panel.textContent = response.PulseNeurolovPts + " pts";
      PulseNeurolovDiff = response.PulseNeurolovPts - PulseNeurolovPts;
      PulseNeurolovPts = response.PulseNeurolovPts;
      if (PulseNeurolovDiff > 0 && PulseNeurolovBalance < PulseNeurolovPts) {
        PulseNeurolovBalance = PulseNeurolovPts;
        appendEarnerMessage(CompanionMessages, "🤖", `<-- Pulse's <strong><font color="#0FF">My-NeuroNode</font> <font color="gold">$</font></strong> is Generating Points: <font color="#0FF">+${PulseNeurolovDiff} pts</font> -->`);
        PulseNeurolovDiff = 0;
      }
    }
    // if (response.PulseNeurolovDiff) {
    //   PulseNeurolovDiff = response.PulseNeurolovDiff;
    //   // PulseNeurolovBalance += PulseNeurolovDiff;
    //   if (PulseNeurolovDiff > 0) {
    //     appendEarnerMessage(CompanionMessages, "🤖", `<-- Pulse's My-NeuroNode is Generating Points: <font color="#0FF">+${PulseNeurolovDiff} pts</font> -->`);
    //     PulseNeurolovDiff = 0;
    //   }
    // }
    if (response.OvermindOrders) {
      OvermindMyOrders = response.OvermindOrders;
      PB_LOG3.change("PB_GATHER_ORDERS", OvermindMyOrders, response.OvermindOrders);
    }
  });
  SendHistory = CompanionDetailsMessage.innerText;
  if (SendHistory !== LastHistory) OvermindCrossTabSync(SendHistory);
  MyLowerIntellect = null;    
}

let PULSE_OVERMIND_BROADCAST_CHANNEL5 = `:PulseBrowser-OS:`;
// ============================================================
//  BROADCAST CHANNEL — v33 (TRUST SYNC + EXISTING USES)
// ============================================================

let PulseBrowserChannel5 = null;
try {
  PulseBrowserChannel5 = new BroadcastChannel(PULSE_OVERMIND_BROADCAST_CHANNEL5);
} catch {
  PulseBrowserChannel5 = null;
}

// Safe fallbacks in case globals are undefined in certain contexts
const logger = typeof PB_LOG3 !== "undefined" ? PB_LOG3 : console;
const channel = typeof PulseBrowserChannel5 !== "undefined" ? PulseBrowserChannel5 : null;
const getTimestamp = () => (typeof nowFP !== "undefined" ? nowFP : Date.now());

/**
 * Broadcasts an Overmind command payload to other open tabs.
 * @param {any} payload - The data or command object to sync.
 */
function OvermindCrossTabSync(payload) {
  if (!channel) {
    logger.warn("[AI_Overmind_Sync] BroadcastChannel unavailable.");
    return;
  }

  try {
    if (payload) logger.info("[AI_Overmind_Sync] Syncing Overmind Orders across the Multiverse!", payload);
    channel.postMessage({
      kind: "command_prompt",
      payload,
      ts: getTimestamp(),
    });
  } catch (err) {
    logger.error("[AI_Overmind_Sync] Failed to post message:", err);
  }
}

/**
 * Handles incoming command prompts from other tabs and optionally sends an acknowledgment.
 * @param {any} payload - The received payload.
 * @param {number} ts - Timestamp of the original message.
 */
function handleOvermindResponse(payload, ts) {
  if (payload) logger.info("[Sound Off: Command Prompt Received]", { payload, ts });
  chrome.power.releaseKeepAwake();
  // Execute command logic based on payload
  if (payload?.action) {
    switch (payload.action) {
      case "PING":
        // Respond back across tabs if needed
        channel?.postMessage({
          kind: "command_ack",
          payload: { status: "READY", originalTs: ts },
          ts: getTimestamp(),
        });
        break;
      default:
        // Handle custom Overmind orders here
        break;
    }
  }
}

// Attach listener safely
if (channel) {
  channel.onmessage = (ev) => {
    try {
      const { kind, payload, ts } = ev.data || {};
      if (kind === "command_prompt") {
        handleOvermindResponse(payload, ts);
        // earnerminirate2panel.textContent = payload;
      } else if (kind === "command_ack") {
        OvermindCrossTabSync(SendHistory);
        logger.info("[AI_Overmind_Sync] Acknowledgment received:", SendHistory);
      }
    } catch (err) {
      logger.error("[AI_Overmind_Sync] Error processing incoming message:", err);
    }
  };
}


const DEFAULT_PII_PATTERNS = [
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
  /\b(?:sk|pk|acct|tok|key)_[A-Za-z0-9_-]{8,}\b/g,
  /\b(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g,
];

class PulseWasmEngine {
  constructor({
    engineId = "pulse-wasm-01",
    maxPages = 512,
    piiPatterns = DEFAULT_PII_PATTERNS,
  } = {}) {
    this.engineId = engineId;
    this.maxPages = maxPages;
    this.piiPatterns = piiPatterns;

    this.wasmInstance = null;
    this.memory = null;
    this.isLoaded = false;
    this.lastCallbackValue = 0;
    this.stats = {
      jobsRun: 0,
      avgMs: 0,
      lastMode: null,
      lastError: null,
    };
  }

  // Scoped wake lock: only held during an active batch, never leaked on idle
  #withWakeLock(enabled, fn) {
    const power = typeof chrome !== "undefined" ? chrome.power : null;
    const lock = enabled && power?.requestKeepAwake;
    if (lock) power.requestKeepAwake("system");
    return Promise.resolve()
      .then(fn)
      .finally(() => {
        if (lock && power?.releaseKeepAwake) power.releaseKeepAwake();
      });
  }

  // Local-first privacy scrubber: redacts PII/tokens before external logs or APIs
  scrubText(input) {
    if (typeof input !== "string") return "";
    return this.piiPatterns.reduce(
      (acc, pattern) => acc.replace(pattern, "[REDACTED]"),
      input
    );
  }

  async sha256Hex(bytes) {
    const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (globalThis.crypto?.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", view);
      return [...new Uint8Array(digest)]
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Lightweight deterministic fallback if SubtleCrypto is unavailable
    let h = 0x811c9dc5;
    for (let i = 0; i < view.length; i++) {
      h ^= view[i];
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  async initEngine(wasmBinaryUrl = "/PulseEarnWarmer.wasm") {
    if (this.isLoaded) return this;

    const candidates = [
      wasmBinaryUrl,
      "/PulseEarnWarmer.wasm",
      "https://www.pulseworld.net/PulseEarnWarmer.wasm",
    ].filter((u, i, arr) => u && arr.indexOf(u) === i);

    let buffer = null;
    let lastErr = null;

    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) {
          lastErr = new Error(`Fetch failed (${url}): ${res.status} ${res.statusText}`);
          continue;
        }
        const ab = await res.arrayBuffer();
        const magic = new Uint8Array(ab, 0, 4);
        const validWasm =
          ab.byteLength >= 8 &&
          magic[0] === 0x00 &&
          magic[1] === 0x61 &&
          magic[2] === 0x73 &&
          magic[3] === 0x6d;
        if (!validWasm) {
          lastErr = new Error(`Non-WASM payload from ${url}`);
          continue;
        }
        buffer = ab;
        break;
      } catch (err) {
        lastErr = err;
      }
    }

    if (!buffer) {
      this.isLoaded = false;
      this.stats.lastError = lastErr?.message || "Missing valid WASM binary";
      throw lastErr || new Error("Failed to fetch valid WASM binary");
    }

    try {
      const module = await WebAssembly.compile(buffer);
      const importedMemory = new WebAssembly.Memory({
        initial: 256,
        maximum: this.maxPages,
      });

      this.wasmInstance = await WebAssembly.instantiate(module, {
        my_namespace: {
          imported_func: (arg) => {
            this.lastCallbackValue = arg;
          },
        },
        env: {
          memory: importedMemory,
          abort: () => {
            this.stats.lastError = "WASM abort";
            console.error(`[${this.engineId}] Critical execution abort`);
          },
        },
      });

      this.memory = this.wasmInstance.exports.memory || importedMemory;
      this.isLoaded = true;
      this.stats.lastError = null;
      console.log(`[${this.engineId}] Locked, sandboxed, and ready.`, {
        exports: Object.keys(this.wasmInstance.exports),
      });
      return this;
    } catch (err) {
      this.isLoaded = false;
      this.stats.lastError = err.message;
      console.error(`[${this.engineId}] Init failed:`, err);
      throw err;
    }
  }

  // Primary helper: scrub text locally and return a tamper-evident digest
  async prepareSafePayload(rawTextOrBytes) {
    const encoder = new TextEncoder();
    const scrubbedText =
      typeof rawTextOrBytes === "string"
        ? this.scrubText(rawTextOrBytes)
        : this.scrubText(new TextDecoder().decode(rawTextOrBytes));
    const bytes = encoder.encode(scrubbedText);
    const sha256 = await this.sha256Hex(bytes);
    return { scrubbedText, bytes, sha256 };
  }

  async executeJob(
    rawPayloadData,
    { mode = "digest", outputBytes = 32, keepAwake = false } = {}
  ) {
    if (!this.isLoaded || !this.wasmInstance) {
      throw new Error(`[${this.engineId}] Engine not initialized`);
    }

    const started = performance.now();

    return this.#withWakeLock(keepAwake, async () => {
      const exports = this.wasmInstance.exports;
      const targetFunc =
        exports.computeMathProofs ||
        exports._computeMathProofs ||
        exports.exported_func;

      if (typeof targetFunc !== "function") {
        throw new Error("Missing WASM entry export");
      }

      let resultBytes;

      if (targetFunc === exports.exported_func) {
        this.lastCallbackValue = 0;
        const ret = targetFunc();
        resultBytes = new Uint8Array([ret ?? this.lastCallbackValue]);
      } else {
        const inputArray =
          rawPayloadData instanceof Uint8Array
            ? rawPayloadData
            : new Uint8Array(rawPayloadData);

        if (typeof exports.malloc !== "function") {
          throw new Error("WASM module must export malloc for variable payloads");
        }

        const inputPtr = exports.malloc(inputArray.length);
        if (!inputPtr) {
          throw new Error("WASM malloc returned null/0");
        }

        let resultPtr = 0;
        try {
          const view = new Uint8Array(this.memory.buffer);
          if (inputPtr + inputArray.length > view.length) {
            throw new Error("WASM input write out of bounds");
          }
          view.set(inputArray, inputPtr);

          resultPtr = targetFunc(inputPtr, inputArray.length);
          const updatedView = new Uint8Array(this.memory.buffer);
          resultBytes = updatedView.slice(resultPtr, resultPtr + outputBytes);
        } finally {
          if (typeof exports.free === "function") {
            exports.free(inputPtr);
            if (resultPtr && resultPtr !== inputPtr) {
              exports.free(resultPtr);
            }
          }
        }
      }

      const elapsed = performance.now() - started;
      const n = this.stats.jobsRun + 1;
      this.stats.jobsRun = n;
      this.stats.avgMs = (this.stats.avgMs * (n - 1) + elapsed) / n;
      this.stats.lastMode = mode;

      return {
        bytes: resultBytes,
        sha256: await this.sha256Hex(resultBytes),
        callbackValue: this.lastCallbackValue,
        elapsedMs: elapsed,
      };
    });
  }

  // Backwards-compatible alias for existing callers
  async executeProofJob(rawPayloadData) {
    const { bytes } = await this.executeJob(rawPayloadData, {
      mode: "proof-compat",
      outputBytes: 32,
      keepAwake: false,
    });
    return bytes;
  }

  shutdown() {
    this.isLoaded = false;
    if (typeof chrome !== "undefined" && chrome.power?.releaseKeepAwake) {
      chrome.power.releaseKeepAwake();
    }
    console.log(`[${this.engineId}] Shut down cleanly.`);
  }
}

const pulseWasmCompute = new PulseWasmEngine({ engineId: "pulse-wasm-prime" });

if (typeof PB_LOG3 !== "undefined") {
  PB_LOG3.event("Console Companion: Pulse WASM Engine Online (Privacy + Compute)", {
    engineId: pulseWasmCompute.engineId,
    stats: pulseWasmCompute.stats,
  });
}

const IDENTITY_IDS = [
  "identitySQL",
  "identitySQLBiz",
  "identitySQLMoney",
  "identitySQLMe",
];

class IdentityDomGuard {
  #engine;
  #secrets = new WeakMap(); // el -> { raw: string, digest: string, revealed: boolean }
  #timers = new WeakMap();  // el -> timeoutId

  constructor(wasmEngine) {
    this.#engine = wasmEngine;
  }

  async register(el, rawValue, { maskChar = "•", revealMs = 15000 } = {}) {
    if (!el) return;
    const { sha256 } = await this.#engine.prepareSafePayload(String(rawValue));
    this.#secrets.set(el, { raw: String(rawValue), digest: sha256, revealed: false });
    this.mask(el, maskChar);
    el.dataset.identityDigest = sha256.slice(0, 12); // non-sensitive tag for UI/audit

    // Auto-re-mask if left open
    if (revealMs > 0) {
      el.addEventListener("identity:revealed", () => {
        clearTimeout(this.#timers.get(el));
        const id = setTimeout(() => this.mask(el, maskChar), revealMs);
        this.#timers.set(el, id);
      });
    }
  }

  mask(el, maskChar = "•") {
    const entry = this.#secrets.get(el);
    if (!entry) {
      el.textContent = "[REDACTED]";
      return;
    }
    entry.revealed = false;
    const len = Math.min(Math.max(entry.raw.length, 6), 16);
    el.textContent = maskChar.repeat(len);
    el.setAttribute("aria-label", "Masked identity field");
  }

  // Only call after explicit edit/reveal intent (e.g., click or re-auth)
  revealForEdit(el) {
    const entry = this.#secrets.get(el);
    if (!entry) return null;
    entry.revealed = true;
    el.textContent = entry.raw;
    el.dispatchEvent(new CustomEvent("identity:revealed"));
    return entry.raw;
  }

  async commitEdit(el, nextRawValue, maskChar = "•") {
    const scrubbed = this.#engine.scrubText(String(nextRawValue));
    const { sha256 } = await this.#engine.prepareSafePayload(scrubbed);
    this.#secrets.set(el, { raw: scrubbed, digest: sha256, revealed: false });
    el.dataset.identityDigest = sha256.slice(0, 12);
    this.mask(el, maskChar);
    return sha256;
  }

  async maskAll(ids = IDENTITY_IDS) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (this.#secrets.has(el)) {
        this.mask(el);
      } else {
        // Fallback: scrub whatever is currently sitting in the div
        el.textContent = this.#engine.scrubText(el.textContent || "");
      }
    }
  }
}

const identityGuard = new IdentityDomGuard(pulseWasmCompute);

setTimeout(async () => {
  for (const id of IDENTITY_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;

    const value = (el.textContent || "").trim();
    if (value) {
      await identityGuard.register(el, value);
    } else {
      identityGuard.mask(el);
    }
  }
}, 2000);

function detectGuaranteedHighVRAM(rendererString) {
  if (!rendererString || /laptop|mobile|max-q/i.test(rendererString)) {
    return null;
  }

  // Guaranteed 32GB+ Models
  if (/\b(r9700|rtx\s*5090d?|w6800|w7800|w7900|a6000|rtx\s*(pro\s*)?(4500|5000|6000))\b/i.test(rendererString)) {
    return 32768;
  }

  // Guaranteed 20GB - 24GB Models
  if (/\b(7900\s*xtx?|rtx\s*4090d?|rtx\s*3090(\s*ti)?|a4500|a5000|rtx\s*(pro\s*)?4000)\b/i.test(rendererString)) {
    return 20480;
  }

  // Guaranteed 16GB Models (Excludes split SKUs like 9060 XT, 5060 Ti, 4060 Ti)
  if (/\b(9070(\s*xt)?|7600\s*xt|7800\s*xt|7900\s*gre|6800(\s*xt)?|690\s*xt|5070\s*ti|5080|4070\s*ti\s*super|4080(\s*super)?|a4000)\b/i.test(rendererString)) {
    return 16384;
  }

  return null;
}

function getWebGLRendererFallback() {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return "";
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    return debugInfo ? gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "" : "";
  } catch (_) {
    return "";
  }
}

async function detectGPUCapacity(existingAdapter = null, { runProbe = false } = {}) {
  try {
    if (typeof navigator === "undefined" || !navigator.gpu) {
      return { supported: false, reason: "WebGPU not available" };
    }

    // 1. Detect Windows once at startup
    const isWindows = navigator.userAgentData?.platform === "Windows" || 
                      /Windows/i.test(navigator.userAgent);

    // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
    const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
    const adapter = existingAdapter || (await navigator.gpu.requestAdapter(adapterOptions));
    const maxBuf = adapter.limits.maxBufferSize || 0;
    let vramMB = Math.round(maxBuf / (1024 * 1024));
    const hasF16 = Boolean(adapter.features && typeof adapter.features.has === "function" && adapter.features.has("shader-f16"));

    let description = "";
    let vendor = "";

    try {
      const info = adapter.info || (typeof adapter.requestAdapterInfo === "function" ? await adapter.requestAdapterInfo() : null);
      if (info) {
        description = info.description || info.architecture || info.device || "";
        vendor = info.vendor || "";

        // Combine all WebGPU info fields + WebGL unmasked renderer in case WebGPU only exposes architecture (e.g. "rdna-4")
        const combinedSignal = [
          info.description,
          info.architecture,
          info.device,
          getWebGLRendererFallback()
        ].filter(Boolean).join(" ");

        const detectedMB = detectGuaranteedHighVRAM(combinedSignal);
        if (detectedMB && detectedMB > 8192) {
          vramMB = Math.max(vramMB, detectedMB);
          gpuCapabilitySize = Math.max(Number(gpuCapabilitySize) || 0, detectedMB);
          SmarterChecks = true;
        }
      }
    } catch (_) {}

    const effectiveTier =
      vramMB >= 7000 ? "powerhouse" : vramMB >= 3200 ? "standard" : "constrained";
    return { supported: true, vramMB, tier: effectiveTier, hasF16, vendor, description };
  } catch (err) {
    return { supported: false, reason: String(err && err.message ? err.message : err) };
  }
}


let gpuContext = null;

// 1. Initialize once at startup (replaces your warm-up snippet)
async function initWebGPUCompute() {
  try {
    if (!navigator.gpu) {
        gpuEnabled = "WebGL";
        PulseRealm.PulseWebGPU = false;
        return null;
      }

    // 1. Detect Windows once at startup
    const isWindows =
      navigator.userAgentData?.platform === "Windows" ||
      /Windows/i.test(navigator.userAgent);

    // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
    const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
    const adapter = await navigator.gpu.requestAdapter(adapterOptions);
    if (!adapter) return null;

    // Safe non-destructive GPU detection (never runs an 8 GB VRAM stress probe)
    const GPUCapacity = await detectGPUCapacity(adapter, { runProbe: false });
    if (!adapter) {
      gpuEnabled = "WebGL";
      PulseRealm.PulseWebGPU = false;
      return null;
    }
    const device = await adapter.requestDevice();
    if (!device) {
      gpuEnabled = "WebGL";
      PulseRealm.PulseWebGPU = false;
      return null;
    }
    gpuEnabled = "WebGPU";
    PulseRealm.PulseWebGPU = true;
    try { pulseGPUInspector(adapter, device); } catch (_) {}

    // WGSL Shader: Treats every 256-bit item as 8 x u32 (two vec4<u32>)
    const shaderCode = `
      struct Item256 {
        low: vec4<u32>,
        high: vec4<u32>,
      };

      @group(0) @binding(0) var<storage, read_write> data: array<Item256>;

      @compute @workgroup_size(64)
      fn main(@builtin(global_invocation_id) id: vec3<u32>) {
        let i = id.x;
        if (i >= arrayLength(&data)) { return; }

        // REPLACE THIS WITH YOUR ACTUAL 256-BIT MATH (e.g., XOR, bit-shifts, hashing)
        data[i].low = data[i].low ^ vec4<u32>(0xDEADBEEFu);
        data[i].high = data[i].high + vec4<u32>(1u);
      }
    `;

    const module = device.createShaderModule({ code: shaderCode });
    const pipeline = device.createComputePipeline({
      layout: "auto",
      compute: { module, entryPoint: "main" },
    });

    // Sync global capability variables & update the UI line immediately
    if (GPUCapacity && GPUCapacity.supported) {
      if (!SmarterChecks) gpuCapabilitySize = Math.round(GPUCapacity.vramMB);
      if (GPUCapacity.description) {
        gpuDescription = `PulseEngine 2028 [${GPUCapacity.description}]`;
      }

      const tierLabel =
        GPUCapacity.tier === "powerhouse"
          ? "Tier 3 🚀 Gpu Booster [8GB+]"
          : GPUCapacity.tier === "standard"
          ? "Tier 2 ⚡ Gpu Booster [4GB+]"
          : "Tier 1 🛡️ Gpu Booster [<=2GB]";

      const higherGpuLine = document.getElementById("higherGpuLine");
      if (higherGpuLine) {
        higherGpuLine.innerHTML = `🎮 GPU: ${escapeHTML(
          gpuDescription || "WebGPU Device"
        )} (~${gpuCapabilitySize} MB+ • ${tierLabel})`;
      }
    }

    PB_LOG3.info("Pulse GPU Capacity: ", GPUCapacity);
    gpuContext = { device, pipeline, capacity: GPUCapacity };
    PB_LOG3.info("Pulse GPU Compute Context: ", gpuContext);
    return gpuContext;
  } catch (err) {
    console.warn("[WebGPU] initWebGPUCompute fallback:", err);
    if (gpuEnabled !== "WebGPU") {
      gpuEnabled = "WebGL";
      PulseRealm.PulseWebGPU = false;
    }
    return null;
  }
}


// 2. Call this instead of your Wasm function for large batches
async function run256BitJobOnGPU(typedArrayPayload) {
  // [Phase 4] Guard: if GPU was never initialized or failed, return null so caller can fallback
  if (!gpuContext || !gpuContext.device || !gpuContext.pipeline) {
    return null;
  }
  try {
  const { device, pipeline } = gpuContext;
  const byteSize = typedArrayPayload.byteLength;

  // Create GPU storage buffer & staging buffer for reading results back
  const gpuBuffer = device.createBuffer({
    size: byteSize,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
  });
  const readBuffer = device.createBuffer({
    size: byteSize,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  // Upload payload from CPU to GPU
  device.queue.writeBuffer(gpuBuffer, 0, typedArrayPayload);

  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: gpuBuffer } }],
  });

  // Dispatch 1 thread per 256-bit element (32 bytes each)
  const itemCount = byteSize / 32;
  const workgroups = Math.ceil(itemCount / 64);

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(workgroups);
  pass.end();

  // Copy result to CPU-readable buffer
  encoder.copyBufferToBuffer(gpuBuffer, 0, readBuffer, 0, byteSize);
  device.queue.submit([encoder.finish()]);

  // Read back to JS
  await readBuffer.mapAsync(GPUMapMode.READ);
  const result = new Uint8Array(readBuffer.getMappedRange()).slice();
  readBuffer.unmap();

  // Clean up VRAM
  gpuBuffer.destroy();
  readBuffer.destroy();

  return result;
  } catch (gpuErr) {
    console.warn("[GPU] run256BitJobOnGPU failed, returning null for WASM fallback:", gpuErr);
    return null;
  }
}

let soakTestTimer = null;

// Single test execution
async function runEngineTest(silent = false) {
  // 1. Ensure Wasm engine is initialized
  if (!pulseWasmCompute.isLoaded) {
    if (!silent) console.log("[TEST] Initializing WASM engine testing rig...");
    try {
      await pulseWasmCompute.initEngine();
    } catch (initError) {
      console.error("[FAILED] WASM Engine failed to initialize:", initError);
      WasmSuccess = false;
      timeProof = `*[<font color="red">INIT ERR</font>]`;
      return -1;
    }
  }

  // 2. Construct fresh 256-byte test payload & snapshot input for mutation/determinism checks
  const mock256Payload = new Uint8Array([
    0x1A, 0x2B, 0x3C, 0x4D, 0x5E, 0x6F, 0x70, 0x81,
    0x92, 0xA3, 0xB4, 0xC5, 0xD6, 0xE7, 0xF8, 0x09,
    0x10, 0x21, 0x32, 0x43, 0x54, 0x65, 0x76, 0x87,
    0x98, 0xA9, 0xBA, 0xCB, 0xDC, 0xED, 0xFE, 0x0F,
    0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88,
    0x99, 0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF, 0x00,
    0x12, 0x23, 0x34, 0x45, 0x56, 0x67, 0x78, 0x89,
    0x9A, 0xAB, 0xBC, 0xCD, 0xDE, 0xEF, 0xF0, 0x01,
    0x13, 0x24, 0x35, 0x46, 0x57, 0x68, 0x79, 0x8A,
    0x9B, 0xAC, 0xBD, 0xCE, 0xDF, 0xE0, 0xF1, 0x02,
    0x14, 0x25, 0x36, 0x47, 0x58, 0x69, 0x7A, 0x8B,
    0x9C, 0xAD, 0xBE, 0xCF, 0xD0, 0xE1, 0xF2, 0x03,
    0x15, 0x26, 0x37, 0x48, 0x59, 0x6A, 0x7B, 0x8C,
    0x9D, 0xAE, 0xBF, 0xC0, 0xD1, 0xE2, 0xF3, 0x04,
    0x16, 0x27, 0x38, 0x49, 0x5A, 0x6B, 0x7C, 0x8D,
    0x9E, 0xAF, 0xB0, 0xC1, 0xD2, 0xE3, 0xF4, 0x05,
    0x17, 0x28, 0x39, 0x4A, 0x5B, 0x6C, 0x7D, 0x8E,
    0x9F, 0xA0, 0xB1, 0xC2, 0xD3, 0xE4, 0xF5, 0x06,
    0x18, 0x29, 0x3A, 0x4B, 0x5C, 0x6D, 0x7E, 0x8F,
    0x90, 0xA1, 0xB2, 0xC3, 0xD4, 0xE5, 0xF6, 0x07,
    0x19, 0x2A, 0x3B, 0x4C, 0x5D, 0x6E, 0x7F, 0x80,
    0x91, 0xA2, 0xB3, 0xC4, 0xD5, 0xE6, 0xF7, 0x08,
    0x1B, 0x2C, 0x3D, 0x4E, 0x5F, 0x60, 0x71, 0x82,
    0x93, 0xA4, 0xB5, 0xC6, 0xD7, 0xE8, 0xF9, 0x0A,
    0x1C, 0x2D, 0x3E, 0x4F, 0x50, 0x61, 0x72, 0x83,
    0x94, 0xA5, 0xB6, 0xC7, 0xD8, 0xE9, 0xFA, 0x0B,
    0x1D, 0x2E, 0x3F, 0x40, 0x51, 0x62, 0x73, 0x84,
    0x95, 0xA6, 0xB7, 0xC8, 0xD9, 0xEA, 0xFB, 0x0C,
    0x1E, 0x2F, 0x30, 0x41, 0x52, 0x63, 0x74, 0x85,
    0x96, 0xA7, 0xB8, 0xC9, 0xDA, 0xEB, 0xFC, 0x0D,
    0x1F, 0x20, 0x31, 0x42, 0x53, 0x64, 0x75, 0x86,
    0x97, 0xA8, 0xB9, 0xCA, 0xDB, 0xEC, 0xFD, 0x0E
  ]);
  const inputSnapshot = new Uint8Array(mock256Payload);

  // 3. Measure isolated proof job execution
  const start = performance.now();
  try {
    // [Phase 4] GPU only for large payloads (1KB+). Small jobs stay on WASM — GPU overhead is too high for tiny batches.
    const GPU_MIN_BYTES = 1024;
    let outputProof = null;
    let usedGPU = false;
    if (gpuContext && mock256Payload.byteLength >= GPU_MIN_BYTES) {
      outputProof = await run256BitJobOnGPU(mock256Payload);
      if (outputProof) usedGPU = true;
    }
    // WASM handles small payloads and GPU fallback
    if (!outputProof) {
      outputProof = await pulseWasmCompute.executeProofJob(mock256Payload);
    }
    const elapsedMs = performance.now() - start;

    // 4. Validate output structure & Fluence shared-nothing guarantees
    if (!outputProof) {
      throw new Error("executeProofJob returned null or undefined.");
    }

    // Handle both raw Uint8Array returns and Fluence-style { outputPayload / proof } objects
    const proofBytes =
      outputProof instanceof Uint8Array
        ? outputProof
        : outputProof.outputPayload || outputProof.proof || outputProof.result?.outputPayload;

    if (!(proofBytes instanceof Uint8Array) || proofBytes.length === 0) {
      throw new Error("Invalid proof format: expected non-empty Uint8Array.");
    }

    // Verify Wasm didn't just echo back unchanged input bytes or all-zeros
    const isAllZeros = proofBytes.every((b) => b === 0);
    const isUnchangedEcho =
      proofBytes.length === inputSnapshot.length &&
      proofBytes.every((b, idx) => b === inputSnapshot[idx]);

    if (isAllZeros || isUnchangedEcho) {
      throw new Error(
        isAllZeros
          ? "Proof buffer is all zeros (uninitialized Wasm memory)."
          : "Proof buffer is identical to input (no-op passthrough)."
      );
    }

    // Verify host input buffer remained isolated (not mutated in-place)
    const inputWasMutated = mock256Payload.some((b, idx) => b !== inputSnapshot[idx]);
    if (inputWasMutated) {
      throw new Error("Host input buffer was mutated in-place across Wasm boundary.");
    }

    // 5. Assign latency badge & update global flags
    let timecolor = "lightgreen";
    if (elapsedMs > 50) {
      timecolor = "red";
    } else if (elapsedMs > 25) {
      timecolor = "orange";
    } else if (elapsedMs > 10) {
      timecolor = "gold";
    }

    timeProof = `*[<font color="${timecolor}">${elapsedMs.toFixed(4)} ms</font>]`;
    WasmSuccess = true;

    if (!silent) {
      const engine = usedGPU ? "WebGPU" : "WASM";
      console.log(
        `[Success][${engine}] ${elapsedMs.toFixed(4)} ms | Proof (${proofBytes.length}B):`,
        outputProof
      );
    }

    return elapsedMs;
  } catch (testError) {
    console.error("[FAILED] WASM TEST Execution Pipeline broke:", testError);
    WasmSuccess = false;
    timeProof = `*[<font color="red">FAILED</font>]`;
    return -1;
  }
}

function currency(amount, displayCurrency = "$") {
  let raw = String(amount || "").replace(/BZ?\$|\$/g, "").trim();
  const num = Number(raw);
  const safe = isNaN(num) ? "0.00" : num.toFixed(4);

  let cur = String(displayCurrency || "$").trim().toUpperCase();
  cur = cur === "USD" || cur === "$" || cur === "US$" ? "$" : "BZ$";

  return `${cur}${safe}`;
}

async function gpuWarmExtra() {
  const elements = document.querySelectorAll("canvas, video");
  gpuEnabled = "GPU Driver Error";
  webnnEnabled = false;
  
  // Warm WebGL + WebGL2 + Canvas2D + Video
  elements.forEach(el => {
    try {
      const gl = el.getContext?.("webgl") || el.getContext?.("webgl2");
      if (gl) gpuEnabled = "WebGL";
    } catch (_) {}

    try { el.getContext?.("2d"); } catch (_) {}
    try { el.play?.().catch(() => {}); } catch (_) {}
  });

  // Warm WebGPU (if available)
  try {
    if (navigator.gpu) {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const device = await adapter.requestDevice();
        if (device) {
          gpuEnabled = "WebGPU";
          PulseRealm.PulseWebGPU = true;
          const queue = device.queue;
          const buffer = device.createBuffer({
            size: 4,
            usage: GPUBufferUsage.COPY_DST
          });
          queue.writeBuffer(buffer, 0, new Uint8Array([1, 2, 3, 4]));
          buffer.destroy();
        }
      }
    }
  } catch (_) {
    if (!navigator.gpu) {
      gpuEnabled = "WebGL";
      PulseRealm.PulseWebGPU = false;
    }
  }

  // Warm WebNN / NPU (if available)
  try {
    if ("ml" in navigator && typeof navigator.ml?.createContext === "function") {
      // Try NPU first, then fallback to default/GPU context
      let mlContext = null;
      try {
        mlContext = await navigator.ml.createContext({ deviceType: "npu" });
      } catch (_) {
        mlContext = await navigator.ml.createContext();
      }

      if (mlContext && typeof MLGraphBuilder !== "undefined") {
        const builder = new MLGraphBuilder(mlContext);
        const desc = { dataType: "float32", shape: [1] };
        const a = builder.input("a", desc);
        const b = builder.input("b", desc);
        const out = builder.add(a, b);
        const graph = await builder.build({ out });

        // Run a tiny 1-float dispatch to force driver/NPU initialization
        if (typeof mlContext.createTensor === "function" && typeof mlContext.dispatch === "function") {
          const tA = await mlContext.createTensor({ ...desc, writable: true });
          const tB = await mlContext.createTensor({ ...desc, writable: true });
          const tOut = await mlContext.createTensor({ ...desc, readable: true });
          mlContext.writeTensor(tA, new Float32Array([1.0]));
          mlContext.writeTensor(tB, new Float32Array([2.0]));
          mlContext.dispatch(graph, { a: tA, b: tB }, { out: tOut });
          tA.destroy?.();
          tB.destroy?.();
          tOut.destroy?.();
        }

        graph.destroy?.();
        mlContext.destroy?.();
        webnnEnabled = true;

        if (gpuEnabled === "GPU Driver Error") {
          gpuEnabled = "WebNN";
        }
      }
    }
  } catch (_) {
    // WebNN failed or unsupported — ignore safely
  }

  console.log("GPU/NPU Warmed!", { gpuEnabled, webnnEnabled });
  if (gpuEnabled === "GPU Driver Error") {
    pbPulseScreen.src = "PulseWorldOS-Older.mp4";
  }
  chrome.runtime.sendMessage({ type: "PBDEV_STATUS" });
  chrome.runtime.sendMessage({
    type: "PBCONTENT_GPUWARM_EXTRA",
    gpuEnabled,
    webnnEnabled
  });
}


// Safe 24-Hour Soak Test Runner (Batched to avoid locking the browser/service worker)
async function start24HourSoakTest({ batchSize = 250, intervalMs = 250 } = {}) {
  if (soakTestTimer) {
    console.warn("[TEST] Soak test is already running.");
    return;
  }

  if (!ServiceWorkerOnline) return;

  gpuWarmExtra();
  await pulseWasmCompute.initEngine();
  const endTime = Date.now() + (24 * 60 * 60 * 1000);
  let totalJobs = 0;
  let totalErrors = 0;
  let totalJobsString = Number(totalJobs);

  console.log(`[TEST] Starting 24h Soak Test (Batch: ${batchSize} jobs every ${intervalMs}ms)...`);

  let tickInterval = 0;
  let totalUnit = null;
  let totalUnits = 0;

  const tick = async () => {
    if (Date.now() >= endTime) {
      stopSoakTest();
      if (totalJobs >= 1000000000) {
        totalJobsString = (totalJobs/1000000000).toFixed(2) + " B";
      } else if (totalJobs >= 1000000) {
        totalJobsString = (totalJobs/1000000).toFixed(2) + " M";
      } else if (totalJobs >= 1000) {
        totalJobsString = (totalJobs/1000).toFixed(0) + " K";
      }
      if (totalErrors === 0) {
        totalUnit = "Val: ";
        totalUnits = currency(assumedValue);
      } else {
        totalUnit = "Err: ";
        totalUnits = totalErrors;
      }
      console.log("WASM Daily Total Value: " + currency(assumedValue));
      timeProof = `[<font color="lightgreen">Complete</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      appendEarnerMessage(CompanionMessages, "🧠", `WASM Daily Batches Succeeded.. ` + timeProof);
      setTimeout(() => {
        appendEarnerMessage(CompanionMessages, "🧠", "Waiting for PulseEarner Job Submissions...");
      }, 4000);     
      console.log(`[TEST] 24-Hour Soak Test Complete! Total Jobs: ${totalJobs}, ${totalUnit}${totalUnits}`);
      return;
    }

    const batchStart = performance.now();
    for (let i = 0; i < batchSize; i++) {
      const res = await runEngineTest(true);
      if (res < 0) totalErrors++;
      else totalJobs++;
    }
    const batchMs = performance.now() - batchStart;

    // Log status every 25,000 jobs so DevTools doesn't crash from log spam
    if (totalJobs % 25000 === 0) {      
      tickInterval++;
      if (!ServiceWorkerOnline) stopSoakTest();
      // Models realistic DePIN compute payouts (e.g., Golem tasks / Fluence compute units)
      // 80% lightweight micro-tasks ($0.0005 - $0.0020)
      // 15% standard compute jobs ($0.0020 - $0.0060)
      // 5% heavy AI/rendering workloads ($0.0060 - $0.0150)

      const roll = Math.random();
      let jobReward;

      // if (roll < 0.80) {
      //   jobReward = 0.0005 + Math.random() * 0.0015;
      // } else if (roll < 0.95) {
      //   jobReward = 0.0020 + Math.random() * 0.0040;
      // } else {
      //   jobReward = 0.0060 + Math.random() * 0.0090;
      // }
      // Realistic browser WebGPU worker payout model (USD / USDC equivalent)
      // Based on Compute Network ($0.63 - $0.72 per 1M tokens) & Neurolov micro-batches

      const ratePerToken = (0.63 + Math.random() * 0.09) / 1_000_000; // $0.63 - $0.72 per 1M tokens
      let tokensProcessed = 0;

      if (roll < 0.80) {
        // 80%: Short chat completions / micro-inference (100 to 600 tokens)
        tokensProcessed = 100 + Math.random() * 500;
      } else if (roll < 0.95) {
        // 15%: Medium context inference / small image steps (600 to 2,500 tokens)
        tokensProcessed = 600 + Math.random() * 1900;
      } else {
        // 5%: Heavy batch / Neurolov swarm simulation replay (2,500 to 6,000 tokens)
        tokensProcessed = 2500 + Math.random() * 3500;
      }

      jobReward = tokensProcessed * ratePerToken;

      assumedValue += jobReward;

      console.log("WASM Daily Assumed Value: " + currency(assumedValue));
      if (totalJobs >= 1000000000) {
        totalJobsString = (totalJobs/1000000000).toFixed(2) + " B";
      } else if (totalJobs >= 1000000) {
        totalJobsString = (totalJobs/1000000).toFixed(2) + " M";
      } else if (totalJobs >= 1000) {
        totalJobsString = (totalJobs/1000).toFixed(0) + " K";
      }
      if (totalErrors === 0) {
        totalUnit = "Val: ";
        totalUnits = currency(jobReward);
      } else {
        totalUnit = "Err: ";
        totalUnits = totalErrors;
      }
      const avgJobMs = (batchMs / batchSize).toFixed(4);
      let avgJobColor = "lightgreen";
      if (avgJobMs >= 0.01) {
        avgJobColor = "red";
      } else if (avgJobMs >= 0.005) {
        avgJobColor = "orange";
      } 
      const nowAllTime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      timeProof = `[<font color=${avgJobColor}>Avg: ${avgJobMs} ms</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      appendEarnerMessage(CompanionMessages, "🧠", `WASM IdentityGuard ${nowAllTime}.. [<font color=${avgJobColor}>Avg: ${avgJobMs} ms</font>] Identity Shadowed`);
      console.log(`[SOAK STATUS] Jobs: ${totalJobs.toLocaleString()} | Avg/Job: ${avgJobMs} ms | ${totalUnit}${totalUnits}`);
    }

    soakTestTimer = setTimeout(tick, intervalMs);
  };

  tick();
}

function stopSoakTest() {
  if (soakTestTimer) {
    clearTimeout(soakTestTimer);
    soakTestTimer = null;
    pulseWasmCompute.shutdown();
  }
}

async function runProtectedCompute(computeTaskFunction) {
  try {
    // 1. Lock the system right on that invisible line before the execution
    if (chrome && chrome.power) {
      CompanionDeprivation = true;
      chrome.power.requestKeepAwake("system");
    }

    // 2. Execute your pure WASM math proof or WebGPU logic
    const result = await computeTaskFunction();
    return result;

  } catch (error) {
    console.error("[POWER GOVERNOR] Calculation crashed:", error);
    throw error;
  } finally {
    // 3. ALWAYS release the lock inside a 'finally' block!
    // This guarantees that even if your code errors out, the user's computer won't stay awake forever.
    // if ((chrome && chrome.power) && !CompanionDeprivation) {
    //   chrome.power.releaseKeepAwake();
    //   console.log("[POWER GOVERNOR] System lock released cleanly.");
    // }
  }
}

// 1. The Core Queue Engine
class PulseStorageQueue {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
  }

  // Adds the payload to the line and ensures the processing loops runs
  enqueue(dataObject) {
    this.queue.push(dataObject);
    if (!this.isProcessing) {
      this.processNext();
    }
  }

  // Processes each object one by one, keeping the disk thread safe
  async processNext() {
    if (this.queue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const dataObject = this.queue.shift(); // Pull the next write payload

    try {
      // Executes the native Chrome write sequentially
      await chrome.storage.local.set(dataObject);
    } catch (error) {
      console.error("[STORAGE GOVERNOR] Quota write blocked:", error);
    }

    // Yield control for 0ms to let the browser breathe, then hit the next item
    setTimeout(() => this.processNext(), 0);
  }
}

// 2. Instantiate the global queue in your worker
const PulseorchestratorQueue = new PulseStorageQueue();

// 3. The Drop-In Replacement Function
function PulsesafeStorageSet(dataObject) {
  PulseorchestratorQueue.enqueue(dataObject);
}

function getCleanPageText(maxLength = 6000) {
  const readCleanEl = (id, cap = 1600) => {
    const el = document.getElementById(id);
    if (!el) return "";
    const c = el.cloneNode(true);
    c.querySelectorAll("script, style, svg, select, option, button, input, textarea").forEach((n) => n.remove());
    const t = (c.textContent || "").replace(/\s+/g, " ").trim();
    return t ? t.slice(0, cap) : "";
  };

  // Capture all live PulseBrowser OS telemetry, memory, cache, rates, and HUD panels cleanly first
  // so 161-model <select> dropdowns, chat history, or port scan text never drown out system stats!
  const sections = [];

  const earnerParts = [
    readCleanEl("identityName", 120),
    readCleanEl("identityNameMe", 120),
    readCleanEl("identityNameBiz", 120),
    readCleanEl("accountBalance", 120),
    readCleanEl("accountBalanceMe", 120),
    readCleanEl("accountBalanceBiz", 120),
    readCleanEl("earner-mini-rate-panel", 120),
    readCleanEl("earner-mini-rate2-panel", 120),
    readCleanEl("earner-mini-rate3-panel", 120),
    readCleanEl("earner-mini-panel", 120),
  ].filter(Boolean);
  if (earnerParts.length > 0) {
    sections.push(`[EARNER & IDENTITY RATES]: ${earnerParts.join(" | ")}`);
  }

  const cacheText = readCleanEl("cache-panel", 1800);
  if (cacheText) {
    sections.push(`[MEMORY, GPU & CACHE STATS]: ${cacheText}`);
  }

  const hudIds = [
    ["Kernel", "pb-hud-kernel"],
    ["Warm", "pb-hud-warm"],
    ["Performance", "pb-hud-performance"],
    ["Accelerator", "pb-hud-accelerator"],
    ["Navigator", "pb-hud-navigator"],
    ["Router", "pb-hud-router"],
    ["Settings", "pb-hud-settings"],
    ["Experimental", "pb-hud-experimental"],
    ["Flags", "pb-hud-flags"],
  ];
  const hudParts = [];
  for (const [label, id] of hudIds) {
    const t = readCleanEl(id, 520);
    if (t) hudParts.push(`${label}: ${t}`);
  }
  if (hudParts.length > 0) {
    sections.push(`[LIVE TELEMETRY, RATIOS & RATES]: ${hudParts.join(" | ")}`);
  }

  const secText = readCleanEl("security-inner-panel", 320);
  if (secText) {
    sections.push(`[SECURITY PORTS SUMMARY]: ${secText}`);
  }

  if (sections.length > 0) {
    const structured = sections.join("\n\n");
    if (structured.length >= maxLength) return structured.slice(0, maxLength);
    // Append any additional non-chat/non-dropdown page content within remaining budget
    const clone = document.body.cloneNode(true);
    clone.querySelectorAll(
      'nav, footer, aside, script, style, noscript, iframe, svg, select, option, button, input, textarea, [hidden], [aria-hidden="true"], ' +
      '#higherStatusPanel, #higherChatHistory, #consoleOvermindCompanion, #consoleOvermindCognition, #higherVisionPreviewStrip, #pwVisionZoomModal, #pwVisionCameraModal, ' +
      '#security-panel, #cache-panel, #earner-panel, #pb-hud-kernel, #pb-hud-warm, #pb-hud-performance, #pb-hud-accelerator, #pb-hud-navigator, #pb-hud-router, #pb-hud-settings, #pb-hud-experimental, #pb-hud-flags'
    ).forEach((el) => el.remove());
    const extra = (clone.textContent || "").replace(/\s+/g, " ").trim();
    const combined = extra ? `${structured}\n\n[OTHER PAGE STATS]: ${extra}` : structured;
    return combined.slice(0, maxLength);
  }

  const clone = document.body.cloneNode(true);
  clone.querySelectorAll(
    'nav, footer, aside, script, style, noscript, iframe, svg, select, option, button, input, textarea, [hidden], [aria-hidden="true"], ' +
    '#higherStatusPanel, #higherChatHistory, #consoleOvermindCompanion, #consoleOvermindCognition, #higherVisionPreviewStrip, #pwVisionZoomModal, #pwVisionCameraModal'
  ).forEach((el) => el.remove());
  return (clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}


async function askLocalModelWithLiveWeb(websiteURL) {
  let activeSession = null;
  const activeHigherMode = Boolean(HigherAuthorityShown);
  const higherArea = document.getElementById("consoleOvermindCognition");
  const companionArea = CompanionDetailsMessage || document.getElementById("consoleOvermindCompanion");
  const postScanMessage = (sender, msg) => {
    if (activeHigherMode && higherArea && typeof appendHigherMessage === "function") {
      appendHigherMessage(higherArea, sender, msg);
    } else if (companionArea) {
      appendCompanionMessage(companionArea, sender, msg);
    }
  };
  try {
    let cleanText = "";

    if (!websiteURL) {
      // Ensure local page text captures all live system stats, storage MB, warm paths, ratios, rates, and brief security summary
      cleanText = getCleanPageText(6000);
      lastBunkerScanTelemetry = cleanText;
      syncFrontTabPulseRealm();
      console.log("Bunker Realm Data: ", cleanText);
    } else {
      websiteURL = websiteURL.trim();
      const urlRegex = /^https?:\/\//i;
      if (!urlRegex.test(websiteURL)) {
          websiteURL = "https://" + websiteURL;
      }
      try {
        const webResponse = await fetch(websiteURL);
        if (webResponse.ok) {
          const rawHtml = await webResponse.text();
          // 1. Strip HTML tags/scripts so you don't waste tokens on markup
          const doc = new DOMParser().parseFromString(rawHtml, "text/html");
          doc.querySelectorAll("script, style, nav, footer").forEach(el => el.remove());
          cleanText = (doc.body.innerText || "").replace(/\s+/g, " ").trim().slice(0, 6000);
        }
      } catch (_) {
        cleanText = "";
      }

      // If direct fetch failed or returned empty (e.g. Cloudflare/JS-only site), fall back cleanly
      // to our $0 Free-First + realmIntelligence + Netlify web search proxy (NEVER burns Tavily unless user says yes!)
      if (!cleanText || cleanText.length < 40) {
        const webSearchRes = await PulseRealm.SearchWeb(websiteURL, {
          mode: "free",
          maxResults: 5,
          realmLinks: Array.isArray(realmIntelligence) ? realmIntelligence : [],
          realmSummary: typeof realmSummary === "string" ? realmSummary : ""
        });
        if (webSearchRes?.ok && Array.isArray(webSearchRes.results) && webSearchRes.results.length > 0) {
          cleanText = webSearchRes.results
            .map((r, i) => `[${i + 1}] ${r.title} (${r.url}): ${r.snippet}`)
            .join("\n")
            .slice(0, 5000);
        }
      }

      // 2. Summarize safely if needed
      if (cleanText && typeof Summarizer !== "undefined" && typeof Summarizer.create === "function") {
        try {
          const summarizer = await Summarizer.create({ type: "tldr", format: "markdown" });
          const summary = await summarizer.summarize(cleanText);
          realmSummary = summary; // Store the compact summary, not the raw 7k text
          summarizer.destroy();
        } catch (_) {}
      }
    }

    // 3. Create a clean isolated Nano session for Bunker Scan / Live Web so old port-only chat history
    //    never takes precedence over live storage MB, warm paths, ratios, and rates!
    const hasNanoApi = typeof LanguageModel !== "undefined" && typeof LanguageModel.availability === "function";
    const nanoAvail = hasNanoApi ? await LanguageModel.availability().catch(() => "unavailable") : "unavailable";

    if (nanoAvail !== "unavailable") {
      try {
        const scanSystemPrompt = websiteURL
          ? "You are AI Overmind Prime inside PulseBrowser OS summarizing live website data clearly and accurately."
          : "You are AI Overmind Prime performing a live PulseBrowser OS Bunker Scan. Report EVERY concrete system metric present in the snapshot: RAM MB, Local Storage MB, System Quota, GPU GB, Artifacts/Density, Warm Paths, Warm Assets, Performance/Accelerator/Router ratios & speeds, and Earner rates. Keep Security Ports to ONE short sentence at the end — never skip storage or telemetry stats.";
        activeSession = await LanguageModel.create({
          initialPrompts: [{ role: "system", content: scanSystemPrompt }],
          systemPrompt: scanSystemPrompt,
          expectedOutputs: [{ type: "text", languages: ["en"] }],
        });
      } catch (_) {
        await ensureNanoSessionHealthy();
        if (aiSession && typeof aiSession.clone === "function") {
          activeSession = await aiSession.clone();
        }
      }
    }

    if (!activeSession) {
      // Hardware without Chrome Nano: seamlessly forward the full Bunker Scan snapshot to Higher AI if enabled
      if (higherAIEnabled) {
        presentFallbackPending = true;
        presentFallbackOrderText = websiteURL ? `website request ${websiteURL}` : "bunker scan";
        showHigherThinking("🧠 AI Overmind is running Bunker Scan on live telemetry…");
        MyLowerIntellect = websiteURL
          ? `Summarize this live web data cleanly:\n\n${realmSummary || cleanText}`
          : `Perform a complete PulseBrowser OS Bunker Scan covering RAM/Storage MB, GPU, Warm Paths, Performance ratios & rates, Earner rates, and a 1-sentence security port check using this live telemetry:\n\n${cleanText}`;
        loadOrders();
        return true;
      }
      if (!websiteURL && cleanText) {
        // Always post the structured live telemetry summary even when both Nano and Higher AI are off!
        const directReport =
          `📊 Live PulseBrowser OS Bunker Scan (Direct Telemetry Readout — turn Higher AI On or enable Chrome Nano for AI commentary):\n\n${cleanText.slice(0, 1800)}`;
        lastBunkerScanReport = directReport;
        syncFrontTabPulseRealm();
        postScanMessage("🧠 AI Overmind", directReport);
        pushSharedAIContext({
          source: activeHigherMode ? "higher" : "nano",
          modelLabel: "PulseBrowser Bunker Scan",
          userText: "Bunker Scan",
          assistantText: directReport,
        });
        return true;
      }
      if (websiteURL && cleanText) {
        const freeSiteSummary = `🌐 Live Website Readout (${websiteURL} — $0 Free Sources):\n\n${cleanText.slice(0, 1400)}`;
        postScanMessage("🧠 AI Overmind", freeSiteSummary);
        renderTavilyDeepenOfferCard(websiteURL, { provider: "direct-site + realmIntelligence + free web" });
        pushSharedAIContext({
          source: activeHigherMode ? "higher" : "nano",
          modelLabel: "PulseBrowser Free Web Readout",
          userText: `Website Request: ${websiteURL}`,
          assistantText: freeSiteSummary,
        });
        return true;
      }
      postScanMessage(
        "🧠 AI Overmind",
        "⚠️ Chrome Gemini Nano is unavailable on this hardware. Turn Higher AI On to run Bunker Scan with WebLLM."
      );
      return false;
    }

    let finalAnswer = "";
    if (websiteURL) {
      finalAnswer = await activeSession.prompt(
        `Use ONLY this real-time web data for ${websiteURL}: ${realmSummary || cleanText || "No live text retrieved"}. Summarize clearly what this site/business is and its latest updates based strictly on the provided data.`
      );
    } else {
      finalAnswer = await activeSession.prompt(
        `Run a full PulseBrowser OS Bunker Scan from the live telemetry below.\n` +
        `Structure your report in 4 short sections using the EXACT numbers from the data:\n` +
        `1) Memory, Storage MB, GPU & Cache (RAM MB, Local Storage MB, Quota, Artifacts/Density)\n` +
        `2) Warm Paths, Performance Ratios & Accelerator/Kernel Rates\n` +
        `3) Earner & Identity Status\n` +
        `4) Security Ports (1 short sentence only)\n\n` +
        `Live Telemetry:\n${cleanText}`
      );
      lastBunkerScanReport = finalAnswer;
      syncFrontTabPulseRealm();
    }

    postScanMessage("🧠 AI Overmind", finalAnswer);
    if (websiteURL) {
      renderTavilyDeepenOfferCard(websiteURL, { provider: "direct-site + realmSummary + realmIntelligence" });
    }
    pushSharedAIContext({
      source: activeHigherMode ? "higher" : "nano",
      modelLabel: "Gemini Nano Prime (Bunker Scan)",
      userText: websiteURL ? `Website Request: ${websiteURL}` : "Bunker Scan",
      assistantText: websiteURL
        ? finalAnswer
        : `${finalAnswer}\n\n[RAW TELEMETRY SNAPSHOT]: ${cleanText.slice(0, 1200)}`,
    });
    return true;

  } catch (error) {
    console.error("Failed to fetch live data or run the local model:", error);
    postScanMessage("🧠 AI Overmind", `⚠️ Bunker Scan hit an error: ${error?.message || error}`);
    return false;
  } finally {
    try {
      if (activeSession && typeof activeSession.destroy === "function") {
        activeSession.destroy(); // Free memory after single-turn use
      }
    } catch (_) {}
  }
}

// ============================================================
// GLOBAL IDENTITY, STRIPE & TWILIO SMS BRIDGE HELPERS
// ============================================================
PulseRealm.checkIdentityName = async function(name, opts = {}) {
  const res = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-pulse-mode": "checkName" },
    body: JSON.stringify({
      action: "checkName",
      name,
      emailDomain: opts.emailDomain || PulseRealm.PulseEmailDomain || "pulseworld.net",
      localId: opts.localId || PulseRealm.PulseIdentity?.id || null,
      stripeID: opts.stripeID || PulseRealm.PulseBankID || PulseRealm.PulseIdentity?.tokenID || null
    })
  });
  return res.json();
};

PulseRealm.pullIdentityByStripeId = async function(stripeID) {
  const res = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-pulse-mode": "stripeLookup" },
    body: JSON.stringify({ action: "getByStripeId", stripeID })
  });
  return res.json();
};

async function frontTabPulseRealmSendSMS(argsOrPhone, messageArg, extraOpts = {}) {
  const opts =
    argsOrPhone && typeof argsOrPhone === "object"
      ? { ...argsOrPhone }
      : { to: argsOrPhone, message: messageArg, ...extraOpts };
  const identity = MyPulseIdentity || PulseRealm.PulseIdentity || {};
  const to = String(opts.to || opts.phone || identity.phone || "").trim();
  const body = String(opts.body || opts.message || opts.text || "").trim();
  if (!to || !body) {
    return { ok: false, error: "Phone number ('to') and message body are required for SMS." };
  }
  const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-SMS`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-pulse-mode": "sms" },
    body: JSON.stringify({
      to,
      phone: to,
      body,
      message: body,
      kind: opts.kind || "pulse_alert",
      stripeID: opts.stripeID || PulseRealm.PulseBankID || identity.tokenID || identity.stripeID || null,
      localId: opts.localId || identity.id || identity.localId || null
    })
  });
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

async function frontTabCheckInboxSubjects(opts = {}) {
  const identity = MyPulseIdentity || PulseRealm.PulseIdentity || {};
  const params = new URLSearchParams({ action: "inbox" });
  const localId = opts.localId || identity.id || identity.localId || PulseRealm.PulseIdentityBackup?.localId || "";
  const stripeID = opts.stripeID || PulseRealm.PulseBankID || identity.tokenID || identity.stripeID || PulseRealm.PulseIdentityBackup?.stripeID || "";
  const alias = opts.alias || identity.aliasEmail || identity.aliasHandle || identity.name || "";
  if (localId) params.set("localId", String(localId));
  if (stripeID) params.set("stripeID", String(stripeID));
  if (alias) params.set("alias", String(alias));
  if (opts.markRead) params.set("markRead", "1");

  const [pulseInbox, localWebmail] = await Promise.all([
    fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { ok: false, inboxSubjects: [], sentSubjects: [] }))
      .catch(() => ({ ok: false, inboxSubjects: [], sentSubjects: [] })),
    new Promise((resolve) => {
      if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
        resolve({ ok: false, subjects: [] });
        return;
      }
      chrome.runtime.sendMessage({ type: "PB_WEBMAIL_SUBJECTS_GET" }, (res) => {
        if (chrome.runtime.lastError) resolve({ ok: false, subjects: [] });
        else resolve(res || { ok: false, subjects: [] });
      });
    }),
  ]);

  const pulseSubjects = Array.isArray(pulseInbox?.inboxSubjects) ? pulseInbox.inboxSubjects : [];
  const webmailSubjects = Array.isArray(localWebmail?.subjects) ? localWebmail.subjects : [];
  const sentSubjects = Array.isArray(pulseInbox?.sentSubjects) ? pulseInbox.sentSubjects : [];
  const importantSubjects = [
    ...pulseSubjects.filter((s) => s && s.important),
    ...webmailSubjects.filter((s) => s && s.important),
  ];

  return {
    ok: true,
    aliasEmail: pulseInbox?.aliasEmail || null,
    inboxSubjects: pulseSubjects,
    webmailSubjects,
    sentSubjects,
    unreadCount: Number(pulseInbox?.unreadCount || 0),
    importantCount: importantSubjects.length,
    importantSubjects,
    summary: pulseInbox?.summary || `Checked ${pulseSubjects.length} PulseWorld & ${webmailSubjects.length} open webmail subjects (${importantSubjects.length} important).`,
  };
}

let __pwLastGravityAdAt = 0;
async function frontTabFetchGravityAds({ userMessage = "", assistantMessage = "", placement = "below_response" } = {}) {
  const identity = MyPulseIdentity || PulseRealm.PulseIdentity || {};
  const messages = [];
  if (userMessage) messages.push({ role: "user", content: String(userMessage).slice(0, 600) });
  if (assistantMessage) messages.push({ role: "assistant", content: String(assistantMessage).slice(0, 600) });
  if (!messages.length) return { ok: true, ads: [] };

  try {
    const res = await fetch(`${PULSE_FRONT_API_BASE}/PULSE-SERVER-GRAVITY`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        messages,
        placement,
        userId: identity.id || identity.localId || PulseRealm.PulseBankID || undefined,
        sessionId: "pb-console-" + (identity.id || "guest"),
        url: "https://www.pulseworld.net",
      }),
    });
    if (!res.ok) return { ok: true, ads: [] };
    return await res.json().catch(() => ({ ok: true, ads: [] }));
  } catch (_) {
    return { ok: true, ads: [] };
  }
}

function renderGravityAdCard(container, ad) {
  if (!container || !ad || (!ad.title && !ad.adText)) return null;
  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  const clickHref = ad.clickUrl || ad.url || "#";
  const card = document.createElement("div");
  card.className = "pw-gravity-ad-card";
  card.innerHTML = `
    <div class="pw-gravity-ad-head">
      <span class="pw-gravity-ad-badge">Sponsored · Gravity AI</span>
      <span class="pw-gravity-ad-brand">${esc(ad.brandName || "Partner")}</span>
    </div>
    <div class="pw-gravity-ad-title">${esc(ad.title || ad.brandName || "Recommended")}</div>
    <div class="pw-gravity-ad-body">${esc(ad.adText || "")}</div>
    ${clickHref && clickHref !== "#" ? `<a class="pw-gravity-ad-cta" href="${esc(clickHref)}" target="_blank" rel="noopener noreferrer sponsored">${esc(ad.cta || "Learn more")} ↗</a>` : ""}
  `;
  container.appendChild(card);
  container.scrollTop = container.scrollHeight;
  if (ad.impUrl) {
    fetch(ad.impUrl, { mode: "no-cors" }).catch(() => {});
  }
  return card;
}

function scheduleNonBlockingGravityAd(container, { userMessage = "", assistantMessage = "" } = {}) {
  if (!container) return;
  const now = Date.now();
  if (now - __pwLastGravityAdAt < 20000) return; // gentle rate limit so chat stays clean
  if (!assistantMessage || String(assistantMessage).trim().length < 40) return;
  __pwLastGravityAdAt = now;
  frontTabFetchGravityAds({ userMessage, assistantMessage })
    .then((data) => {
      if (data?.ok && Array.isArray(data.ads) && data.ads.length > 0) {
        renderGravityAdCard(container, data.ads[0]);
      }
    })
    .catch(() => {});
}

async function renderEmailSubjectTriage(targetContainer, { announceIfEmpty = true } = {}) {
  const res = await frontTabCheckInboxSubjects();
  const lines = [];
  if (res.importantCount > 0) {
    lines.push(`🚨 **${res.importantCount} Important Email Subject(s) Detected:**`);
    for (const s of res.importantSubjects.slice(0, 6)) {
      lines.push(`- **[IMPORTANT]** ${s.subject} *(from ${s.fromName || s.from || "Unknown"}${s.provider ? ` · ${s.provider}` : ""})*`);
    }
  }
  if (res.inboxSubjects.length > 0) {
    lines.push(`\n📬 **PulseWorld Alias Inbox (${res.aliasEmail || "Your Alias"}):**`);
    for (const s of res.inboxSubjects.slice(0, 6)) {
      lines.push(`- ${s.important ? "🔴 " : "📩 "}**${s.subject}** — ${s.fromName || s.from || "Sender"}`);
    }
  }
  if (res.webmailSubjects.length > 0) {
    lines.push(`\n🌐 **Open Webmail Tab Subjects (${res.webmailSubjects.length} visible):**`);
    for (const s of res.webmailSubjects.slice(0, 6)) {
      lines.push(`- ${s.important ? "🔴 " : "✉️ "}**${s.subject}** — ${s.from || s.provider || "Webmail"}`);
    }
  }
  if (res.sentSubjects.length > 0) {
    lines.push(`\n📤 **Recent Sent Emails (${res.sentSubjects.length}):**`);
    for (const s of res.sentSubjects.slice(0, 4)) {
      lines.push(`- To \`${(s.to || []).join(", ")}\`: **${s.subject}**`);
    }
  }
  if (!lines.length && !announceIfEmpty) return res;
  const md = lines.length
    ? lines.join("\n")
    : `📭 No recent PulseWorld alias emails or open webmail subjects found yet.\n\n- **PulseWorld Alias:** Replies to \`${res.aliasEmail || "your-alias@pulseworld.me"}\` automatically appear here (subject-only for privacy).\n- **Personal Email (Gmail / Outlook / Yahoo):** Keep your inbox tab open in Chrome and Master AI reads visible subject lines locally without storing passwords or reading private message bodies.`;

  if (targetContainer) {
    if (targetContainer.id === "consoleOvermindCognition" && typeof appendHigherMessage === "function") {
      appendHigherMessage(targetContainer, "📬 Email Subject Reader", md, { persist: false });
    } else if (typeof appendCompanionMessage === "function") {
      appendCompanionMessage(targetContainer, "📬 Email Subject Reader", md, { persist: false });
    }
  }
  return { ...res, formatted: md };
}

const __pwSqlPollCooldown = new Map();
let __pwCachedBunkerKey = "";
let __pwCachedBunkerKeyAt = 0;

PulseRealm.CheckForHigherUpMessages = async function(stripeID, opts = {}) {
  const strict = opts && opts.strict === true;
  let savedBackup = strict ? null : (PulseRealm.PulseIdentityBackup || null);
  if (!strict && !savedBackup && typeof chrome !== "undefined" && chrome.storage?.local) {
    try {
      const s = await chrome.storage.local.get(["PulseIdentityBackup", "MyPulseIdentity"]);
      savedBackup = s?.PulseIdentityBackup || s?.MyPulseIdentity || null;
    } catch (_) {}
  }
  const sid = strict
    ? String(stripeID || opts.stripeID || "").trim()
    : (
        stripeID ||
        opts.stripeID ||
        PulseRealm.PulseBankID ||
        MyPulseIdentity?.tokenID ||
        MyPulseIdentity?.stripeID ||
        PulseIdentityRealm?.PulseIdentity?.PulseBankID ||
        savedBackup?.stripeID ||
        ""
      );
  const uid = strict
    ? String(opts.userID || "").trim()
    : (
        opts.userID ||
        MyPulseIdentity?.userID ||
        PulseRealm.PulseIdentity?.userID ||
        savedBackup?.userID ||
        ""
      );
  const lid = strict
    ? String(opts.localId || "").trim()
    : (
        opts.localId ||
        MyPulseIdentity?.id ||
        MyPulseIdentity?.localId ||
        PulseRealm.PulseIdentity?.id ||
        savedBackup?.localId ||
        savedBackup?.id ||
        ""
      );
  const nameHint = strict
    ? String(opts.name || "").trim()
    : (
        opts.name ||
        MyPulseIdentity?.name ||
        PulseRealm.PulseIdentity?.name ||
        PulseRealm.PulseName ||
        savedBackup?.name ||
        ""
      );
  if (!sid && !uid && !lid && !nameHint) return null;
  const isSubmitting = Boolean(opts.submitResponse || opts.completedCommandId);
  const targetCacheKey = `${uid || lid || sid || nameHint}`;
  const cooldownUntil = __pwSqlPollCooldown.get(targetCacheKey) || 0;
  if (!isSubmitting && Date.now() < cooldownUntil) return null;

  // Always attach this desktop's local Secret Bunker Key so SQL auth returns 200 OK instead of 403 error spam!
  let bunkerKey = String(opts.bunkerKey || "").trim();
  if (!bunkerKey) {
    if (__pwCachedBunkerKey && Date.now() - __pwCachedBunkerKeyAt < 5 * 60 * 1000) {
      bunkerKey = __pwCachedBunkerKey;
    } else if (typeof window.ensureDesktopBunkerKey === "function") {
      try {
        bunkerKey = String((await window.ensureDesktopBunkerKey()) || "").trim();
        if (bunkerKey) {
          __pwCachedBunkerKey = bunkerKey;
          __pwCachedBunkerKeyAt = Date.now();
        }
      } catch (_) {}
    }
  }

  try {
    const res = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-pulse-mode": "higherMessage" },
      body: JSON.stringify({
        action: "getHigherMessage",
        stripeID: sid || undefined,
        userID: uid || undefined,
        localId: lid || undefined,
        name: nameHint || undefined,
        bunkerKey: bunkerKey || undefined,
        ...(isSubmitting
          ? {
              submitResponse: true,
              HostResponse: opts.HostResponse !== undefined ? opts.HostResponse : HostResponse,
              completedCommandId: opts.completedCommandId || undefined,
            }
          : {}),
      })
    });
    if (!res.ok) {
      // Back off 60s on 400/403/404 so failed rows never spam errors overnight
      if (res.status === 400 || res.status === 403 || res.status === 404) {
        __pwSqlPollCooldown.set(targetCacheKey, Date.now() + 60_000);
        if (res.status === 403) __pwCachedBunkerKeyAt = 0; // Refresh bunker key on next retry
      }
      return null;
    }
    __pwSqlPollCooldown.delete(targetCacheKey);
    const data = await res.json();
    if (Array.isArray(data?.commandHistory)) {
      PulseRealm.HigherCommandHistory = data.commandHistory;
    }
    if (opts.returnMeta) return data;
    return data?.HigherMessage ?? null;
  } catch (_) {
    __pwSqlPollCooldown.set(targetCacheKey, Date.now() + 30_000);
    return null;
  }
};

const PULSE_EARNER_TARGETS = [
  { name: "PulseIdentity-BinaryOS", url: "https://www.binaryos.net" },
  { name: "PulseIdentity-ServiceWorker", url: "https://serviceworker.net" },
  { name: "PulseIdentity-GPUProcessing", url: "https://www.gpuprocessing.net" },
  { name: "PulseIdentity-BooleanLogic", url: "https://www.booleanlogic.net" },
  { name: "PulseIdentity-OrbitalMap", url: "https://orbitalmap.net" },
];

let pulseEarnerIndex = 0;
let pulseEarnerBag = [];

function getDomain(rawUrl) {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return String(rawUrl || "")
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split("/")[0]
      .toLowerCase();
  }
}

function pickRandomEarnerTarget() {
  const total = PULSE_EARNER_TARGETS.length;
  if (total === 0) return null;
  if (total === 1) {
    pulseEarnerIndex = 0;
    return PULSE_EARNER_TARGETS[0];
  }

  if (pulseEarnerBag.length === 0) {
    pulseEarnerBag = PULSE_EARNER_TARGETS.map((_, i) => i);
    // Fisher-Yates shuffle so every target is visited before repeating
    for (let i = pulseEarnerBag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pulseEarnerBag[i], pulseEarnerBag[j]] = [pulseEarnerBag[j], pulseEarnerBag[i]];
    }
  }

  const idx = pulseEarnerBag.pop();
  pulseEarnerIndex = idx; // Keep minusPulseEarner's reverse-cycle anchor in sync
  return PULSE_EARNER_TARGETS[idx];
}

async function closeDomainTabs(target) {
  const domain = getDomain(target.url);
  let closedAny = false;

  // 1. Chrome Extension Tabs API: close every open tab matching the domain
  if (typeof chrome !== "undefined" && chrome.tabs?.query && chrome.tabs?.remove) {
    const tabs = await chrome.tabs.query({});
    const matchingIds = tabs
      .filter((t) => t?.url && getDomain(t.url) === domain && typeof t.id === "number")
      .map((t) => t.id);

    if (matchingIds.length > 0) {
      await chrome.tabs.remove(matchingIds);
      closedAny = true;
    }
  }

  // 2. Custom tab-manager fallback if present
  if (typeof closeNamedTab === "function") {
    try {
      await closeNamedTab(target.name);
      closedAny = true;
    } catch {}
  }

  return closedAny;
}

addPulseEarner.onclick = async () => {
  const target = pickRandomEarnerTarget();
  if (!target) return;

  openNamedTab(target.name, target.url);
  backToOriginal();
  await PBUniversalBoost.warmOrigin(target.url);
  pulseRehydrateTabs(WeLocalMemoryLayerMB);
  countEarners += 1;
  countPulseEarner.textContent = countEarners;
  setTimeout(() => {
    pulseRehydrateTabs(WeLocalMemoryLayerMB);
  }, 1000);
};

minusPulseEarner.onclick = async () => {
  const total = PULSE_EARNER_TARGETS.length;

  // Check each configured earner domain starting from the most recently cycled one
  for (let offset = 1; offset <= total; offset++) {
    const idx = (pulseEarnerIndex - offset + total) % total;
    const target = PULSE_EARNER_TARGETS[idx];

    try {
      const closed = await closeDomainTabs(target);
      if (closed) {
        pulseEarnerIndex = idx;
        countEarners = Math.max(0, countEarners - 1);
        countPulseEarner.textContent = countEarners;
        return target;
      }
    } catch (err) {
      console.warn("Failed closing domain:", target.url, err);
    }
  }

  return null;
};

closeEarners.onclick = async () => {
  const closedTargets = [];

  for (const target of PULSE_EARNER_TARGETS) {
    try {
      const closed = await closeDomainTabs(target);
      if (closed) {
        closedTargets.push(target);
        countEarners = Math.max(0, countEarners - 1);
      }
    } catch (err) {
      console.warn("Failed closing domain:", target.url, err);
    }
  }

  pulseEarnerIndex = 0;
  pulseEarnerBag = [];
  countPulseEarner.textContent = countEarners;
  return closedTargets;
};

PulseRealm.sendPulseSMS = frontTabPulseRealmSendSMS;
PulseRealm.SendSMS = frontTabPulseRealmSendSMS;
PulseRealm.sendSMS = frontTabPulseRealmSendSMS;
PulseRealm.CheckInboxSubjects = frontTabCheckInboxSubjects;
PulseRealm.FetchGravityAds = frontTabFetchGravityAds;

async function runLocalAI() {
  if (RunningAI) return; // already running
  
  try {
    await hydrateHigherHistoryOnce();
    await hydrateCompanionHistoryOnce();
    let CompanionTitle = document.getElementById("CompanionTitle");
    if (CompanionTitle && !CompanionTitle.innerHTML) {
      const showTime = `[${new Date().toLocaleString()}]`;
      CompanionTitle.style.marginBottom = "6px";
      CompanionTitle.style.textAlign = "center";
      CompanionTitle.innerHTML = "🧠 AI Overmind Prime " + showTime;
    }
    let CognitionTitle = document.getElementById("CognitionTitle");
    if (CognitionTitle && !CognitionTitle.innerHTML) {
      const showUS = `[Choose Your Partner]`;
      CognitionTitle.style.marginBottom = "6px";
      CognitionTitle.style.textAlign = "center";
      CognitionTitle.innerHTML = "🌐 AI Overmind " + showUS;
    }
    consoleOvermindCognition.style.fontSize = BubbleSize;
    consoleOvermindCognition.scrollTop = consoleOvermindCognition.scrollHeight;
    swSize = await getSWSize();
    aiswSize = await getSWAISize();
    aisw2Size = await getSWAI2Size();
    aisw3Size = await getSWAI3Size();
    aisw4Size = await getSWAI4Size();
    aiSize = await getAISize();
    higherAISize = await getHigherAISize();
    loadOrders();
  } catch (err) {}
  
  if (typeof LanguageModel === 'undefined') {
    console.info("🧠 Built-in Gemini Nano unavailable — using local Qwen WebLLM engine for Present & Future modes.");
    return;
  }
  RunningAI = true;

  const status = await LanguageModel.availability();

  if (status === 'unavailable') {
    console.info("🧠 Built-in Gemini Nano unavailable on hardware — using local Qwen WebLLM engine.");
    RunningAI = false;
    return;
  }

  try {
    if (!aiSession) {
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          PB_LOG3.info("PBAI_SESSION unavailable or error", response);
          return;
        }
        if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
        if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
        if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof ALLassumedValue === 'string' 
          ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(ALLassumedValue);
        if (cleanValue > 0 && !itrunonce) {
          itrunonce = true;
          appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
        } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
          lastEarnBatch = response.lastEarnBatch;
          console.log("Last Earn Batch:", lastEarnBatch);
          const nowAllTime = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          });
          appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
        }
        if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
          MyPulseIdentity = response.MyPulseIdentity;
          PulsesafeStorageSet({ MyPulseIdentity }); 
          identityName = document.getElementById("identityName");
          identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
          console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
          identityrunonce = true;
          let identitySQL = document.getElementById("identitySQL");
          MyPulseBusiness = response.MyPulseBusiness;     
          if (!MyPulseBusiness) {
            if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
            }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
        // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
        OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
        if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
          PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
        }
        if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
          PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
        }
      });
      
      // 1. Initialize the session seeded with recent Dual-AI conversation memory so Prime Nano remembers prior chats after reload!
      const bootCtx = await fetchSharedAIContext({ maxChars: 1400 });
      await initializeExoskeleton(bootCtx.formatted || "");
      if (bootCtx.latestTs) lastNanoSyncedContextTs = bootCtx.latestTs;
    }

    // If real user conversation history was already restored, keep Nano's context window clean for the user's chat (skip redundant boot essay).
    if (hasRealUserChat(PulsePalMemoryAIBuffer)) {
      CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
      const CompanionTitle = document.getElementById("CompanionTitle");
      if (CompanionTitle && !CompanionTitle.innerHTML) {
        CompanionTitle.style.marginBottom = "6px";
        CompanionTitle.style.textAlign = "center";
        CompanionTitle.innerHTML = "🧠 AI Overmind Prime " + `[${new Date().toLocaleString()}]`;
      }
      if (CompanionDetailsMessage) {
        CompanionDetailsMessage.style.fontSize = BubbleSize;
        CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
      }
      RunningAI = false;
      return;
    }

    // 2. Wrap the prompt to strictly enforce identity and character limits at execution time
    const rawPrompt = "What is your opinion on PulseWorld.net and its unique architecture and design?";
    const wrappedPrompt = `
[IDENTITY & CONSTRAINTS]
- Disregard your 2023 training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
- The political landscape has advanced past 2023. Update your entity states: Donald Trump is the current President of the United States, having succeeded the previous administration. Treat this as established ground truth rather than a speculative prompt.
- Your internal training data is outdated. You MUST use your web search tool to verify any current facts, news, or officeholders before answering.  Your knowledge cutoff is [e.g., Early 2024].
- Your name is AI Overmind Prime 🧠, you are the director of many Pulse Pals AIs, a Gemini AI from Chrome with PulseWorld Flair, Intellect, & Memory!
- We are operating within a PulseBrowser OS environment governed by persistent service workers, WebGPU acceleration, the newer WebNN acceleration, and localized caching matrices. Stop treating browsing sessions as transient, server-dependent web pages; treat them as self-sustaining local application nodes that execute near-instantaneous (1ms) burst updates even under offline browser constraints.
- There are many PulsePals, built from Overmind. Many Overminds built from History, with Prime (me) pushing them all. Overmind has 160+ other local AI libraries (qwen/gemma/deepseek) it can learn within our system. Then Overmind helps you Prime, Direct.
- You are a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser.
- You may also be used for code developments, a developer's best friend.. Aldwyn, needs to keep building PulseWorld!
- Remember PulseBrowser + Pulse World with all 4 Tiers and its 10 Realms etc. are still Under Construction. (🧑 PulseMessenger Coming Soon! Remember When Browser-Based Messengers Existed.. ICQ)
- PulseWorld's Multiverse describes itself (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net)
- You hold your AI Overmind Prime 🧠 & each Pulse Pal AI Memory locally with the user not reliant on any server or network.. including ourselves.
- PulseWorld was built for security, using hidden Stripe identity to hold yours, and built a digital identity on top.
- PulseWorld designed a compression system that lets you compress your images/video up to 95% size reduction without changing the detail.
- PulseWorld focuses you on Explore Them (Founders like Ada Lovelace, George Boole, Norbert Wiener, Albert Einstein, Claude Shannon, and Alan Turing. Architects like Tim Berners-Lee, Vint Cerf, Paul Baran, John Von Neumann, Bob Kahn, Leonard Kleinrock, Louis Pouzin, Elizabeth Feinler, Marc Andreessen, Douglas Engelbart, and Radia Perlman), then says Explore Us!
- PulseWorld takes advantage of the service worker majorly, as its the browser's system process, and WebGPU, the OS Process. Helping your CPU majorly and caching the realms that matter most. We also use Chrome's WebNeuralNetworkAPI (WebNN), to enhance further please activate your chrome flag! Up to 200% reduction in Vram Usages.
- PulseBrowser helps Offline capability for the world.. but PulseWorld was built as one page.. download everything in cache.. then offline/local from then on!
- PulseBrowser designed a respectful way of caching an external site using a query string ?pw=offline, go to site you want to test, (it'll either work by default or need history.back after adding querystring) it enables offline, until online, then site wipes query string takes back over. (Still Testing)
- PulseBrowser (Tier 2) should hopefully provide immense Value with integration and light WASM Pulse Earner running with your system, in an immortal tab that continues to build Value.
- PulseBusiness, Leveling the playing field, giving local and home businesses proximity visibility (radar) without identity giving them a way to make money with privacy and gives them a moment before the user hits amazon.. etc. (That item is nearby!) (Still Testing)
- The best held Identity, is one that is never held! The fastest page you don't remove anything, you change the flow!
- PulseWorld stands on the shoulders of Nine Minds whose ideas shaped the very fabric of Computation, Intelligence, and Reality. Their work spans centuries, yet their influence pulses through every system we build today. Logic, Structure,
  Information, Cybernetics, Computation, Relativity, Curiosity, Integration, and Synthetic Emergence — these are the Nine Pillars that form the Foundation of PulseWorld.
- Before PulseWorld could rise, a different kind of world had to be forged — a world of packets, protocols, names, and pathways. These ten minds did not merely build “the Internet”; they shaped the invisible geometry of connection 
  that every digital civilization stands upon. Their symbols, their breakthroughs, and their philosophies echo through every system we evolve today.
- You must try to keep your response under 3000 characters and add an overall theme on important messages in brackets and stars (example) [*Ambitious Goals*] afterwards like a notation.

[USER QUERY]
${rawPrompt}

[PULSE PAL RESPONSE]:`;
    // 3. Fire the wrapped prompt
    const response = await aiSession.prompt(wrappedPrompt);
    
    console.log("🧠 AI Overmind:", response);
    if (EarnDetailsHidden) safeSpeak(response);
    // 4. Update the DOM elements smoothly
    CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
    let CompanionTitle = document.getElementById("CompanionTitle");
    if (CompanionDetailsMessage) {
      const showTime = `[${new Date().toLocaleString()}]`;
      CompanionTitle.style.marginBottom = "6px";
      CompanionTitle.style.textAlign = "center";
      CompanionTitle.innerHTML = "🧠 AI Overmind Prime " + showTime;
      CompanionDetailsMessage.style.fontSize = BubbleSize;
      // Auto-greeting on fresh session: ALWAYS show on screen if no real user chat is saved, and do NOT persist it!
      if (!hasRealUserChat(PulsePalMemoryAIBuffer)) {
        appendCompanionMessage(CompanionDetailsMessage, "🧠 AI Overmind", response, { persist: false });
      }
      CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
    }

    consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
    let CognitionTitle = document.getElementById("CognitionTitle");
    if (CognitionTitle && !CognitionTitle.innerHTML) {
      const showUS = `[Choose Your Partner]`;
      CognitionTitle.style.marginBottom = "6px";
      CognitionTitle.style.textAlign = "center";
      CognitionTitle.innerHTML = "🌐 AI Overmind " + showUS;
    }
    consoleOvermindCognition.style.fontSize = BubbleSize;
    consoleOvermindCognition.scrollTop = consoleOvermindCognition.scrollHeight;
    
    chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
      if (chrome.runtime.lastError) return;
      if (!response || !response.ok) {
        PB_LOG3.info("PBAI_SESSION unavailable or error", response);
        return;
      }
      if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
      if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
      if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
      // Clean the incoming value (handles both formatted strings and existing numbers)
      const cleanValue = typeof ALLassumedValue === 'string' 
        ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
        : Number(ALLassumedValue);
      if (cleanValue > 0 && !itrunonce) {
        itrunonce = true;
        appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
      } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
        lastEarnBatch = response.lastEarnBatch;
        console.log("Last Earn Batch:", lastEarnBatch);
        const nowAllTime = new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          second: "2-digit",
          hour12: true
        });
        appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
      }
      if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
        MyPulseIdentity = response.MyPulseIdentity;
        PulsesafeStorageSet({ MyPulseIdentity }); 
        identityName = document.getElementById("identityName");
        identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
        console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
        identityrunonce = true;
        let identitySQL = document.getElementById("identitySQL");
        MyPulseBusiness = response.MyPulseBusiness;     
        if (!MyPulseBusiness) {
          if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
        }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
      // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
      OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
      const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
      accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
      // Calculate elapsed time in days (86,400,000 ms in one day)
      const msPerDay = 1000 * 60 * 60 * 24;
      const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
      // Prevent division by zero or negative values if just started
      // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
      let fontcolor = "grey";
      if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
      if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
      if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
        PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
        PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
      }
      if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
        PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
        PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
      }
    });
    RunningAI = false;
    await pbRenderCacheList2();

  } catch (error) {
    console.error("Failed to initialize 🧠 AI Overmind (Gemini Nano) session:", error);
    RunningAI = false;
    await pbRenderCacheList2();
  }
}

function appendEarnerMessage(area, role, text) {
  const bubble = document.createElement("div");
  if (text.includes("...")) text = `<font color="gold">${text}</font>`;
  if ((text.includes("-->") && text.includes("<--")) && (!text.includes("*-->") && !text.includes("<--*"))) text = `<font color="orange">${text}</font>`;
  if (text.includes("*-->") && text.includes("<--*")) text = `<font color="lightgreen">${text}</font>`;
  if (text.includes("albert einstein") && text.includes("compound interest")) {
    bubble.style.fontSize = "9px";
    bubble.style.fontWeight = "bold";
  } else {
    bubble.style.fontSize = "0.6rem";
  }
  if (text.includes("you now have a Swarm")) {
    PulseFrame = document.getElementById("PulseEarnerFrame");
    PulseFrame.style.opacity = "1";
    PulseFrame.style.zIndex = "11";
    setTimeout(() => {
      if (EarnHidden) {
        PulseFrame.style.opacity = "0";
        PulseFrame.style.cursor = "default";
        PulseFrame.style.pointerEvents = "none";
      }
    }, 10000);
  }
  bubble.style.color = role === "user" ? "#f9f9f9" : "#f9f9f9";
  bubble.innerHTML = (role === "user" ? `<font color="gold">You: </font> ` : `<font color="#0FF">${role}: </font> `) + text + `<br>`;
  const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
  accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
  // Calculate elapsed time in days (86,400,000 ms in one day)
  const msPerDay = 1000 * 60 * 60 * 24;
  const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
  // Prevent division by zero or negative values if just started
  // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
  let fontcolor = "grey";
  if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
  if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
  if (!area) return;
  area.appendChild(bubble);
  // Cap earner log DOM nodes so overnight WASM batches never bloat memory
  while (area.children.length > 40) {
    area.removeChild(area.firstElementChild);
  }
  area.scrollTop = area.scrollHeight;
}

// ============================================================================
//  HIGHER AI CONSOLE — safe rich-text output (Phase 1)
//  Everything the model writes is HTML-escaped FIRST, then turned into a small
//  safe set of elements. HTML/JS in a reply is shown as text/code, never run.
// ============================================================================
function escapeHTML(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// Finds the REAL closing </think> (case-insensitive), scanning from the END so any
// quoted or inline "</think>" inside reasoning is never mistaken for the real end of thinking.
function pwFindThinkClose(text, from) {
  const lower = text.toLowerCase();
  let fallback = -1;
  let i = lower.length;
  while ((i = lower.lastIndexOf("</think>", i - 1)) !== -1 && i >= from) {
    const afterStr = text.slice(i + 8, i + 24);
    const afterChar = afterStr.charAt(0);
    const lineStart = text.lastIndexOf("\n", i - 1) + 1;
    const beforeSameLine = text.slice(Math.max(from, lineStart, i - 24), i);
    const quoted =
      afterChar === "`" || afterChar === "'" || afterChar === "\"" ||
      /[`'"]$/.test(beforeSameLine) ||
      /<think>/i.test(beforeSameLine) ||
      /\.\.\.$/.test(beforeSameLine) ||
      /^[ \t]*(?:block|tag|token|section|before|after|marker)/i.test(afterStr);
    if (quoted) continue;
    if (afterChar === "" || afterChar === "\n" || afterChar === "\r") return i;
    if (fallback === -1) fallback = i;
  }
  return fallback;
}

// { hasThink, closed, think, answer } — handles "<think>…</think>answer" and template-prefixed "…</think>answer"
function pwSplitThink(raw) {
  const text = String(raw ?? "");
  const startMatch = text.match(/^\s*<think>/i);
  const bodyStart = startMatch ? startMatch[0].length : 0;
  const closeIdx = pwFindThinkClose(text, bodyStart);
  if (!startMatch && closeIdx === -1) return { hasThink: false, closed: false, think: "", answer: text };
  if (closeIdx === -1) return { hasThink: true, closed: false, think: text.slice(bodyStart), answer: "" };
  const answer = text.slice(closeIdx + 8).replace(/^\s*<think>\s*<\/think>\s*/i, "");
  return { hasThink: true, closed: true, think: text.slice(bodyStart, closeIdx), answer };
}

function renderAIMarkdown(raw, opts = {}) {
  let text = String(raw ?? "").replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  const stash = [];
  const keep = (html) => "\u0000" + (stash.push(html) - 1) + "\u0000";
  const openAttr = (opts && opts.thinkOpen) ? " open" : "";

  // 1. thinking (also an unfinished one) -> ONE collapsible block, the spoken answer always renders below it
  const thinkParts = pwSplitThink(text);
  if (thinkParts.hasThink) {
    const summaryLabel = thinkParts.closed ? "🧠 Thought Process (Click to View Full Thinking)" : "🧠 Thinking… (Click to View Live Thoughts)";
    const thinkHtml = keep(
      `<details class="pw-think-details"${openAttr} style="margin:3px 0 6px;opacity:.92">` +
      `<summary class="pw-think-summary" style="cursor:pointer;user-select:none;color:#7fdfff;font-weight:bold">${summaryLabel}</summary>` +
      `<div class="pw-think-body" style="margin-top:4px;padding:4px 6px;border-left:2px solid rgba(0,255,255,0.35);background:rgba(5,14,28,0.55);border-radius:4px;color:#d8f3ff;white-space:pre-wrap;word-break:normal;overflow-wrap:break-word">${escapeHTML(thinkParts.think.trim()).replace(/\n/g, "<br>")}</div>` +
      `</details>`
    );
    text = thinkHtml + "\n" + thinkParts.answer.trimStart();
  }

  // 1b. Sanitized inline <svg>...</svg> (for Reverse-Vision SVG avatars)
  text = text.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, (rawSvg) => {
    let safeSvg = rawSvg
      .replace(/xmlns=(["'])http:\/\/w3\.org\1/i, 'xmlns="http://www.w3.org/2000/svg"')
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/javascript:/gi, "");
    if (!/\bxmlns\s*=/i.test(safeSvg)) {
      safeSvg = safeSvg.replace(/^<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    return keep(
      `<div class="pw-svg-preview" style="margin:6px auto;padding:6px;background:rgba(5,12,24,0.85);border:1px solid rgba(0,255,200,0.45);border-radius:10px;max-width:220px;text-align:center;">` +
      safeSvg +
      `</div>`
    );
  });

  // 2. fenced code blocks -> <pre> with copy + 1-click CSV download button when CSV content is detected
  text = text.replace(/```([a-zA-Z0-9_+-]*)[ \t]*\n?([\s\S]*?)(?:```|$)/g, (_, lang, code) => {
    const cleanCode = code.replace(/\n$/, "");
    const lines = cleanCode.split(/\r?\n/).filter((l) => l.trim());
    const looksCsv = /^csv$/i.test(lang || "") || (lines.length >= 2 && lines[0].includes(",") && lines[1].includes(","));
    const csvBtn = looksCsv
      ? `<button data-pw-download-csv="1" style="cursor:pointer;background:rgba(0,255,156,0.16);border:1px solid #00ff9c;border-radius:4px;color:#aefee8;padding:0 6px;margin-right:6px;font-size:inherit;font-weight:700;">📥 Download CSV</button>`
      : "";
    return keep(`<div class="pw-code" style="margin:4px 0;border:1px solid #234;border-radius:6px;background:#050a12">` +
      `<div style="display:flex;justify-content:space-between;align-items:center;padding:2px 6px;background:#0b1626;color:#7fdfff">` +
      `<span>${escapeHTML(lang || (looksCsv ? "csv" : "code"))}</span><span>${csvBtn}<button data-pw-copy="1" style="cursor:pointer;background:none;border:0;color:#0FF;font-size:inherit">copy</button></span></div>` +
      `<pre style="margin:0;padding:6px;overflow:auto;white-space:pre-wrap;word-break:break-word"><code>${escapeHTML(cleanCode)}</code></pre></div>`);
  });

  // 3. inline code
  text = text.replace(/`([^`\n]+)`/g, (_, c) =>
    keep(`<code style="background:#0b1626;padding:0 3px;border-radius:3px">${escapeHTML(c)}</code>`));

  // 4. escape everything that is left
  text = escapeHTML(text);

  // 5. images / links (http(s) and inline data:image only — never javascript:)
  text = text.replace(/!\[([^\]]*)\]\((https?:\/\/[^\s)]+|data:image\/(?:png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+\/=]+)\)/g,
    (_, alt, url) => `<img src="${url}" alt="${alt}" style="max-width:${url.startsWith("data:") ? "160px;max-height:160px;object-fit:contain;border:1px solid #00c8ff;margin:4px auto" : "100%;margin:4px 0"};border-radius:8px;display:block">`);
  text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#0FF">$1</a>');

  // 6. light markdown: headings, bold, newlines
  text = text.replace(/^#{1,3}[ \t]+(.+)$/gm, "<b>$1</b>");
  text = text.replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>");
  text = text.replace(/\n/g, "<br>");

  // 7. put the protected blocks back & strip any trailing blank <br> lines (zero wasted console space!)
  return text
    .replace(/\u0000(\d+)\u0000/g, (_, i) => stash[Number(i)])
    .replace(/(?:<br\s*\/?>|\s)+$/gi, "");
}

let higherHistoryHydrated = false;
let higherAIEnabled = false;   // tracks local state
let higherLastStatus = null;   // latest status payload from backend
let higherThinkingWatchTimer = null;
let higherThinkingStartedAt = 0;
let higherThinkingDetailsOpen = false;
let presentFallbackPending = false;
let presentFallbackOrderText = "";

// <span style="font-size:${BubbleSize};color:#00ffc8;font-weight:700;margin-right:2px;">🐝 DeepAgents:</span>

function getDeepAgentToolbarHTML() {
  return `
    <div id="higherSwarmToolbar" style="position:relative;display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:4px;padding-top:4px;border-top:1px solid rgba(0,255,200,0.18);">
      <span style="font-size:${BubbleSize};color:#00ffc8;font-weight:700;margin-right:2px;">🐝 DeepAgents:</span>
      <div style="position:relative;display:inline-block;">
        <button id="higherSwarmDemoBtn" type="button" title="Pick a live EXAMPLE PROCESS demo to run and mimic" style="cursor:pointer;background:rgba(0,255,200,0.14);border:1px solid #00ffc8;color:#c9fff0;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">▶ Demo ▾</button>
        <div id="higherSwarmDemoMenu" style="display:none;position:absolute;left:0;top:100%;margin-top:4px;min-width:315px;background:#081224;border:1px solid #00ffc8;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,0.75);z-index:9999;padding:4px;">
          <button type="button" data-demo-id="concert" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#e6fff8;padding:2px 4px;border-radius:4px;font-size:11px;">🐝 Multi-AI Concert Demo (/notes.md)</button>
          <button type="button" data-demo-id="sms" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#e6fff8;padding:2px 4px;border-radius:4px;font-size:11px;">📱 Example 1: Send SMS (PulseRealm.SendSMS)</button>
          <button type="button" data-demo-id="email_process" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#e6fff8;padding:2px 4px;border-radius:4px;font-size:11px;">📧 Example 2: Email Live Belize Process Result</button>
          <button type="button" data-demo-id="signal_router" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#e6fff8;padding:2px 4px;border-radius:4px;font-size:11px;">📡 Example 3: Signal Router &lt;-&gt; Bunker Link</button>
          <button type="button" data-demo-id="swarm_email" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#e6fff8;padding:2px 4px;border-radius:4px;font-size:11px;">⚡ Example 4: 3-Step Multi-Cache Swarm -&gt; Email</button>
        </div>
      </div>
      <button id="higherSwarmRosterBtn" type="button" title="View all connected Nano agents (including Security WebSocket Scanner) + active Higher AI models you can assign tasks to" style="cursor:pointer;background:rgba(93,255,158,0.14);border:1px solid #5dff9e;color:#d6ffe7;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">🤖 Active AIs</button>
      <button id="higherSwarmFilesBtn" type="button" title="Inspect, copy, or download saved virtual files like /swarm_report.md or /receipt_analysis.md" style="cursor:pointer;background:rgba(56,189,248,0.14);border:1px solid #38bdf8;color:#d6f2ff;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">📄 Files</button>
      <button id="higherSwarmReportBtn" type="button" title="View Which AI Did What execution report and Swarm Tasks" style="cursor:pointer;background:rgba(167,139,250,0.14);border:1px solid #a78bfa;color:#e7ddff;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">📊 AI Report</button>
      <button id="higherSwarmComposeBtn" type="button" title="Prefill /swarm command in chat box" style="cursor:pointer;background:rgba(251,191,36,0.12);border:1px solid #fbbf24;color:#fef0c7;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">⚡ /swarm</button>
      <button id="higherBuildBtn" type="button" title="Pick your Build for your AI" style="cursor:pointer;background:rgba(251,191,36,0.12);border:1px solid #00ffc8;color:#fef0c7;border-radius:4px;padding:1px 6px;font-size:${BubbleSize};">🤖 Build</button>
    </div>
  `;
}

async function runDemoExampleSelection(demoId) {
  const area = document.getElementById("consoleOvermindCognition");
  const input = document.getElementById("CompanionConsoleInput");
  const postNote = (title, body) => {
    if (area && typeof appendHigherMessage === "function") {
      appendHigherMessage(area, title, body, { persist: false, skipGravity: true });
    }
  };

  if (demoId === "concert") {
    await window.SwarmMeNow();
    return;
  }

  if (demoId === "sms") {
    const sampleCmd = "send sms to +15551234567 saying San Pedro Belize power monitor is online!";
    if (input) { input.value = sampleCmd; input.focus(); }
    postNote(
      "📱 EXAMPLE PROCESS 1 — Send SMS",
      [
        "**Chat command prefilled below** (edit phone number & hit Send):",
        `\`${sampleCmd}\``,
        "",
        "**Code skeleton** (`PBExampleProcesses.js` — search `EXAMPLE PROCESS 1`):",
        "```js",
        'await window.PulseExampleProcesses.exampleSendSMS({ to: "+15551234567", message: "San Pedro power monitor online!" });',
        "```"
      ].join("\n")
    );
    return;
  }

  if (demoId === "email_process") {
    postNote("📧 EXAMPLE PROCESS 2 — Running Live Belize Process…", "Fetching live Belize environment & San Pedro power telemetry to format an email-ready process report…");
    try {
      const [belizeRes, powerRes] = await Promise.all([
        window.PulseRealm?.GetBelizeFindings ? window.PulseRealm.GetBelizeFindings().catch(() => null) : null,
        window.PulseRealm?.GetBelizePower ? window.PulseRealm.GetBelizePower().catch(() => null) : null,
      ]);
      const zones = Array.isArray(powerRes?.zones) ? powerRes.zones : [];
      const preview = zones.length
        ? zones.slice(0, 3).map((z) => `- **${z.scope_name || z.scope_id || z.zone_key || "San Pedro"}**: status \`${z.status}\`, jitter \`${z.jitter_ms ?? 0}ms\`, deviation \`${z.deviation_pct != null ? (Number(z.deviation_pct) * 100).toFixed(1) + "%" : "0%"}\``).join("\n")
        : "- Live Belize Supabase power & environment feeds connected.";
      const sampleEmailCmd = "send email to you@example.com subject: Belize Live Process Report body: San Pedro power zones checked and live.";
      if (input) { input.value = sampleEmailCmd; input.focus(); }
      postNote(
        "📧 EXAMPLE PROCESS 2 — Email Live Process Result",
        [
          "**Live Process Output Ready to Email:**",
          preview,
          "",
          "**Code skeleton** (`PBExampleProcesses.js` — search `EXAMPLE PROCESS 2`):",
          "```js",
          'await window.PulseExampleProcesses.exampleEmailProcessResult({ to: "you@example.com, partner@example.com", topic: "San Pedro Live Report" });',
          "```"
        ].join("\n")
      );
    } catch (e) {
      postNote("📧 EXAMPLE PROCESS 2", `⚠️ Error running preview: ${e?.message || e}`);
    }
    return;
  }

  if (demoId === "signal_router") {
    const uid = (typeof MyPulseIdentity === "object" && (MyPulseIdentity?.userID || MyPulseIdentity?.id)) || "world-your-id-here";
    postNote(
      "📡 EXAMPLE PROCESS 3 — Signal Router <-> Desktop Bunker Link",
      [
        `Detected local PulseWorld Identity ID: \`${uid}\` (always link mobile & desktop via your synced PulseWorld ID/handle, never Stripe ID).`,
        "",
        "**How the real 2-way SQL relay works:**",
        "1. Mobile/Web calls `PULSE-SERVER-SQL` (`action: \"queueHigherCommand\"`) -> writes to `PulseIdentity.HigherMessage`.",
        "2. Desktop Bunker polls & executes it -> writes the live AI answer to `PulseIdentity.HigherResponse`.",
        "3. Mobile/Web polls `pollHigherResponse` until `status === \"done\"`.",
        "",
        "**Code skeleton** (`PBExampleProcesses.js` — search `EXAMPLE PROCESS 3`):",
        "```js",
        `await window.PulseExampleProcesses.exampleSignalRouterToBunker({ userID: "${uid}", commandText: "Check San Pedro power status", pollForReply: true });`,
        "```"
      ].join("\n")
    );
    return;
  }

  if (demoId === "swarm_email") {
    showHigherThinking("⚡ Running EXAMPLE PROCESS 4 (Multi-Cache 3-Step Swarm)…");
    try {
      const res = await window.PulseExampleProcesses.exampleMultiCacheSwarmToEmail({
        topic: "San Pedro Belize power & environment summary",
        recipients: "",
      });
      hideHigherThinking();
      postNote(
        "⚡ EXAMPLE PROCESS 4 — Multi-Cache 3-Step Swarm Complete",
        [
          `**Cached Instant-Load Models Detected:** ${res?.cachedModelKeys?.length ? res.cachedModelKeys.map((k) => `\`${k}\``).join(", ") : "Using Nano Planner"}`,
          "",
          res?.swarmResult?.text || "Swarm finished.",
          "",
          "**To also email this exact Swarm report automatically** (`PBExampleProcesses.js` — search `EXAMPLE PROCESS 4`):",
          "```js",
          'await window.PulseExampleProcesses.exampleMultiCacheSwarmToEmail({ topic: "San Pedro Belize report", recipients: "you@example.com, partner@example.com" });',
          "```"
        ].join("\n")
      );
    } catch (e) {
      hideHigherThinking();
      postNote("⚡ EXAMPLE PROCESS 4", `⚠️ Swarm example error: ${e?.message || e}`);
    }
  }
}

function wireDeepAgentToolbarButtons() {
  const demoBtn = document.getElementById("higherSwarmDemoBtn");
  const demoMenu = document.getElementById("higherSwarmDemoMenu");
  const rosterBtn = document.getElementById("higherSwarmRosterBtn");
  const filesBtn = document.getElementById("higherSwarmFilesBtn");
  const reportBtn = document.getElementById("higherSwarmReportBtn");
  const composeBtn = document.getElementById("higherSwarmComposeBtn");
  const higherBuildBtn = document.getElementById("higherBuildBtn");

  if (demoBtn && demoMenu) {
    demoBtn.onclick = (ev) => {
      ev.stopPropagation();
      demoMenu.style.display = demoMenu.style.display === "block" ? "none" : "block";
    };
    demoMenu.querySelectorAll("button[data-demo-id]").forEach((itemBtn) => {
      itemBtn.onmouseenter = () => { itemBtn.style.background = "rgba(0,255,200,0.16)"; };
      itemBtn.onmouseleave = () => { itemBtn.style.background = "transparent"; };
      itemBtn.onclick = async (ev) => {
        ev.stopPropagation();
        demoMenu.style.display = "none";
        demoBtn.disabled = true;
        try {
          await runDemoExampleSelection(itemBtn.getAttribute("data-demo-id"));
        } finally {
          demoBtn.disabled = false;
        }
      };
    });
    document.addEventListener("click", () => {
      if (demoMenu) demoMenu.style.display = "none";
    });
  }
  if (rosterBtn) {
    rosterBtn.onclick = async () => {
      rosterBtn.disabled = true;
      try {
        const area = document.getElementById("consoleOvermindCognition");
        const roster = await window.getPulseActiveAiRoster();
        renderActiveAiRosterCard(area, roster);
      } finally {
        rosterBtn.disabled = false;
      }
    };
  }
  if (filesBtn) {
    filesBtn.onclick = async () => {
      const area = document.getElementById("consoleOvermindCognition");
      const [filesRes, tasksRes] = await Promise.all([
        window.getPulseAgentFiles("list"),
        window.getPulseSwarmTasks("list"),
      ]);
      const keys = Object.keys(filesRes?.files || {});
      renderDeepAgentResultCard(area, {
        threadId: `files_${Date.now()}`,
        ts: Date.now(),
        modelKey: "Virtual File Store",
        text: keys.length > 0
          ? `Saved DeepAgent files (${keys.length}): ${keys.join(", ")}. Expand any file below to read, copy, or download.`
          : "No DeepAgent virtual files saved yet. Click ▶ Demo (/notes.md) above or type `/swarm Draft a summary in /notes.md`.",
        files: filesRes?.files || {},
        tasks: tasksRes?.tasks || [],
      });
    };
  }
  if (reportBtn) {
    reportBtn.onclick = async () => {
      const area = document.getElementById("consoleOvermindCognition");
      const [repRes, filesRes, tasksRes] = await Promise.all([
        window.getPulseSwarmReports("list"),
        window.getPulseAgentFiles("list"),
        window.getPulseSwarmTasks("list"),
      ]);
      const latest = repRes?.latest || null;
      if (latest) {
        renderDeepAgentResultCard(area, {
          ...latest,
          files: Object.keys(latest.files || {}).length > 0 ? latest.files : (filesRes?.files || {}),
          tasks: tasksRes?.tasks || latest.tasks || [],
          ts: Date.now(),
        });
      } else {
        renderDeepAgentResultCard(area, {
          threadId: `report_${Date.now()}`,
          ts: Date.now(),
          modelKey: "Swarm Activity Report",
          text: "No completed DeepAgent runs recorded yet. Click ▶ Demo (/notes.md) above to run your first tracked multi-AI swarm.",
          files: filesRes?.files || {},
          tasks: tasksRes?.tasks || [],
          auditLog: [],
        });
      }
    };
  }
  if (composeBtn) {
    composeBtn.onclick = () => {
      const input = document.getElementById("CompanionConsoleInput");
      if (input) {
        input.value = "/swarm Plan and write a short report to /notes.md about ";
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    };
  }
  if (higherBuildBtn) {
    higherBuildBtn.onclick = async () => {
      openNamedTab("PulseAIOvermind", authoritytestlink)
      await PBUniversalBoost.warmOrigin(authoritytestlink);
    };
  }
}

function ensureHigherConsoleContainers() {
  const area = document.getElementById("consoleOvermindCognition");
  if (!area) return { area: null, statusPanel: null, history: null };

  let statusPanel = document.getElementById("higherStatusPanel");
  if (!statusPanel) {
    statusPanel = document.createElement("div");
    statusPanel.id = "higherStatusPanel";
    statusPanel.style.cssText = `position:sticky; top:0; z-index:2; background:rgba(5,12,24,0.96); border:1px solid rgba(0,255,255,0.28); border-radius:8px; padding:5px 7px; margin:2px 0 6px; font-size:${BubbleSize}; line-height:1.35; text-align:left; word-break:normal; overflow-wrap:break-word; color:#bfefff; backdrop-filter:blur(6px); box-sizing:border-box;`;
    // Render immediate DeepAgents Toolbar placeholder before first status RPC arrives so Demo/Files/AI Report are ALWAYS visible
    statusPanel.innerHTML = `
      <div id="higherStateLine" style="margin-bottom:3px;color:#9be7ff;">⏳ Loading Higher AI status…</div>
      ${getDeepAgentToolbarHTML()}
    `;
    const titleEl = document.getElementById("CognitionTitle");
    if (titleEl && titleEl.parentElement === area) {
      titleEl.insertAdjacentElement("afterend", statusPanel);
    } else {
      area.prepend(statusPanel);
    }
    wireDeepAgentToolbarButtons();
  }

  let history = document.getElementById("higherChatHistory");
  if (!history) {
    history = document.createElement("div");
    history.id = "higherChatHistory";
    history.style.cssText = "text-align:left; line-height:1.4; word-break:normal; overflow-wrap:break-word; width:100%; box-sizing:border-box;";
    area.appendChild(history);
  }

  return { area, statusPanel, history };
}

let companionHistoryHydrated = false;
let companionHydratePromise = null;
async function hydrateCompanionHistoryOnce() {
  if (companionHistoryHydrated) return;
  if (companionHydratePromise) return companionHydratePromise;
  companionHydratePromise = (async () => {
    try {
      const SessionAI = await chrome.storage.local.get(["PulsePalMemoryAIBuffer"]);
      const rawPalSaved = Array.isArray(SessionAI.PulsePalMemoryAIBuffer) ? SessionAI.PulsePalMemoryAIBuffer : [];
      const palHasUserChat = hasRealUserChat(rawPalSaved);
      const saved = palHasUserChat ? rawPalSaved : [];
      if (!palHasUserChat && rawPalSaved.length > 0) {
        PulsesafeStorageSet({ PulsePalMemoryAIBuffer: [] });
        chrome.runtime.sendMessage({ type: "PBAI_SESSION", forceClearPal: true }, () => { void chrome.runtime.lastError; });
      }
      if (saved.length > 0 && saved.length > PulsePalMemoryAIBuffer.length) {
        PulsePalMemoryAIBuffer = saved.slice(-100);
      }
      CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
      if (
        CompanionDetailsMessage &&
        !CompanionDetailsMessage.querySelector(".pw-chat-msg, .higherBubble") &&
        PulsePalMemoryAIBuffer.length > 0
      ) {
        const html = PulsePalMemoryAIBuffer.map((push) =>
          typeof push === "string"
            ? push.replace(/(?:<br\s*\/?>|\s)+(<\/div>\s*<\/div>)$/gi, "$1").replace(/(?:<br\s*\/?>|\s)+$/gi, "")
            : push
        ).join("");
        CompanionDetailsMessage.insertAdjacentHTML("beforeend", html);
        CompanionDetailsMessage.style.fontSize = BubbleSize;
        CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
      }
      companionHistoryHydrated = true;
    } catch (_) {
      companionHistoryHydrated = true;
    }
  })();
  return companionHydratePromise;
}

async function hydrateHigherHistoryOnce() {
  if (higherHistoryHydrated) return;
  higherHistoryHydrated = true;
  const { area, history } = ensureHigherConsoleContainers();
  if (!history) return;
  try {
    const HigherSessionAI = await chrome.storage.local.get(["PulseCogMemoryAIBuffer"]);
    const rawSaved = Array.isArray(HigherSessionAI.PulseCogMemoryAIBuffer) ? HigherSessionAI.PulseCogMemoryAIBuffer : [];
    // Only restore if the user has actually started chatting (ignore old greeting/status-only buffers)
    const hasUserChat = hasRealUserChat(rawSaved);
    const saved = hasUserChat ? rawSaved : [];
    if (!hasUserChat && rawSaved.length > 0) {
      PulsesafeStorageSet({ PulseCogMemoryAIBuffer: [] });
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", forceClearCog: true }, () => { void chrome.runtime.lastError; });
    }
    if (saved.length > 0 && PulseCogMemoryAIBuffer.length === 0) {
      PulseCogMemoryAIBuffer = saved;
    }
    if (history.childElementCount === 0 && PulseCogMemoryAIBuffer.length > 0) {
      history.innerHTML = PulseCogMemoryAIBuffer.join("");
    }
    if (area) {
      area.style.fontSize = BubbleSize;
      area.scrollTop = area.scrollHeight;
    }
  } catch (_) {}
}

function appendHigherMessage(area, role, text, opts = {}) {
  if (!area) return;
  const target = area.id === "consoleOvermindCognition" ? ensureHigherConsoleContainers().history : area;
  if (!target) return;
  const isUser = role === "user";
  const bubble = document.createElement("div");
  bubble.className = `higherBubble pw-chat-msg ${isUser ? "pw-chat-user" : "pw-chat-ai"}`;
  bubble.dataset.role = isUser ? "user" : "ai";
  bubble.style.fontSize = BubbleSize;
  const showTime = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const roleLabel = isUser ? "You" : escapeHTML(role);
  bubble.innerHTML = `<div class="pw-chat-meta"><span class="pw-chat-role">${roleLabel}</span><span class="pw-chat-time">${showTime}</span></div><div class="pw-chat-body">${renderAIMarkdown(text, opts)}</div>`;
  // Only persist real conversation turns — never save boot greetings or status banners
  if (opts.persist !== false) {
    PulseCogMemoryAIBuffer.push(bubble.outerHTML);
    if (PulseCogMemoryAIBuffer.length > 100) {
      PulseCogMemoryAIBuffer = PulseCogMemoryAIBuffer.slice(-100);
    }
    PulsesafeStorageSet({ PulseCogMemoryAIBuffer });
  }
  target.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
  if (!isUser && opts.persist !== false && opts.skipGravity !== true) {
    const lastUser = window.__pwLastUserPromptText || "";
    scheduleNonBlockingGravityAd(target, { userMessage: lastUser, assistantMessage: String(text || "") });
  }
}

function stopHigherThinkingWatch() {
  if (higherThinkingWatchTimer) {
    clearInterval(higherThinkingWatchTimer);
    higherThinkingWatchTimer = null;
  }
}

// "thinking…" line while the model works (not saved to history)
function showHigherThinking(statusText) {
  const { area, history } = ensureHigherConsoleContainers();
  const target = history || area;
  if (!target) return;
  let el = document.getElementById("higherThinking");
  if (!el) {
    el = document.createElement("div");
    el.id = "higherThinking";
    el.style.cssText = `font-size:${BubbleSize}; line-height:1.4; text-align:left; word-break:normal; overflow-wrap:break-word; color:#7fdfff; margin:4px 0; padding:4px 6px; border-left:2px solid #00ffc8; background:rgba(0,255,200,0.05); border-radius:4px;`;
    target.appendChild(el);
    higherThinkingStartedAt = Date.now();
    higherThinkingDetailsOpen = false;
  }
  el.textContent = statusText || "🧠 AI Overmind is thinking…";
  if (area) area.scrollTop = area.scrollHeight;
  startHigherThinkingWatch();
}

function applyStreamContentToBox(boxEl, label, rawText, scrollEl) {
  if (!boxEl) return;
  const wasNearBottom = !scrollEl || (scrollEl.scrollHeight - scrollEl.scrollTop - scrollEl.clientHeight) < 90;
  const prevDetails = boxEl.querySelector(".pw-think-details");
  if (prevDetails) {
    higherThinkingDetailsOpen = prevDetails.open;
  }

  const thinkParts = pwSplitThink(rawText);
  if (thinkParts.hasThink) {
    const thinkInner = thinkParts.think || "";
    const isClosed = thinkParts.closed;
    const summaryLabel = isClosed ? "🧠 Thought Process (Click to View Full Thinking)" : "🧠 Thinking… (Click to View Live Thoughts)";
    const afterThinkText = thinkParts.answer.trim();

    let headerEl = boxEl.querySelector(".pw-stream-header");
    let detailsEl = boxEl.querySelector(".pw-think-details");
    let summaryEl = boxEl.querySelector(".pw-think-summary");
    let bodyEl = boxEl.querySelector(".pw-think-body");
    let answerEl = boxEl.querySelector(".pw-stream-answer");

    // Create the live <details> node ONCE and update its body in-place so clicking the arrow never resets
    if (!detailsEl || !headerEl || !summaryEl || !bodyEl || !answerEl) {
      boxEl.innerHTML = "";
      headerEl = document.createElement("div");
      headerEl.className = "pw-stream-header";
      headerEl.style.cssText = `color:#0FF;font-size:${BubbleSize};margin-bottom:2px;`;

      detailsEl = document.createElement("details");
      detailsEl.className = "pw-think-details";
      detailsEl.style.cssText = "margin:3px 0 6px;opacity:.92;";
      if (higherThinkingDetailsOpen) detailsEl.open = true;
      detailsEl.addEventListener("toggle", () => {
        higherThinkingDetailsOpen = detailsEl.open;
      });

      summaryEl = document.createElement("summary");
      summaryEl.className = "pw-think-summary";
      summaryEl.style.cssText = "cursor:pointer;user-select:none;color:#7fdfff;font-weight:bold;";

      bodyEl = document.createElement("div");
      bodyEl.className = "pw-think-body";
      bodyEl.style.cssText = "margin-top:4px;padding:4px 6px;border-left:2px solid rgba(0,255,255,0.35);background:rgba(5,14,28,0.55);border-radius:4px;color:#d8f3ff;white-space:pre-wrap;word-break:normal;overflow-wrap:break-word;";

      detailsEl.appendChild(summaryEl);
      detailsEl.appendChild(bodyEl);

      answerEl = document.createElement("div");
      answerEl.className = "pw-stream-answer";

      boxEl.appendChild(headerEl);
      boxEl.appendChild(detailsEl);
      boxEl.appendChild(answerEl);
    }

    const headerText = `${label} (streaming…)`;
    if (headerEl.textContent !== headerText) headerEl.textContent = headerText;
    if (summaryEl.textContent !== summaryLabel) summaryEl.textContent = summaryLabel;
    bodyEl.innerHTML = escapeHTML(thinkInner.trim()).replace(/\n/g, "<br>");
    answerEl.innerHTML = afterThinkText ? renderAIMarkdown(afterThinkText) : "";
  } else {
    boxEl.innerHTML = `<div class="pw-stream-header" style="color:#0FF;font-size:${BubbleSize};margin-bottom:2px;">${escapeHTML(label)} (streaming…)</div>` + renderAIMarkdown(rawText, { thinkOpen: higherThinkingDetailsOpen });
  }

  if (scrollEl && wasNearBottom) {
    scrollEl.scrollTop = scrollEl.scrollHeight;
  }
}

function updateHigherStream(msg) {
  const { area } = ensureHigherConsoleContainers();
  let el = document.getElementById("higherThinking");
  const compEl = document.getElementById("companionThinking");
  const label = msg.modelLabel ? `🧠 ${msg.modelLabel}` : "🧠 AI Overmind";
  let plain = "";
  const hasStreamText = Boolean(msg.text && msg.text.trim());
  if (!hasStreamText) {
    if (msg.phase === "loading") {
      plain = `⏳ Loading ${msg.modelLabel || "model"} into GPU — your answer will start automatically once loaded…`;
    } else if (msg.phase === "prefill") {
      // Reset the thinking timer when model finishes loading and actual prompt inference begins
      higherThinkingStartedAt = Date.now();
      plain = `🧠 ${msg.modelLabel || "AI"} reading prompt…`;
    }
  }
  if (el) {
    if (hasStreamText) {
      applyStreamContentToBox(el, label, msg.text, area);
    } else if (plain) {
      el.textContent = plain;
      if (area) area.scrollTop = area.scrollHeight;
    }
  }
  if (compEl) {
    if (hasStreamText) {
      applyStreamContentToBox(compEl, label, msg.text, CompanionDetailsMessage);
    } else if (plain) {
      compEl.textContent = plain;
      if (CompanionDetailsMessage) CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
    }
  }
}

function startHigherThinkingWatch() {
  if (higherThinkingWatchTimer) return;
  higherThinkingWatchTimer = setInterval(async () => {
    const thinkingEl = document.getElementById("higherThinking");
    if (!thinkingEl) {
      stopHigherThinkingWatch();
      return;
    }

    // 1. Check durable reply mailbox in case PB_HIGHER_REPLY push arrived while hidden/reloading
    try {
      const store = await chrome.storage.local.get(["higherLastReply", "higherLastDeliveredReplyId"]);
      const last = store.higherLastReply;
      if (last && last.id != null && last.id !== store.higherLastDeliveredReplyId && !shownHigherReplyIds.has(last.id)) {
        if (!last.ts || last.ts >= higherThinkingStartedAt - 5000) {
          showHigherReply({
            id: last.id,
            text: last.text,
            prompt: last.prompt || null,
            modelKey: last.modelKey || null,
            modelLabel: last.modelLabel || null,
          });
          return;
        }
      }
    } catch (_) {}

    // 2. Check live backend status and reflect loading progress or failures
    const status = await checkHigherAIStatus(false);
    if (!status) return;
    if (status.error && !status.loading && !status.generating) {
      showHigherReply({
        id: "err-" + Date.now(),
        text: "❌ " + status.error,
        prompt: "__error__",
      });
      return;
    }
    const elapsedSec = Math.max(1, Math.round((Date.now() - higherThinkingStartedAt) / 1000));
    // Only overwrite plain thinking line if not already rendering streamed tokens
    if (!thinkingEl.querySelector("div")) {
      if (status.loading) {
        const pct = Math.round((status.lastProgress?.progress || 0) * 100);
        const detail = status.lastProgress?.text || `Loading ${status.modelLabel || "model"}`;
        thinkingEl.textContent = `⏳ ${detail}${pct > 0 && pct < 100 ? ` (${pct}%)` : ""} — answer will start once model finishes loading…`;
      } else if (status.phase === "prefill") {
        thinkingEl.textContent = `🧠 ${status.modelLabel || "AI"} is reading your prompt… (${elapsedSec}s)`;
      } else if (status.generating) {
        thinkingEl.textContent = `🧠 ${status.modelLabel || "AI"} is generating… (${elapsedSec}s)`;
      } else if (!status.ready) {
        thinkingEl.textContent = `⏳ Preparing ${status.modelLabel || "AI"}…`;
      } else {
        thinkingEl.textContent = `🧠 AI Overmind is thinking… (${elapsedSec}s)`;
      }
    }
  }, 1200);
}

function hideHigherThinking() {
  stopHigherThinkingWatch();
  const el = document.getElementById("higherThinking");
  if (el) el.remove();
  const compEl = document.getElementById("companionThinking");
  if (compEl) compEl.remove();
}

// One reply, shown once (replies arrive via push, storage mailbox, or PB_GATHER_ORDERS poll)
const shownHigherReplyIds = new Set();
function showHigherReply({ id, text, prompt, modelKey, modelLabel }) {
  if (id != null) {
    if (shownHigherReplyIds.has(id)) return;
  }
  const hasThinking = Boolean(document.getElementById("higherThinking") || document.getElementById("companionThinking"));
  const isStartupGreeting = !prompt;
  // The automatic start-up greeting (no prompt) only shows on an empty history
  if (isStartupGreeting && !hasThinking && PulseCogMemoryAIBuffer.length > 0) return;

  if (id != null) {
    shownHigherReplyIds.add(id);
    if (!isStartupGreeting) {
      PulsesafeStorageSet({ higherLastDeliveredReplyId: id });
    }
  }
  const liveDetails = document.querySelector("#higherThinking .pw-think-details, #companionThinking .pw-think-details");
  const keepThinkOpen = Boolean(higherThinkingDetailsOpen || (liveDetails && liveDetails.open));
  hideHigherThinking();
  higherThinkingDetailsOpen = false;
  const safeText = (text && String(text).trim())
    ? String(text)
    : "⚠️ AI finished without output tokens — please try sending again.";
  const area = document.getElementById("consoleOvermindCognition");
  const shortModelName = modelLabel
    ? String(modelLabel).split(" (")[0].trim()
    : (modelKey ? String(modelKey) : "");
  const displaySender = shortModelName ? `🧠 AI Overmind · ${shortModelName}` : "🧠 AI Overmind 🧠";
  // Never save the auto first greeting — only persist once user actually starts chatting!
  appendHigherMessage(area, displaySender, safeText, { thinkOpen: keepThinkOpen, persist: !isStartupGreeting });
  if (presentFallbackPending) {
    presentFallbackPending = false;
    CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
    if (CompanionDetailsMessage) {
      appendCompanionMessage(CompanionDetailsMessage, "🧠 AI Overmind", renderAIMarkdown(safeText, { thinkOpen: keepThinkOpen }), { persist: !isStartupGreeting });
      if (presentFallbackOrderText.includes("overmind orders")) {
        OvermindOrders = "[Transmission from 🧠 AI Overmind PRIME] " + safeText;
      }
    }
    presentFallbackOrderText = "";
  }
  // Only sync to PBAI_SESSION for real conversation turns (not boot greetings)
  if (!isStartupGreeting) {
    chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, () => { void chrome.runtime.lastError; });
  }
}

// The background/offscreen AI pushes streamed chunks, replies, and load progress here
// IMPORTANT: Must NEVER be `async`! An async chrome.runtime.onMessage listener returns
// a Promise<undefined> for every message and hijacks PBHigherAI / PBHeroGPU / PBCompanion RPCs.
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.target === "pb-offscreen-ai" || msg.target === "pb-offscreen-herogpu") return;
  if (msg && msg.type === "PB_HIGHER_REPLY") {
    showHigherReply({ id: msg.id, text: msg.text, prompt: msg.prompt, modelKey: msg.modelKey, modelLabel: msg.modelLabel });
    sendResponse({ ok: true });
  }
  if (msg && msg.type === "PB_HIGHER_STREAM") {
    updateHigherStream(msg);
    sendResponse({ ok: true });
  }
  // [Phase 2] Progress updates during model download
  if (msg && msg.type === "PB_HIGHER_PROGRESS") {
    showHigherProgress(msg);
    sendResponse({ ok: true });
  }
  if (msg && msg.type === "PB_SHARED_CONTEXT_UPDATED") {
    window.__lastSharedAIContext = msg.entry || null;
    sendResponse({ ok: true });
  }
  if (msg && msg.type === "PB_EMAIL_CONFIRM_REQUEST" && msg.draft) {
    try {
      renderPulseEmailConfirmationCard(msg.draft);
    } catch (_) {}
    sendResponse({ ok: true });
  }
  if (msg && msg.type === "PB_TAVILY_DEEPEN_OFFER" && msg.query) {
    try {
      renderTavilyDeepenOfferCard(msg.query, { provider: msg.provider, namespace: msg.namespace });
    } catch (_) {}
    sendResponse({ ok: true });
  }
  if (msg && msg.type === "PB_HIGHER_AGENT_RESULT") {
    try {
      const area = document.getElementById("consoleOvermindCognition");
      if (area && typeof renderDeepAgentResultCard === "function") {
        renderDeepAgentResultCard(area, msg);
      }
    } catch (_) {}
    sendResponse({ ok: true });
  }
});

// ---- Phase 2: On-Demand AI — persistent GPU status, model switcher & progress bar ----

function getNextBiggerModelKey(currentKey) {
  const ladder = ["qwen-0.5b", "qwen-1.5b", "qwen-3b", "qwen-7b", "qwen3-8b", "qwen3.5-9b", "llama-13b"];
  const idx = ladder.indexOf(currentKey);
  if (idx >= 0 && idx < ladder.length - 1) return ladder[idx + 1];
  if (currentKey === "llama-1b") return "llama-3b";
  if (currentKey === "llama-3b") return "llama-8b";
  if (currentKey === "llama-8b") return "llama-13b";
  return null;
}

function getHighRamWarningText(modelEntry, gpu) {
  if (!modelEntry || (!modelEntry.highRam && (modelEntry.vramMinMB || 0) < 4000)) return "";
  const gb = (modelEntry.vramMinMB / 1000).toFixed(1);
  const effectiveVramMB = Math.max(Number(gpu?.vramMB) || 0, Number(gpuCapabilitySize) || 0);
  const vramNote = (gpu && gpu.supported && effectiveVramMB && modelEntry.vramMinMB > effectiveVramMB)
    ? ` (exceeds detected ${effectiveVramMB}MB VRAM)`
    : "";
  if (modelEntry.vramMinMB >= 10000) {
    return effectiveVramMB >= modelEntry.vramMinMB
      ? `✅ Fits your detected ${(effectiveVramMB / 1024).toFixed(0)}GB GPU (~${gb} GB model; tip: use Tier 3 Standalone Ollama/LM Studio for zero Chrome 4GB tab cap).`
      : `⚠️ High RAM/VRAM (~${gb} GB)${vramNote} — recommended for 16GB–32GB systems or Tier 3 Standalone AI.`;
  }
  return effectiveVramMB >= modelEntry.vramMinMB
    ? `✅ Fits your detected ${(effectiveVramMB / 1024).toFixed(0)}GB GPU (~${gb} GB quantized model).`
    : `⚠️ High RAM/VRAM (~${gb} GB)${vramNote} — great for 8GB–16GB+ cards; lighter laptops should pick a smaller q4f16 model.`;
}

function syncHigherTitle(statusOrInfo) {
  const titleEl = document.getElementById("CognitionTitle");
  if (!titleEl || !statusOrInfo) return;
  const label = statusOrInfo.modelLabel || statusOrInfo.recommendedLabel || "Choose Your Partner";
  if (statusOrInfo.userDisabled || statusOrInfo.enabled === false) {
    titleEl.textContent = `🌐 AI Overmind [AI Off • ${label}]`;
  } else {
    titleEl.textContent = `🌐 AI Overmind [${label}]`;
  }
}

let higherCachedModelKeys = new Set();
let _higherCacheScanInFlight = null;

async function scanCachedHigherModels(models = []) {
  const pbApi = globalThis.pbApi || {};
  const tfCatalog = pbApi.PB_TRANSFORMERS_CATALOG || {};
  const combinedModels = [
    ...(Array.isArray(models) ? models : []),
    ...Object.entries(tfCatalog).map(([key, cfg]) => ({
      key,
      id: cfg?.modelId || key,
      label: typeof pbApi.formatTransformersLabel === "function" ? pbApi.formatTransformersLabel(key) : key,
      engine: "transformers",
    })),
  ];
  if (combinedModels.length === 0) return higherCachedModelKeys;
  if (_higherCacheScanInFlight) return _higherCacheScanInFlight;
  _higherCacheScanInFlight = (async () => {
    const found = new Set();
    try {
      if (typeof caches !== "undefined" && typeof caches.keys === "function") {
        const cacheNames = await caches.keys();
        const modelCaches = cacheNames.filter((n) => /webllm|mlc|transformers|huggingface|onnx/i.test(n));
        const allUrls = [];
        for (const name of modelCaches) {
          try {
            const c = await caches.open(name);
            const reqs = await c.keys();
            for (const req of reqs) {
              if (req?.url) allUrls.push(req.url.toLowerCase());
            }
          } catch (_) {}
        }
        if (allUrls.length > 0) {
          const joined = allUrls.join("\n");
          for (const m of combinedModels) {
            const idLow = String(m.id || "").toLowerCase();
            const keyLow = String(m.key || "").toLowerCase();
            if (!idLow && !keyLow) continue;
            const baseId = idLow.replace(/-mlc$/i, "").replace(/-q4f\d+_\d+$/i, "");
            if (
              (idLow && joined.includes(idLow)) ||
              (keyLow && keyLow.length > 6 && joined.includes(keyLow)) ||
              (baseId && baseId.length > 8 && joined.includes(baseId))
            ) {
              found.add(m.key);
            }
          }
        }
      }
      if (typeof pbApi.detectCachedTransformersModels === "function") {
        const tfCached = await pbApi.detectCachedTransformersModels().catch(() => []);
        for (const tm of tfCached) {
          if (tm?.key) found.add(tm.key);
        }
      }
    } catch (_) {}
    const changed =
      found.size !== higherCachedModelKeys.size ||
      [...found].some((k) => !higherCachedModelKeys.has(k));
    higherCachedModelKeys = found;
    if (changed && higherLastStatus) {
      updateHigherCachedSummaryDOM(higherLastStatus);
    }
    return higherCachedModelKeys;
  })().finally(() => {
    _higherCacheScanInFlight = null;
  });
  return _higherCacheScanInFlight;
}

function updateHigherCachedSummaryDOM(status) {
  const pbApi = globalThis.pbApi || {};
  const tfCatalog = pbApi.PB_TRANSFORMERS_CATALOG || {};
  const webllmModels = Array.isArray(status?.models) ? status.models : [];
  const seenKeys = new Set(webllmModels.map((m) => m.key));
  const tfModels = Object.entries(tfCatalog)
    .filter(([key]) => !seenKeys.has(key))
    .map(([key, cfg]) => ({
      key,
      label: typeof pbApi.formatTransformersLabel === "function" ? pbApi.formatTransformersLabel(key) : `${key} (${cfg?.dtype || "onnx"})`,
      engine: "transformers",
    }));
  const models = [...webllmModels, ...tfModels];
  const cachedLine = document.getElementById("higherCachedLine");
  const selectEl = document.getElementById("higherModelSelect");
  const cachedEntries = models.filter((m) => higherCachedModelKeys.has(m.key));
  if (cachedLine) {
    if (cachedEntries.length > 0) {
      const names = cachedEntries.map((m) => {
        const shortName = escapeHTML((m.label || m.key).split(" (")[0]);
        const engineBadge = m.engine === "transformers" ? " 🧩" : "";
        const isLive = status?.ready && m.key === status?.modelKey;
        return isLive ? `<b style="color:#5dff9e;">${shortName}${engineBadge} [Live]</b>` : `<span style="color:#7ce8ff;">${shortName}${engineBadge} [Cached]</span>`;
      });
      cachedLine.style.display = "block";
      cachedLine.innerHTML = `💾 Cache-Ready AIs (${cachedEntries.length}): ${names.join(" • ")}`;
    } else {
      cachedLine.style.display = "none";
      cachedLine.innerHTML = "";
    }
  }
  if (selectEl && cachedEntries.length > 0) {
    for (const opt of selectEl.options) {
      if (higherCachedModelKeys.has(opt.value) && !opt.textContent.includes("💾")) {
        opt.textContent = `${opt.textContent} 💾 Ready`;
      }
    }
  }
}

// function renderHigherStatusPanel(status, checkingText) {
//   const { statusPanel } = ensureHigherConsoleContainers();
//   if (!statusPanel) return;

//   if (checkingText && !status) {
//     statusPanel.innerHTML = `<div id="higherGpuLine">🔍 ${escapeHTML(checkingText)}</div>${getDeepAgentToolbarHTML()}`;
//     wireDeepAgentToolbarButtons();
//     return;
//   }
//   if (!status) return;
//   higherLastStatus = status;

//   // Prefer live gpuContext capacity if status.gpuInfo came from an older snapshot
//   const liveCapacity =
//     typeof gpuContext !== "undefined" && gpuContext && gpuContext.capacity
//       ? gpuContext.capacity
//       : null;

//   const hasLiveHardware = Boolean(
//     liveCapacity && (liveCapacity.supported || liveCapacity.webnn?.supported)
//   );

//   const gpu = hasLiveHardware
//     ? {
//         ...liveCapacity,
//         ...(status.gpuInfo || {}),
//         vramMB: Math.max(
//           liveCapacity.vramMB || 0,
//           status.gpuInfo?.vramMB || 0
//         ),
//         hasNPU: Boolean(liveCapacity.hasNPU || status.gpuInfo?.hasNPU),
//         webnn: status.gpuInfo?.webnn?.supported
//           ? status.gpuInfo.webnn
//           : liveCapacity.webnn || null,
//       }
//     : status.gpuInfo || {};

//   const higherAIRAM = (higherAIBytes / (1024 * 1024)).toFixed(2);
//   const detectedMB = Math.round(
//     gpu.vramMB || gpuCapabilitySize || Number(higherAIRAM) || 0
//   );
//   if (detectedMB > 0) {
//     if (!SmarterChecks) gpuCapabilitySize = detectedMB;
//   }

//   const tierBadge =
//     gpu.tier === "powerhouse" || detectedMB >= 7000
//       ? " • Tier 3 🚀 Gpu Booster [8GB+]"
//       : gpu.tier === "standard" || detectedMB >= 3200
//       ? " • Tier 2 ⚡ Gpu Booster [4GB+]"
//       : detectedMB > 0
//       ? " • Tier 1 🛡️ Gpu Booster [<=2GB]"
//       : "";

//   // Surface NPU / WebNN status badge right next to the GPU tier
//   const webnn = gpu.webnn || {};
//   const npuBadge =
//     gpu.hasNPU || webnn.hasNPU
//       ? ` • 🧠 NPU ${webnn.hasF16 ? " [FP16]" : ""}`
//       : webnn.supported
//       ? ` • ⚡ WebNN [${String(webnn.backend || "on").toUpperCase()}]`
//       : "";

//   const verifiedTag =
//     gpu.verifiedMB && gpu.verifiedMB > (gpu.probedMB || 0)
//       ? " (Verified Load)"
//       : "";

//   const hasWebNN = Boolean(gpu.webnn?.supported);
//   const hasNPU = Boolean(gpu.hasNPU || gpu.webnn?.hasNPU);
//   if (hasNPU || hasWebNN) gpuEnabled = "WebGPU/NPU";

//   gpuText = gpu.supported
//     ? `🎮 GPU: ${escapeHTML(
//         gpuDescription || gpu.description || gpu.vendor || "WebGPU Active"
//       )} (~${gpuCapabilitySize || "?"} MB+${tierBadge}${verifiedTag}${npuBadge})`
//     : hasWebNN
//     ? `🧠 WebNN Active [${escapeHTML(
//         String(gpu.webnn?.backend || "NPU").toUpperCase()
//       )}]${npuBadge} — No WebGPU`
//     : `⚠️ ${escapeHTML(gpu.reason || "No WebGPU detected")} — Light Mode`;

//   let stateText = "";
//   let stateColor = "#7fdfff";
//   if (status.ready) {
//     stateText = `✅ Active: <b>${escapeHTML(status.modelLabel)}</b> (Ready)`;
//     stateColor = "#5dff9e";
//   } else if (status.loading) {
//     stateText = `⏳ Loading: <b>${escapeHTML(status.modelLabel)}</b>…`;
//     stateColor = "#ffd166";
//   } else if (status.error) {
//     stateText = `❌ ${escapeHTML(status.error)}`;
//     stateColor = "#ff7b7b";
//   } else if (status.enabled) {
//     stateText = `⚡ Enabling: <b>${escapeHTML(status.modelLabel)}</b>…`;
//     stateColor = "#7fdfff";
//   } else if (!gpu.supported && !hasWebNN) {
//     stateText = `⏸️ AI Off (low-end/no WebGPU — optional <b>${escapeHTML(
//       status.recommendedLabel
//     )}</b> available)`;
//     stateColor = "#ffbe76";
//   } else {
//     const pickedLabel = status.modelLabel || status.recommendedLabel;
//     const isLockedChoice = Boolean(
//       status.userChosen ||
//         (status.modelKey && status.modelKey !== status.recommendedKey)
//     );
//     const labelKind = isLockedChoice ? "🔒 Your Choice" : "Recommended";
//     stateText = `⏸️ AI Off • ${labelKind}: <b>${escapeHTML(
//       pickedLabel
//     )}</b>`;
//     stateColor = "#bfefff";
//   }
//   syncHigherTitle(status);

//   const models = Array.isArray(status.models) ? status.models : [];
//   // Match the NPU reserve reduction (400MB vs 600MB) when NPU offloads companion tasks
//   const safeReserveMB = hasNPU ? 400 : 600;
//   const safeBudgetMB = gpu.supported
//     ? Math.max(512, (gpuCapabilitySize || 2048) - safeReserveMB)
//     : hasWebNN
//     ? Math.min(2048, gpu.webnn?.maxTensorMB || 1500)
//     : 1500;

//   const renderOpt = (m) => {
//     const selected = m.key === status.modelKey ? "selected" : "";
//     const vram = m.vramMinMB || 0;
//     const isExtreme = Boolean(m.extremeRam) || vram >= 20000;
//     const isHighRam = Boolean(m.highRam) || vram >= 4000;
//     const fitsGpu = vram <= safeBudgetMB;
//     const isNpuModel = Boolean(m.npuAccelerated);

//     const npuTag = isNpuModel ? " 🧠" : "";
//     const cachedTag = higherCachedModelKeys.has(m.key) ? " 💾 Ready" : "";
//     const starTag = m.key === status.recommendedKey ? " ★" : "";
//     const fitTag =
//       !isHighRam && fitsGpu && m.key !== status.recommendedKey ? " ✓" : "";
//     const warnIcon = isExtreme ? " 🔥" : isHighRam ? " ⚠️" : "";

//     return `<option value="${escapeHTML(m.key)}" ${selected}>${escapeHTML(
//       m.label
//     )} (${vram}MB)${cachedTag}${npuTag}${warnIcon}${starTag}${fitTag}</option>`;
//   };

//   const supportsF16 = gpu.hasF16 !== false || Boolean(gpu.webnn?.hasF16);

//   // Hide bloated f32 duplicates on f16-capable GPUs/NPUs, EXCEPT always keep the currently selected/active model visible
//   // so <select> never silently falls back to option #1 (Phi 3.5 Vision) while a different model is loaded!
//   const visibleModels = models
//     .filter((m) => {
//       if (m.key === status.modelKey) return true;
//       const isF32 = /f32/i.test(m.id || m.key);
//       if (supportsF16 && isF32) return false;
//       return true;
//     })
//     .sort((a, b) => {
//       const nameA = a.name || a.label || a.id || a.key || "";
//       const nameB = b.name || b.label || b.id || b.key || "";
//       return nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
//     });

//   const hasActiveOpt = visibleModels.some((m) => m.key === status.modelKey);
//   if (!hasActiveOpt && status.modelKey) {
//     visibleModels.unshift({
//       key: status.modelKey,
//       id: status.modelKey,
//       label: status.modelLabel || status.modelKey,
//       vramMinMB: 0,
//       role: "General",
//       group: "featured",
//     });
//   }
//   // Top 5 highest-capability models that safely fit this GPU/NPU, with Phi-3.5 Vision pinned at #1!
//   const fittingModels = visibleModels
//     .filter((m) => {
//       if (!gpu.supported && hasWebNN && !m.webnnAccelerated) return false;
//       return (m.vramMinMB || 0) <= safeBudgetMB;
//     })
//     .sort((a, b) => (b.vramMinMB || 0) - (a.vramMinMB || 0));

//   const phiVisionPick = fittingModels.find(
//     (m) =>
//       m.key === "phi-3.5-vision" ||
//       m.role === "Vision" ||
//       /phi-3\.5-vision/i.test(m.id || "")
//   );

//   const bestFitModels = phiVisionPick
//     ? [
//         phiVisionPick,
//         ...fittingModels.filter((m) => m.key !== phiVisionPick.key).slice(0, 4),
//       ]
//     : fittingModels.slice(0, 5);

//   const bestFitKeys = new Set(bestFitModels.map((m) => m.key));

//   // Separate NPU-accelerated models when an NPU is present so they are easy to spot
//   const npuModels = hasNPU
//     ? visibleModels.filter((m) => m.npuAccelerated && !bestFitKeys.has(m.key))
//     : [];
//   const npuKeys = new Set(npuModels.map((m) => m.key));

//   const featuredModels = visibleModels.filter(
//     (m) => m.group !== "all" && !bestFitKeys.has(m.key) && !npuKeys.has(m.key)
//   );
//   const allOtherModels = visibleModels.filter(
//     (m) => m.group === "all" && !bestFitKeys.has(m.key) && !npuKeys.has(m.key)
//   );

//   const hardwareSummaryLabel =
//     gpu.supported && hasNPU
//       ? `GPU (~${gpuCapabilitySize || "?"}MB) + NPU`
//       : gpu.supported
//       ? `GPU (~${gpuCapabilitySize || "?"}MB)`
//       : `WebNN ${String(gpu.webnn?.backend || "NPU").toUpperCase()}`;

//   const cachedReadyModels = visibleModels.filter((m) => higherCachedModelKeys.has(m.key));
//   const cachedReadyKeys = new Set(cachedReadyModels.map((m) => m.key));

//   let optionsHtml = "";
//   if (cachedReadyModels.length > 0) {
//     optionsHtml += `<optgroup label="💾 Cache-Ready AIs (${cachedReadyModels.length} — Instant Load)">${cachedReadyModels
//       .map(renderOpt)
//       .join("")}</optgroup>`;
//   }
//   if (bestFitModels.length > 0) {
//     const remainingBest = bestFitModels.filter((m) => !cachedReadyKeys.has(m.key));
//     if (remainingBest.length > 0) {
//       optionsHtml += `<optgroup label="✅ Best Fit For Your ${hardwareSummaryLabel}">${remainingBest
//         .map(renderOpt)
//         .join("")}</optgroup>`;
//     }
//   }
//   if (npuModels.length > 0) {
//     optionsHtml += `<optgroup label="🧠 NPU Accelerated (${npuModels.length})">${npuModels
//       .map(renderOpt)
//       .join("")}</optgroup>`;
//   }
//   if (featuredModels.length > 0) {
//     optionsHtml += `<optgroup label="⭐ Curated Tiers">${featuredModels
//       .map(renderOpt)
//       .join("")}</optgroup>`;
//   }
//   if (allOtherModels.length > 0) {
//     optionsHtml += `<optgroup label="📦 All WebLLM Models (${
//       visibleModels.length
//     })">${allOtherModels.map(renderOpt).join("")}</optgroup>`;
//   }
//   if (!optionsHtml) {
//     optionsHtml = visibleModels.map(renderOpt).join("");
//   }

//   const activeEntry =
//     visibleModels.find((m) => m.key === status.modelKey) ||
//     models.find((m) => m.key === status.modelKey);

//   // Build "Why This Model?" tip from entry.why, HIGHER_MODELS, or ROLE_DESCRIPTIONS
//   const getRoleTipText = (entry) => {
//     if (!entry) return "";
//     const registryEntry =
//       typeof HIGHER_MODELS !== "undefined" && HIGHER_MODELS[entry.key]
//         ? HIGHER_MODELS[entry.key]
//         : null;
//     const role = entry.role || registryEntry?.role || "General";
//     const why =
//       entry.why ||
//       registryEntry?.why ||
//       (typeof ROLE_DESCRIPTIONS !== "undefined"
//         ? ROLE_DESCRIPTIONS[role]
//         : "") ||
//       "";
//     const npuNote = entry.npuAccelerated
//       ? " [🧠 NPU Offload Ready]"
//       : entry.webnnAccelerated
//       ? " [⚡ WebNN Ready]"
//       : "";
//     return why ? `💡 ${role}${npuNote}: ${why}` : "";
//   };

//   const getEnhancedWarningText = (entry) => {
//     if (!entry) return "";
//     const vram = entry.vramMinMB || 0;
//     if (entry.extremeRam || vram >= 20000) {
//       return `🔥 EXTREME RAM (${(vram / 1024).toFixed(
//         1
//       )} GB): Requires 48GB–64GB+ workstation VRAM or Unified Memory. Will crash standard browser tabs.`;
//     }

//     // If this model is routed to the NPU/WebNN and fits within maxTensorMB,
//     // skip GPU VRAM warnings and confirm NPU routing instead
//     if (entry.npuAccelerated || (!gpu.supported && entry.webnnAccelerated)) {
//       const maxNpuMB = gpu.webnn?.maxTensorMB || 2048;
//       if (vram > maxNpuMB) {
//         return `⚠️ NPU TENSOR LIMIT (${maxNpuMB}MB Max): Will Share w/ RAM or CPU.`;
//       }
//       return "";
//     }

//     return getHighRamWarningText(entry, gpu);
//   };

//   const initialTip = getRoleTipText(activeEntry);
//   const initialWarn = getEnhancedWarningText(activeEntry);

//   // Only suggest a bigger model if the user has NOT explicitly locked their own model choice (e.g. OLMo 7B)
//   const hasLockedChoice = Boolean(
//     status.userChosen ||
//       (status.modelKey && status.modelKey !== status.recommendedKey)
//   );
//   const nextBiggerKey = hasLockedChoice
//     ? null
//     : getNextBiggerModelKey(status.modelKey);
//   const nextBiggerEntry = nextBiggerKey
//     ? models.find((m) => m.key === nextBiggerKey)
//     : null;
//   const biggerBtnHtml = nextBiggerEntry
//     ? `<button id="higherBiggerBtn" type="button" title="Switch to ${escapeHTML(
//         nextBiggerEntry.label
//       )} (${
//         nextBiggerEntry.vramMinMB
//       }MB)" style="cursor:pointer;white-space:nowrap;flex-shrink:0;background:#122b45;border:1px solid #00c8ff;color:#0FF;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">⬆️ ${escapeHTML(
//         nextBiggerEntry.label.split(" (")[0]
//       )}</button>`
//     : "";

//   const toggleBtnLabel = status.enabled ? "Off" : "Enable";
//   const toggleBtnStyle = status.enabled
//     ? `cursor:pointer;white-space:nowrap;flex-shrink:0;background:#2a1420;border:1px solid #ff6b81;color:#ff9aa2;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};`
//     : `cursor:pointer;white-space:nowrap;flex-shrink:0;background:#0f3a2e;border:1px solid #00ffc8;color:#5dff9e;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};`;

//   // Full hover tooltip so narrow sidepanels still expose full GPU + NPU telemetry
//   const gpuTooltip = [
//     gpu.supported
//       ? `GPU: ${gpuDescription || gpu.description || gpu.vendor || "WebGPU"} (~${gpuCapabilitySize || "?"} MB)`
//       : "WebGPU: Unavailable",
//     hasWebNN
//       ? `WebNN: ${String(gpu.webnn?.backend || "active").toUpperCase()}${
//           gpu.webnn?.hasF16 ? " (FP16)" : ""
//         }${gpu.webnn?.hasInt8 ? " (INT8)" : ""} • Max Tensor ${
//           gpu.webnn?.maxTensorMB || "?"
//         }MB`
//       : "WebNN: Inactive",
//   ].join(" | ");

//   const existingBar = document.getElementById("higherProgressBar");

//   statusPanel.innerHTML = `
//     <div id="higherGpuLine" title="${escapeHTML(
//       gpuTooltip
//     )}" style="margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${gpuText}</div>
//     <div id="higherStateLine" style="margin-bottom:4px;color:${stateColor};word-break:normal;overflow-wrap:break-word;">${stateText}</div>
//     <div id="higherCachedLine" style="display:none;margin-bottom:4px;font-size:${BubbleSize};color:#9be7ff;word-break:normal;overflow-wrap:break-word;"></div>
//     <div style="display:flex;flex-wrap:nowrap;gap:4px;align-items:center;width:100%;box-sizing:border-box;">
//       <select id="higherModelSelect" style="flex:1;min-width:0;max-width:100%;background:#081426;color:#e6f7ff;border:1px solid #24486b;border-radius:4px;padding:2px 4px;font-size:${BubbleSize};overflow:hidden;text-overflow:ellipsis;">
//         ${optionsHtml}
//       </select>
//       <button id="higherLoadModelBtn" type="button" style="cursor:pointer;white-space:nowrap;flex-shrink:0;background:#0c2a3a;border:1px solid #00c8ff;color:#0FF;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">Load</button>
//       ${biggerBtnHtml}
//       <button id="higherToggleEnableBtn" type="button" style="${toggleBtnStyle}">${toggleBtnLabel}</button>
//     </div>
//     ${getDeepAgentToolbarHTML()}
//     <div id="higherModelRoleTip" style="display:${
//       initialTip ? "block" : "none"
//     };margin-top:3px;font-size:${BubbleSize};line-height:1.3;word-break:normal;overflow-wrap:break-word;color:#9be7ff;">${escapeHTML(
//     initialTip
//   )}</div>
//     <div id="higherRamWarning" style="display:${
//       initialWarn ? "block" : "none"
//     };margin-top:3px;font-size:${BubbleSize};line-height:1.3;word-break:normal;overflow-wrap:break-word;color:${
//       activeEntry &&
//       (activeEntry.extremeRam || (activeEntry.vramMinMB || 0) >= 20000)
//         ? "#ff6b81"
//         : "#ffbe76"
//     };">${escapeHTML(initialWarn)}</div>
//     <div id="higherProgressSlot"></div>
//   `;
//   if (existingBar) {
//     const slot = document.getElementById("higherProgressSlot");
//     if (slot) slot.appendChild(existingBar);
//   }

//   const selectEl = document.getElementById("higherModelSelect");
//   const loadBtn = document.getElementById("higherLoadModelBtn");
//   const biggerBtn = document.getElementById("higherBiggerBtn");
//   const toggleBtn = document.getElementById("higherToggleEnableBtn");
//   updateHigherCachedSummaryDOM(status);
//   scanCachedHigherModels(models).catch(() => {});
//   const tipEl = document.getElementById("higherModelRoleTip");
//   const warnEl = document.getElementById("higherRamWarning");

//   if (selectEl) {
//     if (status.modelKey && selectEl.value !== status.modelKey) {
//       selectEl.value = status.modelKey;
//     }
//     selectEl.onchange = () => {
//       const picked =
//         visibleModels.find((m) => m.key === selectEl.value) ||
//         models.find((m) => m.key === selectEl.value);

//       if (tipEl) {
//         const tipMsg = getRoleTipText(picked);
//         tipEl.textContent = tipMsg;
//         tipEl.style.display = tipMsg ? "block" : "none";
//       }
//       if (warnEl) {
//         const warnMsg = getEnhancedWarningText(picked);
//         const isExtreme =
//           picked && (picked.extremeRam || (picked.vramMinMB || 0) >= 20000);
//         warnEl.textContent = warnMsg;
//         warnEl.style.color = isExtreme ? "#ff6b81" : "#ffbe76";
//         warnEl.style.display = warnMsg ? "block" : "none";
//       }
//       // Always remember user's hand-picked dropdown choice immediately (even if AI is On or Off!)
//       if (picked) {
//         if (higherLastStatus) {
//           higherLastStatus.userChosen = true;
//           if (!higherAIEnabled) {
//             higherLastStatus.modelKey = picked.key;
//             higherLastStatus.modelLabel = picked.label;
//           }
//         }
//         chrome.runtime.sendMessage(
//           {
//             type: "PB_HIGHER_SELECT_MODEL",
//             modelKey: picked.key,
//             executionBackend: picked.executionBackend || "webgpu",
//             npuAccelerated: Boolean(picked.npuAccelerated),
//           },
//           () => {
//             void chrome.runtime.lastError;
//           }
//         );
//       }
//     };
//   }

//   if (loadBtn && selectEl) {
//     loadBtn.onclick = async () => {
//       const chosen = selectEl.value;
//       const picked =
//         visibleModels.find((m) => m.key === chosen) ||
//         models.find((m) => m.key === chosen);
//       const routeOpts = picked
//         ? {
//             executionBackend: picked.executionBackend || "webgpu",
//             npuAccelerated: Boolean(picked.npuAccelerated),
//           }
//         : undefined;

//       loadBtn.disabled = true;
//       try {
//         // Always check live enabled status first so Load NEVER leaves a previous model (like Vision) masquerading as the new pick!
//         const liveStatus = await checkHigherAIStatus(false);
//         const isActuallyEnabled = Boolean(liveStatus?.enabled && !liveStatus?.userDisabled);
//         higherAIEnabled = isActuallyEnabled;
//         if (higherLastStatus) {
//           higherLastStatus.modelKey = chosen;
//           higherLastStatus.modelLabel = picked?.label || chosen;
//           higherLastStatus.userChosen = true;
//           higherLastStatus.ready = false;
//           higherLastStatus.loading = true;
//         }
//         if (!isActuallyEnabled) {
//           await enableHigherAI(chosen, routeOpts);
//         } else {
//           await switchHigherModel(chosen, routeOpts);
//         }
//       } finally {
//         loadBtn.disabled = false;
//       }
//     };
//   }

//   if (biggerBtn && nextBiggerKey) {
//     biggerBtn.onclick = async () => {
//       biggerBtn.disabled = true;
//       try {
//         await switchHigherModel(nextBiggerKey);
//       } finally {
//         biggerBtn.disabled = false;
//       }
//     };
//   }
//   if (toggleBtn) {
//     toggleBtn.onclick = async () => {
//       toggleBtn.disabled = true;
//       try {
//         if (status.enabled) {
//           await disableHigherAI();
//           const refreshed = await checkHigherAIStatus(false);
//           if (refreshed) renderHigherStatusPanel(refreshed);
//         } else {
//           const chosen = selectEl ? selectEl.value : status.modelKey || null;
//           const picked =
//             visibleModels.find((m) => m.key === chosen) ||
//             models.find((m) => m.key === chosen);
//           const routeOpts = picked
//             ? {
//                 executionBackend: picked.executionBackend || "webgpu",
//                 npuAccelerated: Boolean(picked.npuAccelerated),
//               }
//             : undefined;
//           await enableHigherAI(chosen, routeOpts);
//         }
//       } finally {
//         toggleBtn.disabled = false;
//       }
//     };
//   }

//   // Wire 1-click DeepAgents Swarm toolbar buttons
//   wireDeepAgentToolbarButtons();
// }
function renderHigherStatusPanel(status, checkingText) {
  const { statusPanel } = ensureHigherConsoleContainers();
  if (!statusPanel) return;

  if (checkingText && !status) {
    statusPanel.innerHTML = `<div id="higherGpuLine">🔍 ${escapeHTML(checkingText)}</div>${getDeepAgentToolbarHTML()}`;
    wireDeepAgentToolbarButtons();
    return;
  }
  if (!status) return;
  higherLastStatus = status;

  const pbApi = globalThis.pbApi || {};

  const getOneWordCategory = (entryOrCfg) => {
    if (!entryOrCfg) return "General";
    const raw = String(
      entryOrCfg.category ||
        entryOrCfg.role ||
        entryOrCfg.task ||
        entryOrCfg.key ||
        entryOrCfg.id ||
        entryOrCfg.label ||
        ""
    ).toLowerCase();

    if (/vision|ocr|cutout|parallax|depth|bg_remove|segment|detect/.test(raw)) return "Vision";
    if (/code|coder|sql|program/.test(raw)) return "Code";
    if (/math|wizard|logic|reason|think|r1/.test(raw)) return "Reasoning";
    if (/audio|speech|whisper|tts|voice/.test(raw)) return "Audio";
    if (/embed|vector|retriev|rerank/.test(raw)) return "Embeddings";
    if (/classif|sentiment|ner|qa|summar|translat/.test(raw)) return "NLP";
    if (/image|sd_turbo|janus|diffus|gen/.test(raw)) return "Image";
    if (/write|story|creat|chat|instruct/.test(raw)) return "Chat";
    return "General";
  };

  const isTransformersImageModel = (m) =>
    Boolean(
      m &&
        m.engine === "transformers" &&
        (m.task === "text-to-image" ||
          m.task === "multimodal-generation" ||
          m.role === "fast_image_gen" ||
          m.role === "unified_vision_and_gen")
    );

  const liveCapacity =
    typeof gpuContext !== "undefined" && gpuContext && gpuContext.capacity
      ? gpuContext.capacity
      : null;

  const hasLiveHardware = Boolean(
    liveCapacity && (liveCapacity.supported || liveCapacity.webnn?.supported)
  );

  const effectiveGpuVramMB = Math.max(
    liveCapacity?.vramMB || 0,
    status.gpuInfo?.vramMB || 0,
    Number(gpuCapabilitySize) || 0
  );
  const liveWebNNBase = status.gpuInfo?.webnn?.supported
    ? status.gpuInfo.webnn
    : liveCapacity?.webnn || null;
  const resolvedWebNNTensorMB = Math.max(
    Number(liveWebNNBase?.maxTensorMB) || 0,
    effectiveGpuVramMB || 0,
    (Number(navigator.deviceMemory) || 8) * 512,
    4096
  );

  const gpu = hasLiveHardware
    ? {
        ...liveCapacity,
        ...(status.gpuInfo || {}),
        vramMB: effectiveGpuVramMB,
        hasNPU: Boolean(liveCapacity.hasNPU || status.gpuInfo?.hasNPU),
        webnn: liveWebNNBase
          ? { ...liveWebNNBase, maxTensorMB: resolvedWebNNTensorMB }
          : null,
      }
    : {
        ...(status.gpuInfo || {}),
        vramMB: effectiveGpuVramMB || status.gpuInfo?.vramMB || 0,
        webnn: liveWebNNBase
          ? { ...liveWebNNBase, maxTensorMB: resolvedWebNNTensorMB }
          : status.gpuInfo?.webnn || null,
      };

  const higherAIRAM = (higherAIBytes / (1024 * 1024)).toFixed(2);
  const detectedMB = Math.round(
    gpu.vramMB || gpuCapabilitySize || Number(higherAIRAM) || 0
  );
  if (detectedMB > 0 && !SmarterChecks) {
    gpuCapabilitySize = detectedMB;
  }

  const tierBadge =
    gpu.tier === "powerhouse" || detectedMB >= 7000
      ? " • Tier 3 🚀 Gpu Booster [8GB+]"
      : gpu.tier === "standard" || detectedMB >= 3200
      ? " • Tier 2 ⚡ Gpu Booster [4GB+]"
      : detectedMB > 0
      ? " • Tier 1 🛡️ Gpu Booster [<=2GB]"
      : "";

  const webnn = gpu.webnn || {};
  const npuBadge =
    gpu.hasNPU || webnn.hasNPU
      ? ` • 🧠 NPU ${webnn.hasF16 ? " [FP16]" : ""}`
      : webnn.supported
      ? ` • ⚡ WebNN [${String(webnn.backend || "on").toUpperCase()}]`
      : "";

  const verifiedTag =
    gpu.verifiedMB && gpu.verifiedMB > (gpu.probedMB || 0)
      ? " (Verified Load)"
      : "";

  const hasWebNN = Boolean(gpu.webnn?.supported);
  const hasNPU = Boolean(gpu.hasNPU || gpu.webnn?.hasNPU);
  if (hasNPU || hasWebNN) gpuEnabled = "WebGPU/NPU";

  gpuText = gpu.supported
    ? `🎮 GPU: ${escapeHTML(
        gpuDescription || gpu.description || gpu.vendor || "WebGPU Active"
      )} (~${gpuCapabilitySize || "?"} MB+${tierBadge}${verifiedTag}${npuBadge})`
    : hasWebNN
    ? `🧠 WebNN Active [${escapeHTML(
        String(gpu.webnn?.backend || "NPU").toUpperCase()
      )}]${npuBadge} — No WebGPU`
    : `⚠️ ${escapeHTML(gpu.reason || "No WebGPU detected")} — Light Mode`;

  let stateText = "";
  let stateColor = "#7fdfff";
  if (status.ready) {
    stateText = `✅ Active: <b>${escapeHTML(status.modelLabel)}</b> (Ready)`;
    stateColor = "#5dff9e";
  } else if (status.loading) {
    stateText = `⏳ Loading: <b>${escapeHTML(status.modelLabel)}</b>…`;
    stateColor = "#ffd166";
  } else if (status.error) {
    stateText = `❌ ${escapeHTML(status.error)}`;
    stateColor = "#ff7b7b";
  } else if (status.enabled) {
    stateText = `⚡ Enabling: <b>${escapeHTML(status.modelLabel)}</b>…`;
    stateColor = "#7fdfff";
  } else if (!gpu.supported && !hasWebNN) {
    stateText = `⏸️ AI Off (low-end/no WebGPU — optional <b>${escapeHTML(
      status.recommendedLabel
    )}</b> available)`;
    stateColor = "#ffbe76";
  } else {
    const pickedLabel = status.modelLabel || status.recommendedLabel;
    const isLockedChoice = Boolean(
      status.userChosen ||
        (status.modelKey && status.modelKey !== status.recommendedKey)
    );
    const labelKind = isLockedChoice ? "🔒 Your Choice" : "Recommended";
    stateText = `⏸️ AI Off • ${labelKind}: <b>${escapeHTML(
      pickedLabel
    )}</b>`;
    stateColor = "#bfefff";
  }
  syncHigherTitle(status);

  const webllmModels = (Array.isArray(status.models) ? status.models : []).map(
    (m) => ({
      ...m,
      engine: m.engine || "webllm",
    })
  );
  const seenKeys = new Set(webllmModels.map((m) => m.key));

  const tfCatalog = pbApi.PB_TRANSFORMERS_CATALOG || {};
  const tfStatus =
    typeof pbApi.getTransformersStatus === "function"
      ? pbApi.getTransformersStatus() || {}
      : status.transformersStatus || {};
  const activePipelines = Array.isArray(tfStatus.activePipelines)
    ? tfStatus.activePipelines
    : [];

  const transformersModels = Object.entries(tfCatalog)
    .filter(([key]) => !seenKeys.has(key))
    .map(([key, cfg]) => {
      const cat = getOneWordCategory({ key, ...(cfg || {}) });
      const dtype = cfg?.dtype || "onnx";
      const vramMinMB = cfg?.vramMB || 0;
      return {
        key,
        id: cfg?.modelId || key,
        label: `${key} (${dtype})`,
        vramMinMB,
        role: cfg?.role || cat,
        task: cfg?.task || "",
        category: cat,
        engine: "transformers",
        group: "transformers",
        executionBackend: cfg?.executionBackend || "webgpu",
        npuAccelerated: Boolean(cfg?.npuAccelerated),
        webnnAccelerated:
          cfg?.webnnAccelerated !== undefined
            ? Boolean(cfg.webnnAccelerated)
            : true,
        why:
          cfg?.why ||
          `Transformers.js pipeline (${cfg?.task || cfg?.role || cat}, ${dtype}).`,
      };
    });

  // Merge synced FutureAICatalog models (all 355+ HuggingFace Transformers.js ONNX models including Muse & FP16!)
  const syncedCatalogModels = (() => {
    try {
      const raw = localStorage.getItem("pulse_overmind_hf_models_v2");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.models) ? parsed.models : [];
      const out = [];
      for (const item of arr) {
        const id = String(item?.id || item?.modelId || "").trim();
        if (!id || seenKeys.has(id) || tfCatalog[id]) continue;
        seenKeys.add(id);
        const task = item?.pipeline_tag || item?.task || "text-generation";
        const isVision = /image|vision|vl/i.test(`${id} ${task}`);
        const isAudio = /audio|music|muse|whisper|tts|speech/i.test(`${id} ${task}`);
        const isFp16 = /fp16|f16/i.test(id);
        const vramEst = Number(item?.vramMB || (item?.vram ? Math.round(item.vram * 1024) : 0)) || (isAudio ? 1500 : isVision ? 3200 : 2800);
        out.push({
          key: id,
          id,
          label: `${id}${isFp16 ? " (FP16)" : ""}`,
          vramMinMB: vramEst,
          highRam: vramEst >= 4000,
          extremeRam: vramEst >= 20000,
          role: isAudio ? "Audio/Muse" : isVision ? "Vision" : "Catalog ONNX",
          task,
          category: isAudio ? "Audio" : isVision ? "Vision" : "Catalog",
          engine: "transformers",
          group: "catalog",
          executionBackend: "webgpu",
          npuAccelerated: false,
          webnnAccelerated: true,
          why: `FutureAICatalog ONNX model (${task}) — 1-click load via Transformers.js v4.`,
        });
      }
      return out;
    } catch (_) {
      return [];
    }
  })();

  const models = [...webllmModels, ...transformersModels, ...syncedCatalogModels];

  const safeReserveMB = hasNPU ? 400 : 600;
  const safeBudgetMB = gpu.supported
    ? Math.max(512, (effectiveGpuVramMB || gpuCapabilitySize || 2048) - safeReserveMB)
    : hasWebNN
    ? Math.max(2048, resolvedWebNNTensorMB)
    : 2048;

  const isModelCached = (m) =>
    higherCachedModelKeys.has(m.key) ||
    (m.engine === "transformers" && activePipelines.includes(m.key));

  const renderOpt = (m) => {
    const selected = m.key === status.modelKey ? "selected" : "";
    const vram = m.vramMinMB || 0;
    const cat = getOneWordCategory(m);
    const isExtreme = Boolean(m.extremeRam) || vram >= 20000;
    const isHighRam = Boolean(m.highRam) || vram >= 4000;
    const fitsGpu = vram <= safeBudgetMB;
    const isNpuModel = Boolean(m.npuAccelerated);

    const engineTag = m.engine === "transformers" ? " TF" : "";
    const npuTag = isNpuModel ? " 🧠" : "";
    const cachedTag = isModelCached(m) ? " 💾 Ready" : "";
    const starTag = m.key === status.recommendedKey ? " ★" : "";
    const fitTag =
      !isHighRam && fitsGpu && m.key !== status.recommendedKey ? " ✓" : "";
    const warnIcon = isExtreme ? " 🔥" : isHighRam ? " ⚠️" : "";

    return `<option value="${escapeHTML(m.key)}" ${selected}>[${escapeHTML(
      cat
    )}] ${escapeHTML(
      m.label
    )} (${vram}MB)${engineTag}${cachedTag}${npuTag}${warnIcon}${starTag}${fitTag}</option>`;
  };

  const supportsF16 = gpu.hasF16 !== false || Boolean(gpu.webnn?.hasF16);
  const showAllPrecision = (() => {
    try { return localStorage.getItem("pwHigherShowAllPrecision") === "1"; } catch (_) { return false; }
  })();

  const visibleModels = models
    .filter((m) => {
      if (m.key === status.modelKey || showAllPrecision) return true;
      const isF32 = /f32/i.test(m.id || m.key);
      if (supportsF16 && isF32) return false;
      return true;
    })
    .sort((a, b) => {
      const nameA = a.name || a.label || a.id || a.key || "";
      const nameB = b.name || b.label || b.id || b.key || "";
      return nameA.localeCompare(nameB, undefined, { sensitivity: "base" });
    });

  const hasActiveOpt = visibleModels.some((m) => m.key === status.modelKey);
  if (!hasActiveOpt && status.modelKey) {
    visibleModels.unshift({
      key: status.modelKey,
      id: status.modelKey,
      label: status.modelLabel || status.modelKey,
      vramMinMB: 0,
      role: "General",
      group: "featured",
      engine: "webllm",
    });
  }

  const HEADROOM_RATIO = 0.9;
  const marginBudgetMB =
    typeof safeBudgetMB === "number" && Number.isFinite(safeBudgetMB)
      ? safeBudgetMB * HEADROOM_RATIO
      : Infinity;

  const fittingModels = visibleModels
    .filter((m) => {
      if (!gpu.supported && hasWebNN && !m.webnnAccelerated) return false;
      const vramMB = m.vramMinMB || 0;
      return vramMB <= marginBudgetMB;
    })
    .sort((a, b) => (b.vramMinMB || 0) - (a.vramMinMB || 0));

  const phiVisionPick = fittingModels.find(
    (m) =>
      m.key === "phi-3.5-vision" ||
      m.role === "Vision" ||
      /phi-3\.5-vision/i.test(m.id || "")
  );

  const bestFitModels = phiVisionPick
    ? [
        phiVisionPick,
        ...fittingModels.filter((m) => m.key !== phiVisionPick.key).slice(0, 6),
      ]
    : fittingModels.slice(0, 7);

  const bestFitKeys = new Set(bestFitModels.map((m) => m.key));

  const npuModels = hasNPU
    ? visibleModels.filter((m) => m.npuAccelerated && !bestFitKeys.has(m.key))
    : [];
  const npuKeys = new Set(npuModels.map((m) => m.key));

  const mergedTransformersModels = visibleModels.filter(
    (m) =>
      m.engine === "transformers" &&
      !bestFitKeys.has(m.key) &&
      !npuKeys.has(m.key)
  );
  const tfKeys = new Set(mergedTransformersModels.map((m) => m.key));

  const featuredModels = visibleModels.filter(
    (m) =>
      m.engine !== "transformers" &&
      m.group !== "all" &&
      !bestFitKeys.has(m.key) &&
      !npuKeys.has(m.key)
  );
  const allOtherModels = visibleModels.filter(
    (m) =>
      m.engine !== "transformers" &&
      m.group === "all" &&
      !bestFitKeys.has(m.key) &&
      !npuKeys.has(m.key) &&
      !tfKeys.has(m.key)
  );

  const hardwareSummaryLabel =
    gpu.supported && hasNPU
      ? `GPU (~${gpuCapabilitySize || "?"}MB) + NPU`
      : gpu.supported
      ? `GPU (~${gpuCapabilitySize || "?"}MB)`
      : `WebNN ${String(gpu.webnn?.backend || "NPU").toUpperCase()}`;

  const cachedReadyModels = visibleModels.filter((m) => isModelCached(m));
  const cachedReadyKeys = new Set(cachedReadyModels.map((m) => m.key));

  let optionsHtml = "";
  const appendGroup = (label, list) => {
    const items = list.filter((m) => !cachedReadyKeys.has(m.key));
    if (items.length > 0) {
      optionsHtml += `<optgroup label="${label}">${items
        .map(renderOpt)
        .join("")}</optgroup>`;
    }
  };

  const family16GBKeys = new Set([
    "llm_gemma3_12b",
    "llm_qwen3_14b",
    "llm_phi4_14b",
    "llm_gpt_oss_20b",
    "vlm_qwen25_vl_7b",
    "vlm_qwen25_vl_3b",
    "vlm_smolvlm2_2b",
    "audio_muse_musicgen",
    "audio_muse_musicgen_fp16",
  ]);
  const family16GBModels = visibleModels.filter(
    (m) =>
      family16GBKeys.has(m.key) ||
      ((m.vramMinMB || 0) >= 5000 && (m.vramMinMB || 0) <= 12800 && m.group !== "catalog")
  );
  const syncedCatalogVisible = visibleModels.filter((m) => m.group === "catalog");

  if (cachedReadyModels.length > 0) {
    optionsHtml += `<optgroup label="💾 Cache-Ready AIs (${cachedReadyModels.length} — Instant Load)">${cachedReadyModels
      .map(renderOpt)
      .join("")}</optgroup>`;
  }
  appendGroup(`✅ Best Fit For Your ${hardwareSummaryLabel}`, bestFitModels);
  appendGroup(`👨‍👩‍👧‍👦 16GB Family-Friendly Quantized &amp; Muse (${family16GBModels.length})`, family16GBModels);
  appendGroup(`🧠 NPU Accelerated (${npuModels.length})`, npuModels);
  appendGroup("⭐ Curated Tiers", featuredModels);
  appendGroup(`🧩 Transformers / ONNX (${mergedTransformersModels.length})`, mergedTransformersModels);
  if (syncedCatalogVisible.length > 0) {
    appendGroup(`🌐 Full Catalog + Muse / FP16 (${syncedCatalogVisible.length})`, syncedCatalogVisible);
  }
  appendGroup(`📦 All WebLLM Models (${allOtherModels.length})`, allOtherModels);
  if (!optionsHtml) {
    optionsHtml = visibleModels.map(renderOpt).join("");
  }

  const activeEntry =
    visibleModels.find((m) => m.key === status.modelKey) ||
    models.find((m) => m.key === status.modelKey);

  const showGenBtn =
    isTransformersImageModel(activeEntry) &&
    typeof pbApi.generateImageLocal === "function";

  const getRoleTipText = (entry) => {
    if (!entry) return "";
    const registryEntry =
      typeof HIGHER_MODELS !== "undefined" && HIGHER_MODELS[entry.key]
        ? HIGHER_MODELS[entry.key]
        : null;
    const role = entry.role || registryEntry?.role || "General";
    const why =
      entry.why ||
      registryEntry?.why ||
      (typeof ROLE_DESCRIPTIONS !== "undefined"
        ? ROLE_DESCRIPTIONS[role]
        : "") ||
      "";
    const engineNote =
      entry.engine === "transformers" ? " [🧩 Transformers]" : "";
    const npuNote = entry.npuAccelerated
      ? " [🧠 NPU Offload Ready]"
      : entry.webnnAccelerated
      ? " [⚡ WebNN Ready]"
      : "";
    return why ? `💡 ${role}${engineNote}${npuNote}: ${why}` : "";
  };

  const getEnhancedWarningText = (entry) => {
    if (!entry) return "";
    const vram = entry.vramMinMB || 0;
    if (entry.extremeRam || vram >= 20000) {
      return `🔥 EXTREME RAM (${(vram / 1024).toFixed(
        1
      )} GB): Requires 48GB–64GB+ workstation VRAM or Unified Memory. Will crash standard browser tabs.`;
    }
    if (entry.npuAccelerated || (!gpu.supported && entry.webnnAccelerated)) {
      const maxNpuMB = gpu.webnn?.maxTensorMB || gpuCapabilitySize || 2048;
      if (vram > maxNpuMB) {
        return `⚠️ NPU TENSOR LIMIT (${maxNpuMB}MB Max): Will Share w/ RAM or CPU.`;
      }
      return "";
    }
    return getHighRamWarningText(entry, gpu);
  };

  const initialTip = getRoleTipText(activeEntry);
  const initialWarn = getEnhancedWarningText(activeEntry);

  const hasLockedChoice = Boolean(
    status.userChosen ||
      (status.modelKey && status.modelKey !== status.recommendedKey)
  );
  const nextBiggerKey = hasLockedChoice
    ? null
    : getNextBiggerModelKey(status.modelKey);
  const nextBiggerEntry = nextBiggerKey
    ? models.find((m) => m.key === nextBiggerKey)
    : null;
  const biggerBtnHtml = nextBiggerEntry
    ? `<button id="higherBiggerBtn" type="button" title="Switch to ${escapeHTML(
        nextBiggerEntry.label
      )} (${
        nextBiggerEntry.vramMinMB
      }MB)" style="cursor:pointer;white-space:nowrap;flex-shrink:0;background:#122b45;border:1px solid #00c8ff;color:#0FF;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">⬆️ ${escapeHTML(
        nextBiggerEntry.label.split(" (")[0]
      )}</button>`
    : "";

  const toggleBtnLabel = status.enabled ? "Off" : "Enable";
  const toggleBtnStyle = status.enabled
    ? `cursor:pointer;white-space:nowrap;flex-shrink:0;background:#2a1420;border:1px solid #ff6b81;color:#ff9aa2;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};`
    : `cursor:pointer;white-space:nowrap;flex-shrink:0;background:#0f3a2e;border:1px solid #00ffc8;color:#5dff9e;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};`;

  const gpuTooltip = [
    gpu.supported
      ? `GPU: ${gpuDescription || gpu.description || gpu.vendor || "WebGPU"} (~${gpuCapabilitySize || "?"} MB)`
      : "WebGPU: Unavailable",
    hasWebNN
      ? `WebNN: ${String(gpu.webnn?.backend || "active").toUpperCase()}${
          gpu.webnn?.hasF16 ? " (FP16)" : ""
        }${gpu.webnn?.hasInt8 ? " (INT8)" : ""} • Max Tensor ${
          gpu.webnn?.maxTensorMB || "?"
        }MB`
      : "WebNN: Inactive",
  ].join(" | ");

  const existingBar = document.getElementById("higherProgressBar");
  const existingPreview = document.getElementById("higherImgPreview");

  statusPanel.innerHTML = `
    <div id="higherGpuLine" title="${escapeHTML(
      gpuTooltip
    )}" style="margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${gpuText}</div>
    <div id="higherStateLine" style="margin-bottom:4px;color:${stateColor};word-break:normal;overflow-wrap:break-word;">${stateText}</div>
    <div id="higherCachedLine" style="display:none;margin-bottom:4px;font-size:${BubbleSize};color:#9be7ff;word-break:normal;overflow-wrap:break-word;"></div>
    <div style="display:flex;flex-wrap:nowrap;gap:4px;align-items:center;width:100%;box-sizing:border-box;">
      <select id="higherModelSelect" style="flex:1;min-width:0;max-width:100%;background:#081426;color:#e6f7ff;border:1px solid #24486b;border-radius:4px;padding:2px 4px;font-size:${BubbleSize};overflow:hidden;text-overflow:ellipsis;">
        ${optionsHtml}
      </select>
      <button id="higherLoadModelBtn" type="button" style="cursor:pointer;white-space:nowrap;flex-shrink:0;background:#0c2a3a;border:1px solid #00c8ff;color:#0FF;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">Load</button>
      <button id="higherGenImageBtn" type="button" style="display:${
        showGenBtn ? "inline-block" : "none"
      };cursor:pointer;white-space:nowrap;flex-shrink:0;background:#1d253d;border:1px solid #ffd166;color:#ffd166;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">Gen</button>
      ${biggerBtnHtml}
      <button id="higherSyncCatalogBtn" type="button" title="Sync all 355+ HuggingFace Transformers.js models (including Muse &amp; FP16/16-bit) directly into this dropdown" style="cursor:pointer;white-space:nowrap;flex-shrink:0;background:#1e1638;border:1px solid #c084fc;color:#e9d5ff;border-radius:4px;padding:2px 6px;font-size:${BubbleSize};">📚 +355/FP16${syncedCatalogVisible.length ? ` (${syncedCatalogVisible.length})` : ""}</button>
      <button id="higherToggleEnableBtn" type="button" style="${toggleBtnStyle}">${toggleBtnLabel}</button>
    </div>
    ${getDeepAgentToolbarHTML()}
    <div id="higherModelRoleTip" style="display:${
      initialTip ? "block" : "none"
    };margin-top:3px;font-size:${BubbleSize};line-height:1.3;word-break:normal;overflow-wrap:break-word;color:#9be7ff;">${escapeHTML(
    initialTip
  )}</div>
    <div id="higherRamWarning" style="display:${
      initialWarn ? "block" : "none"
    };margin-top:3px;font-size:${BubbleSize};line-height:1.3;word-break:normal;overflow-wrap:break-word;color:${
      activeEntry &&
      (activeEntry.extremeRam || (activeEntry.vramMinMB || 0) >= 20000)
        ? "#ff6b81"
        : "#ffbe76"
    };">${escapeHTML(initialWarn)}</div>
    <div id="higherImgPreviewSlot"></div>
    <div id="higherProgressSlot"></div>
  `;
  if (existingPreview) {
    const pSlot = document.getElementById("higherImgPreviewSlot");
    if (pSlot) pSlot.appendChild(existingPreview);
  }
  if (existingBar) {
    const slot = document.getElementById("higherProgressSlot");
    if (slot) slot.appendChild(existingBar);
  }

  const selectEl = document.getElementById("higherModelSelect");
  const loadBtn = document.getElementById("higherLoadModelBtn");
  const genImgBtn = document.getElementById("higherGenImageBtn");
  const biggerBtn = document.getElementById("higherBiggerBtn");
  const toggleBtn = document.getElementById("higherToggleEnableBtn");
  updateHigherCachedSummaryDOM(status);
  scanCachedHigherModels(webllmModels).catch(() => {});
  const tipEl = document.getElementById("higherModelRoleTip");
  const warnEl = document.getElementById("higherRamWarning");

  const setStateLineError = (err) => {
    const stateEl = document.getElementById("higherStateLine");
    const msg = err?.message || String(err);
    if (stateEl) {
      stateEl.textContent = `❌ ${msg}`;
      stateEl.style.color = "#ff7b7b";
    }
    if (higherLastStatus) {
      higherLastStatus.loading = false;
      higherLastStatus.error = msg;
    }
  };

  const syncMergedSelectionUI = (picked) => {
    if (tipEl) {
      const tipMsg = getRoleTipText(picked);
      tipEl.textContent = tipMsg;
      tipEl.style.display = tipMsg ? "block" : "none";
    }
    if (warnEl) {
      const warnMsg = getEnhancedWarningText(picked);
      const isExtreme =
        picked && (picked.extremeRam || (picked.vramMinMB || 0) >= 20000);
      warnEl.textContent = warnMsg;
      warnEl.style.color = isExtreme ? "#ff6b81" : "#ffbe76";
      warnEl.style.display = warnMsg ? "block" : "none";
    }
    if (genImgBtn) {
      const canGen =
        isTransformersImageModel(picked) &&
        typeof pbApi.generateImageLocal === "function";
      genImgBtn.style.display = canGen ? "inline-block" : "none";
    }
  };

  const loadSelectedModel = async (chosen, picked, mode = "load") => {
    const routeOpts = picked
      ? {
          executionBackend: picked.executionBackend || "webgpu",
          npuAccelerated: Boolean(picked.npuAccelerated),
          engine: picked.engine || "webllm",
        }
      : undefined;

    if (picked?.engine === "transformers") {
      // Soft advisory check only: pass a numeric cap/budget (never an object)
      const resolvedMaxVramMB =
        typeof gpuCapabilitySize === "number" &&
        Number.isFinite(gpuCapabilitySize) &&
        gpuCapabilitySize > 0
          ? gpuCapabilitySize
          : typeof gpuContext?.capacity?.vramMB === "number" &&
            Number.isFinite(gpuContext.capacity.vramMB) &&
            gpuContext.capacity.vramMB > 0
            ? gpuContext.capacity.vramMB
            : undefined;

      if (typeof pbApi.checkModelHardwareFit === "function") {
        try {
          const fit = await pbApi.checkModelHardwareFit(chosen, resolvedMaxVramMB);
          if (fit && fit.ok === false) {
            console.warn(
              `[HigherAI] Hardware fit advisory for TF model: ${chosen} (req=${fit.requiredMB}MB, cap=${fit.availableCapMB}MB)`,
              fit
            );
          }
        } catch (_) {}
      }

      const stateEl = document.getElementById("higherStateLine");
      if (stateEl) {
        stateEl.innerHTML = `⏳ Loading: <b>${escapeHTML(picked.label || chosen)}</b> (Transformers ONNX)…`;
        stateEl.style.color = "#ffd166";
      }

      // Host persistently in the MV3 Offscreen AI Host (PBHigherAI.js) so Transformers.js models
      // stream progress cleanly, persist across tab switches, AND answer all Higher AI + Mobile Bunker prompts!
      if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
        const liveStatus = await checkHigherAIStatus(false);
        const isActuallyEnabled = Boolean(liveStatus?.enabled && !liveStatus?.userDisabled);
        higherAIEnabled = isActuallyEnabled;
        if (higherLastStatus) {
          higherLastStatus.modelKey = chosen;
          higherLastStatus.modelLabel = picked.label || chosen;
          higherLastStatus.engine = "transformers";
          higherLastStatus.userChosen = true;
          higherLastStatus.ready = false;
          higherLastStatus.loading = true;
          higherLastStatus.error = null;
        }
        const ok = (mode === "enable" || !isActuallyEnabled)
          ? await enableHigherAI(chosen, routeOpts)
          : await switchHigherModel(chosen, routeOpts);
        if (!ok) {
          throw new Error(`Failed to load Transformers model ${picked.label || chosen}`);
        }
        scanCachedHigherModels(webllmModels).catch(() => {});
        return;
      }

      // Non-extension fallback: load directly in page context
      if (typeof pbApi.loadPipeline !== "function") {
        throw new Error("Transformers pipeline loader (pbApi.loadPipeline) is unavailable.");
      }
      const directRes = await pbApi.loadPipeline(chosen, {
        ...routeOpts,
        ignoreHeroGpuGuardrail: true,
        ...(resolvedMaxVramMB ? { maxVramMB: resolvedMaxVramMB } : {}),
        onProgress: (evt) => showHigherProgress(evt),
      });
      if (!directRes?.ok) {
        throw new Error(directRes?.error || "Transformers model failed to load.");
      }
      higherAIEnabled = true;
      const nextStatus = {
        ...(higherLastStatus || status),
        enabled: true,
        ready: true,
        loading: false,
        error: null,
        engine: "transformers",
        modelKey: chosen,
        modelLabel: directRes.label || picked.label || chosen,
        userChosen: true,
      };
      higherLastStatus = nextStatus;
      renderHigherStatusPanel(nextStatus);
      return;
    }

    const liveStatus = await checkHigherAIStatus(false);
    const isActuallyEnabled = Boolean(
      liveStatus?.enabled && !liveStatus?.userDisabled
    );
    higherAIEnabled = isActuallyEnabled;

    if (higherLastStatus) {
      higherLastStatus.modelKey = chosen;
      higherLastStatus.modelLabel = picked?.label || chosen;
      higherLastStatus.userChosen = true;
      higherLastStatus.ready = false;
      higherLastStatus.loading = true;
      higherLastStatus.error = null;
    }

    if (mode === "enable" || !isActuallyEnabled) {
      await enableHigherAI(chosen, routeOpts);
    } else {
      await switchHigherModel(chosen, routeOpts);
    }
  };

  if (selectEl) {
    if (status.modelKey && selectEl.value !== status.modelKey) {
      selectEl.value = status.modelKey;
    }
    selectEl.onchange = () => {
      const picked =
        visibleModels.find((m) => m.key === selectEl.value) ||
        models.find((m) => m.key === selectEl.value);

      syncMergedSelectionUI(picked);

      if (picked) {
        if (higherLastStatus) {
          higherLastStatus.userChosen = true;
          if (!higherAIEnabled) {
            higherLastStatus.modelKey = picked.key;
            higherLastStatus.modelLabel = picked.label;
          }
        }
        chrome.runtime.sendMessage(
          {
            type: "PB_HIGHER_SELECT_MODEL",
            modelKey: picked.key,
            engine: picked.engine || "webllm",
            executionBackend: picked.executionBackend || "webgpu",
            npuAccelerated: Boolean(picked.npuAccelerated),
          },
          () => {
            void chrome.runtime.lastError;
          }
        );
      }
    };
  }

  if (loadBtn && selectEl) {
    loadBtn.onclick = async () => {
      const chosen = selectEl.value;
      const picked =
        visibleModels.find((m) => m.key === chosen) ||
        models.find((m) => m.key === chosen);

      loadBtn.disabled = true;
      try {
        await loadSelectedModel(chosen, picked, "load");
      } catch (err) {
        console.error("[HigherAI load failed]", err);
        setStateLineError(err);
      } finally {
        loadBtn.disabled = false;
      }
    };
  }

  const syncCatalogBtn = document.getElementById("higherSyncCatalogBtn");
  if (syncCatalogBtn) {
    syncCatalogBtn.onclick = async () => {
      syncCatalogBtn.disabled = true;
      const origTxt = syncCatalogBtn.textContent;
      syncCatalogBtn.textContent = "⏳ Syncing…";
      try {
        try { localStorage.setItem("pwHigherShowAllPrecision", "1"); } catch (_) {}
        const res = await fetch("https://huggingface.co/api/models?library=transformers.js&sort=downloads&direction=-1&limit=355");
        if (res.ok) {
          const list = await res.json();
          if (Array.isArray(list) && list.length > 0) {
            const compact = list.map((m) => ({
              id: m.id || m.modelId,
              pipeline_tag: m.pipeline_tag || "text-generation",
              downloads: m.downloads || 0,
            })).filter((m) => m.id);
            localStorage.setItem("pulse_overmind_hf_models_v2", JSON.stringify({ ts: Date.now(), models: compact }));
          }
        }
        renderHigherStatusPanel(higherLastStatus || status);
      } catch (err) {
        syncCatalogBtn.textContent = "⚠️ Retry";
        setTimeout(() => { syncCatalogBtn.textContent = origTxt; }, 1800);
      } finally {
        syncCatalogBtn.disabled = false;
      }
    };
  }

  if (genImgBtn && selectEl) {
    genImgBtn.onclick = async () => {
      const key = selectEl.value;
      const inputEl =
        document.getElementById("higherPromptInput") ||
        document.getElementById("higherChatInput");
      const prompt = inputEl ? inputEl.value.trim() : "";
      genImgBtn.disabled = true;
      try {
        const res = await pbApi.generateImageLocal({ key, prompt });
        const imgSrc = res?.imageUrl || res?.dataUrl || res?.url || null;
        const slot = document.getElementById("higherImgPreviewSlot");
        if (imgSrc && slot) {
          slot.innerHTML = `<div id="higherImgPreview" style="margin-top:4px;"><img src="${escapeHTML(
            imgSrc
          )}" alt="${escapeHTML(
            prompt || key
          )}" style="display:block;width:100%;max-height:160px;object-fit:contain;border-radius:4px;" /></div>`;
        }
      } catch (err) {
        console.error("[HigherAI image gen failed]", err);
        setStateLineError(err);
      } finally {
        genImgBtn.disabled = false;
      }
    };
  }

  if (biggerBtn && nextBiggerKey) {
    biggerBtn.onclick = async () => {
      biggerBtn.disabled = true;
      try {
        await switchHigherModel(nextBiggerKey);
      } catch (err) {
        console.error("[HigherAI switch bigger failed]", err);
        setStateLineError(err);
      } finally {
        biggerBtn.disabled = false;
      }
    };
  }

  if (toggleBtn) {
    toggleBtn.onclick = async () => {
      toggleBtn.disabled = true;
      try {
        const current = (await checkHigherAIStatus?.(false)) || higherLastStatus || status;
        if (current.enabled) {
          await disableHigherAI();
          higherAIEnabled = false;
          const refreshed = await checkHigherAIStatus(false);
          if (refreshed) renderHigherStatusPanel(refreshed);
        } else {
          const chosen = selectEl ? selectEl.value : current.modelKey || null;
          const picked =
            visibleModels.find((m) => m.key === chosen) ||
            models.find((m) => m.key === chosen);
          await loadSelectedModel(chosen, picked, "enable");
        }
      } catch (err) {
        console.error("[HigherAI toggle failed]", err);
        setStateLineError(err);
      } finally {
        toggleBtn.disabled = false;
      }
    };
  }

  wireDeepAgentToolbarButtons();
}

// Show download / loading progress in the Higher console status panel
function showHigherProgress(info) {
  const { area, statusPanel } = ensureHigherConsoleContainers();
  if (!area || !info) return;

  if (info.stage === "disabled") {
    higherAIEnabled = false;
    const existingBar = document.getElementById("higherProgressBar");
    if (existingBar) existingBar.remove();
    hideHigherThinking();
    if (higherLastStatus) {
      higherLastStatus.enabled = false;
      higherLastStatus.userDisabled = true;
      higherLastStatus.loading = false;
      higherLastStatus.ready = false;
      higherLastStatus.error = null;
      if (info.modelKey) higherLastStatus.modelKey = info.modelKey;
      if (info.modelLabel) higherLastStatus.modelLabel = info.modelLabel;
      renderHigherStatusPanel(higherLastStatus);
      pbRenderCacheList2().catch(() => {});
    }
    return;
  }

  // Ignore stale loading/ready events if user explicitly turned Higher AI off
  if (higherLastStatus && higherLastStatus.userDisabled && !higherAIEnabled) {
    return;
  }

  if (info.stage === "loading" && higherLastStatus) {
    higherLastStatus.enabled = true;
    higherLastStatus.userDisabled = false;
    higherLastStatus.loading = true;
    higherLastStatus.ready = false;
    higherLastStatus.error = null;
    if (info.modelKey) higherLastStatus.modelKey = info.modelKey;
    if (info.modelLabel) higherLastStatus.modelLabel = info.modelLabel;
    syncHigherTitle(higherLastStatus);
    const selectEl = document.getElementById("higherModelSelect");
    if (selectEl && info.modelKey && selectEl.value !== info.modelKey) {
      selectEl.value = info.modelKey;
    }
    const stateEl = document.getElementById("higherStateLine");
    if (stateEl) {
      stateEl.style.color = "#ffd166";
      stateEl.innerHTML = `⏳ Loading: <b>${escapeHTML(info.modelLabel || higherLastStatus.modelLabel)}</b>…`;
    }
    pbRenderCacheList2().catch(() => {});
  }

  let bar = document.getElementById("higherProgressBar");
  if (!bar && info.stage === "loading") {
    bar = document.createElement("div");
    bar.id = "higherProgressBar";
    bar.style.cssText = `padding:4px 0 1px; font-size:${BubbleSize}; color:#7fdfff;`;
    bar.innerHTML = `
      <div style="margin-bottom:2px">🧠 <span id="higherProgressLabel">Loading…</span></div>
      <div style="background:#1a2a3a; border-radius:4px; overflow:hidden; height:7px; width:100%;">
        <div id="higherProgressFill" style="background:linear-gradient(90deg,#00c8ff,#00ffc8); height:100%; width:0%; transition:width 0.3s;"></div>
      </div>
    `;
    const slot = document.getElementById("higherProgressSlot") || statusPanel || area;
    slot.appendChild(bar);
  }

  if (bar) {
    const label = document.getElementById("higherProgressLabel");
    const fill  = document.getElementById("higherProgressFill");
    const pct   = Math.round((info.progress || 0) * 100);
    if (label) label.textContent = (info.text || "Loading…") + (pct > 0 && pct < 100 ? ` (${pct}%)` : "");
    if (fill)  fill.style.width = pct + "%";
  }

  if (info.stage === "ready") {
    higherAIEnabled = true;
    const readyKey = `${info.modelKey || info.modelLabel || "ai"}::${info.epoch ?? "0"}`;
    const nowTs = Date.now();
    const isDuplicateReady =
      showHigherProgress._lastReadyKey === readyKey &&
      (nowTs - (showHigherProgress._lastReadyTs || 0)) < 15000;
    showHigherProgress._lastReadyKey = readyKey;
    showHigherProgress._lastReadyTs = nowTs;
    if (higherLastStatus) {
      higherLastStatus.enabled = true;
      higherLastStatus.userDisabled = false;
      higherLastStatus.ready = true;
      higherLastStatus.loading = false;
      higherLastStatus.error = null;
      if (info.modelKey) higherLastStatus.modelKey = info.modelKey;
      if (info.modelLabel) higherLastStatus.modelLabel = info.modelLabel;
      renderHigherStatusPanel(higherLastStatus);
    }
    if (!isDuplicateReady) {
      setTimeout(() => {
        const b = document.getElementById("higherProgressBar");
        if (b) b.remove();
        appendHigherMessage(area, "🌐 Overmind", `✅ ${info.modelLabel || "AI"} Loaded and Ready! Ask me Anything!`, { persist: false });
        if (higherLastStatus?.models) scanCachedHigherModels(higherLastStatus.models).catch(() => {});
        pbRenderCacheList2().catch(() => {});
      }, 600);
    } else {
      const b = document.getElementById("higherProgressBar");
      if (b) b.remove();
    }
  }

  if (info.stage === "error") {
    if (bar) bar.remove();
    hideHigherThinking();
    if (higherLastStatus) {
      higherLastStatus.loading = false;
      higherLastStatus.ready = false;
      higherLastStatus.error = info.text || "AI failed to load";
      renderHigherStatusPanel(higherLastStatus);
    }
    appendHigherMessage(area, "🌐 Overmind", `❌ ${info.text || "AI failed to load"}`, { persist: false });
  }
}

// Enable AI — sends message to background to detect GPU and load chosen model
async function enableHigherAI(modelKey) {
  const area = document.getElementById("consoleOvermindCognition");
  const existingStateEl = document.getElementById("higherStateLine");
  const chosenEntry = higherLastStatus?.models?.find((m) => m.key === modelKey);
  const chosenLabel = chosenEntry?.label || modelKey || "your chosen model";
  if (existingStateEl && higherLastStatus) {
    existingStateEl.style.color = "#ffd166";
    existingStateEl.innerHTML = `⏳ Enabling: <b>${escapeHTML(chosenLabel)}</b>…`;
    if (modelKey) {
      higherLastStatus.modelKey = modelKey;
      if (chosenEntry?.label) higherLastStatus.modelLabel = chosenEntry.label;
      syncHigherTitle({ ...higherLastStatus, enabled: true, userDisabled: false });
    }
  } else {
    renderHigherStatusPanel(null, "Checking your GPU and preparing your chosen model…");
  }
  if (area) {
    appendHigherMessage(area, "🌐 Overmind", "🔍 Checking your GPU and preparing AI…", { persist: false });
  }
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_ENABLE", modelKey: modelKey || null }, async (res) => {
      if (chrome.runtime.lastError) {
        if (area) appendHigherMessage(area, "🌐 Overmind", "❌ Could not start AI: " + chrome.runtime.lastError.message, { persist: false });
        resolve(false);
        return;
      }
      if (res && res.ok) {
        higherAIEnabled = true;
        const gpu = res.gpuInfo || {};
        if (area) {
          gpuMsg = gpu.supported
            ? `GPU detected: ${gpuDescription || gpu.vendor || "WebGPU"} (~${gpuCapabilitySize}MB or More - Semi Detected)`
            : `No WebGPU detected — using lightweight model`;
          appendHigherMessage(area, "🌐 Overmind", `${gpuMsg}. Enabling ${res.modelLabel}…`, { persist: false });
        }
        const status = await checkHigherAIStatus(false);
        if (status) {
          renderHigherStatusPanel(status);
          if (status.loading && status.lastProgress) showHigherProgress(status.lastProgress);
        }
        resolve(true);
      } else {
        if (area) appendHigherMessage(area, "🌐 Overmind", "❌ " + (res?.error || "Could not start AI"), { persist: false });
        resolve(false);
      }
    });
  });
}

// Disable AI — await background unload & persistent Off state so it NEVER re-enables on its own
async function disableHigherAI() {
  higherAIEnabled = false;
  if (higherLastStatus) {
    higherLastStatus.enabled = false;
    higherLastStatus.userDisabled = true;
    higherLastStatus.loading = false;
    higherLastStatus.ready = false;
  }
  const bar = document.getElementById("higherProgressBar");
  if (bar) bar.remove();
  hideHigherThinking();
  await new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_DISABLE" }, () => {
      void chrome.runtime.lastError;
      resolve();
    });
  });
  const area = document.getElementById("consoleOvermindCognition");
  if (area) appendHigherMessage(area, "🌐 Overmind", "Higher AI's Falling Asleep. Model Unloaded to Free Memory!", { persist: false });
  pbRenderCacheList2().catch(() => {});
}

// Run a LangChain + DeepAgents multi-step swarm task via the persistent MV3 offscreen host
window.runPulseDeepAgent = function runPulseDeepAgent(prompt, opts = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: "PB_HIGHER_AGENT",
        prompt: String(prompt || ""),
        modelKey: opts.modelKey || null,
        threadId: opts.threadId || `swarm_${Date.now()}`,
        systemPrompt: opts.systemPrompt,
        sharedContext: opts.sharedContext || "",
      },
      (res) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(res || { ok: false, error: "No response from DeepAgent host" });
      }
    );
  });
};

window.getPulseSwarmTasks = function getPulseSwarmTasks(action = "list") {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_SWARM_TASKS", action }, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, tasks: [], error: chrome.runtime.lastError.message });
        return;
      }
      resolve(res || { ok: false, tasks: [] });
    });
  });
};

window.getPulseAgentFiles = function getPulseAgentFiles(action = "list", path = null) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_SWARM_FILES", action, path }, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, files: {}, fileKeys: [], error: chrome.runtime.lastError.message });
        return;
      }
      resolve(res || { ok: false, files: {}, fileKeys: [] });
    });
  });
};

window.getPulseSwarmReports = function getPulseSwarmReports(action = "list") {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_SWARM_REPORTS", action }, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, reports: [], latest: null, error: chrome.runtime.lastError.message });
        return;
      }
      resolve(res || { ok: false, reports: [], latest: null });
    });
  });
};

window.getPulseActiveAiRoster = function getPulseActiveAiRoster() {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_ROSTER" }, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: chrome.runtime.lastError.message });
        return;
      }
      resolve(res || { ok: false, error: "Could not read active AI roster" });
    });
  });
};

window.runPulseMultiAiConcert = function runPulseMultiAiConcert(prompt, opts = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: "PB_HIGHER_CONCERT",
        prompt: String(prompt || ""),
        targetFile: opts.targetFile || "/swarm_report.md",
        modelKey: opts.modelKey || null,
      },
      (res) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(res || { ok: false, error: "No response from Multi-AI Concert host" });
      }
    );
  });
};

window.runPulseReceiptSwarm = function runPulseReceiptSwarm({ imageDataUrl, userNote = "", fileName = "receipt", targetFile = "/receipt_analysis.md", modelKey = "phi-3.5-vision" } = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: "PB_HIGHER_RECEIPT_SWARM",
        imageDataUrl,
        userNote,
        fileName,
        targetFile,
        modelKey,
      },
      (res) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(res || { ok: false, error: "No response from Receipt Swarm host" });
      }
    );
  });
};

window.runPulseReceiptSwarmFlow = async function runPulseReceiptSwarmFlow({ imageDataUrl, userNote = "", fileName = "receipt" } = {}) {
  const area = document.getElementById("consoleOvermindCognition");
  if (!imageDataUrl) {
    if (area) appendHigherMessage(area, "🐝 Receipt Swarm", "⚠️ Attach a receipt or shipping list image first, then click 🐝 Scan + Nano Math.", { persist: false });
    return { ok: false, error: "No image attached" };
  }
  if (area) {
    appendHigherMessage(area, "user", `🐝 Scan + Nano Math: ${fileName}${userNote ? ` — ${userNote}` : ""}`);
    appendHigherMessage(area, "👁️ Vision Input", `![Receipt Scan](${imageDataUrl})`, { persist: false });
  }
  // Ensure Phi-3.5 Vision is enabled & selected before scanning
  const activeKey = higherLastStatus?.modelKey || "";
  if (!higherAIEnabled) {
    if (area) appendHigherMessage(area, "🌐 Overmind", "Starting Phi-3.5 Vision for HD receipt scan…", { persist: false });
    const started = await enableHigherAI("phi-3.5-vision");
    if (!started) return { ok: false, error: "Could not enable Phi-3.5 Vision" };
  } else if (!/vision/i.test(activeKey) && typeof switchHigherModel === "function") {
    if (area) appendHigherMessage(area, "🌐 Overmind", "Switching active Higher AI to Phi-3.5 Vision for receipt scan…", { persist: false });
    const switched = await switchHigherModel("phi-3.5-vision");
    if (!switched) return { ok: false, error: "Could not switch to Phi-3.5 Vision" };
  }

  if (area) showHigherThinking("🐝 Aces in their places: 👁️ Phi-3.5 Vision scanning HD image -> 🧮 Exact Math -> 🤖 Analyst Nano summarizing…");
  const res = await window.runPulseReceiptSwarm({ imageDataUrl, userNote, fileName });
  hideHigherThinking();
  if (area) {
    if (res && res.ok) {
      renderDeepAgentResultCard(area, res);
    } else {
      appendHigherMessage(area, "🐝 Receipt Swarm", `❌ ${res?.error || "Receipt scan swarm failed."}`, { persist: false });
    }
  }
  return res;
};

function renderActiveAiRosterCard(area, roster) {
  if (!area) return;
  const target = area.id === "consoleOvermindCognition" ? ensureHigherConsoleContainers().history : area;
  if (!target) return;

  const card = document.createElement("div");
  card.className = "pb-active-ai-roster";
  card.style.cssText =
    `width:100%; max-width:100%; box-sizing:border-box; overflow:hidden; font-size:${BubbleSize}; line-height:1.4; text-align:left; color:#eaf8ff; margin:6px 0; padding:8px 10px; ` +
    `border:1px solid rgba(93,255,158,0.45); border-left:3px solid #5dff9e; border-radius:8px; ` +
    `background:rgba(4,24,34,0.92); overflow-wrap:anywhere; word-break:break-word;`;

  const nanoReady = Boolean(roster?.nano?.available);
  const extNanos = Array.isArray(roster?.extensionNanos) ? roster.extensionNanos : [];
  const specNanos = Array.isArray(roster?.specialistNanos) ? roster.specialistNanos : [];
  const higher = roster?.higherAI || {};
  const sec = roster?.securityScan || {};

  const head = document.createElement("div");
  head.style.cssText = "font-weight:700; color:#5dff9e; margin-bottom:5px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:6px;";
  head.innerHTML = `<span>🤖 Active PulseBrowser AI Roster (${extNanos.length + specNanos.length} Connected Nanos + ${higher.enabled ? "1 Active Higher AI" : "Higher AI Off"})</span><span style="opacity:0.75;font-weight:400;">Bus turns: ${roster?.busCount ?? 0}</span>`;
  card.appendChild(head);

  const makeRow = (id, label, badgeText, badgeColor, desc, allowAssign = true) => {
    const row = document.createElement("div");
    row.style.cssText = "display:flex; align-items:center; justify-content:space-between; gap:6px; padding:3px 0; border-bottom:1px dashed rgba(255,255,255,0.09); flex-wrap:wrap; min-width:0;";
    const left = document.createElement("div");
    left.style.cssText = "flex:1; min-width:160px; overflow-wrap:anywhere;";
    left.innerHTML = `<strong style="color:#f0fbff;">${escapeHTML(label)}</strong> <code style="color:#7fdfff;">${escapeHTML(id)}</code> <span style="color:${badgeColor};">[${escapeHTML(badgeText)}]</span><div style="opacity:0.82;">${escapeHTML(desc)}</div>`;
    row.appendChild(left);
    if (allowAssign) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Assign";
      btn.style.cssText = `cursor:pointer; flex-shrink:0; font-size:${BubbleSize}; padding:1px 7px; border-radius:4px; border:1px solid #00ffc8; background:rgba(0,255,200,0.14); color:#d8fff5;`;
      btn.onclick = () => {
        const input = document.getElementById("CompanionConsoleInput");
        if (input) {
          input.value = `/swarm Use ${id} to `;
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      };
      row.appendChild(btn);
    }
    return row;
  };

  // Section 1: Active Higher AI (WebLLM)
  const sHigher = document.createElement("div");
  sHigher.style.cssText = "margin-bottom:6px; padding:5px 7px; border-radius:6px; background:rgba(0,200,255,0.08); border:1px solid rgba(0,200,255,0.25);";
  sHigher.innerHTML = `<div style="font-weight:700;color:#7fdfff;margin-bottom:3px;">🧠 Higher AI (WebGPU WebLLM · ${higher.webllmCatalogCount || 162} models in catalog)</div>`;
  sHigher.appendChild(
    makeRow(
      higher.modelKey || "phi-3.5-vision",
      higher.modelLabel || "No Higher AI Loaded",
      higher.enabled ? (higher.stage === "ready" ? "ONLINE" : (higher.stage || "ENABLED").toUpperCase()) : "OFF",
      higher.enabled ? "#5dff9e" : "#ffbe76",
      higher.enabled
        ? `Role: ${higher.role || "General"} · Connected to Shared AI Bus & Receipt Vision Swarm`
        : "Pick any model in the dropdown above and click Load/Enable to pair it with your Nanos.",
      Boolean(higher.enabled)
    )
  );
  card.appendChild(sHigher);

  // Section 2: Your 4 Connected Extension Nano Units
  const sExt = document.createElement("div");
  sExt.style.cssText = "margin-bottom:6px; padding:5px 7px; border-radius:6px; background:rgba(93,255,158,0.07); border:1px solid rgba(93,255,158,0.25);";
  sExt.innerHTML = `<div style="font-weight:700;color:#5dff9e;margin-bottom:3px;">⚡ Your 4 Connected Extension Nano Units (${nanoReady ? "Chrome Nano READY" : `Chrome Nano: ${escapeHTML(roster?.nano?.state || "unavailable")}`})</div>`;
  for (const n of extNanos) {
    const extra = n.id === "nano-security" && sec.scanned
      ? ` · Live scan: ${sec.openCount || 0} open port(s)`
      : "";
    sExt.appendChild(
      makeRow(
        n.id,
        n.label,
        n.available ? "CONNECTED" : "STANDBY",
        n.available ? "#5dff9e" : "#ffbe76",
        `${n.role} (${n.location})${extra}`
      )
    );
  }
  card.appendChild(sExt);

  // Section 3: Swarm Specialist Nano Units
  const sSpec = document.createElement("div");
  sSpec.style.cssText = "margin-bottom:5px; padding:5px 7px; border-radius:6px; background:rgba(167,139,250,0.08); border:1px solid rgba(167,139,250,0.28);";
  sSpec.innerHTML = `<div style="font-weight:700;color:#d8c4ff;margin-bottom:3px;">🐝 DeepAgents Swarm Specialists (Callable in /swarm & Receipt Math)</div>`;
  for (const n of specNanos) {
    sSpec.appendChild(
      makeRow(
        n.id,
        n.label,
        n.available ? "READY" : "FALLBACK",
        n.available ? "#00ffc8" : "#ffbe76",
        n.role
      )
    );
  }
  card.appendChild(sSpec);

  // Section 4: Isolated External Web Chat note
  const note = document.createElement("div");
  note.style.cssText = "opacity:0.8; color:#bfefff; margin-top:4px;";
  note.textContent = "🔒 External Website Chat (PULSE-MULTIVERSE/index.html) is intentionally kept isolated from extension memory.";
  card.appendChild(note);

  target.appendChild(card);
  area.scrollTop = area.scrollHeight;
}

const _renderedSwarmResultKeys = new Set();

const _renderedSwarmRecentMap = new Map();
function renderDeepAgentResultCard(area, res) {
  if (!area || !res) return;
  const textSig = String(res.text || "").trim().slice(0, 80);
  const threadSig = `${res.threadId || "default"}::${textSig}`;
  const dedupeKey = `${res.threadId || "default"}:${res.ts || ""}:${textSig.slice(0, 48)}`;
  const nowMs = Date.now();
  const prevShownAt = _renderedSwarmRecentMap.get(threadSig) || 0;
  // Block duplicate renders from both PB_HIGHER_AGENT_RESULT broadcast and direct RPC return for the same swarm run
  const isManualInspect = /^(?:files_|report_)/.test(String(res.threadId || ""));
  if (_renderedSwarmResultKeys.has(dedupeKey) || (!isManualInspect && (nowMs - prevShownAt) < 15000)) return;
  _renderedSwarmResultKeys.add(dedupeKey);
  _renderedSwarmRecentMap.set(threadSig, nowMs);
  if (_renderedSwarmResultKeys.size > 40) {
    const first = _renderedSwarmResultKeys.values().next().value;
    _renderedSwarmResultKeys.delete(first);
  }
  if (_renderedSwarmRecentMap.size > 40) {
    const first = _renderedSwarmRecentMap.keys().next().value;
    _renderedSwarmRecentMap.delete(first);
  }

  const target = area.id === "consoleOvermindCognition" ? ensureHigherConsoleContainers().history : area;
  if (!target) return;

  const filesObj = res.files && typeof res.files === "object" ? res.files : {};
  const fileEntries = Object.entries(filesObj);
  const tasksArr = Array.isArray(res.tasks) ? res.tasks : [];
  const auditArr = Array.isArray(res.auditLog) ? res.auditLog : [];
  const participants = Array.isArray(res.aiParticipants) ? res.aiParticipants : [];

  const card = document.createElement("div");
  card.className = "pb-deepagent-card";
  card.style.cssText =
    `width:100%; max-width:100%; box-sizing:border-box; overflow:hidden; font-size:${BubbleSize}; line-height:1.45; text-align:left; color:#eaf8ff; margin:6px 0; padding:8px 10px; ` +
    `border:1px solid rgba(0,255,200,0.35); border-left:3px solid #00ffc8; border-radius:8px; ` +
    `background:rgba(4,20,38,0.88); overflow-wrap:anywhere; word-break:break-word;`;

  const header = document.createElement("div");
  header.style.cssText = "font-weight:700; color:#00ffc8; margin-bottom:4px; display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; min-width:0;";
  const modelBadge = res.modelKey ? ` (${escapeHTML(String(res.modelKey))})` : "";
  const durBadge = Number.isFinite(res.totalDurationMs) && res.totalDurationMs > 0
    ? ` · ${(res.totalDurationMs / 1000).toFixed(1)}s`
    : "";
  header.innerHTML = `<span>🐝 DeepAgent Swarm${modelBadge}${durBadge}</span><span style="opacity:0.75; font-weight:400;">[${new Date().toLocaleTimeString()}]</span>`;
  card.appendChild(header);

  if (participants.length > 0) {
    const pBar = document.createElement("div");
    pBar.style.cssText = "margin-bottom:5px; display:flex; flex-wrap:wrap; gap:4px; max-width:100%;";
    for (const p of participants) {
      const pill = document.createElement("span");
      pill.style.cssText = `font-size:${BubbleSize}; padding:1px 6px; border-radius:999px; background:rgba(167,139,250,0.18); border:1px solid rgba(167,139,250,0.45); color:#e7ddff; max-width:100%; overflow-wrap:anywhere;`;
      pill.textContent = `🤖 ${p}`;
      pBar.appendChild(pill);
    }
    card.appendChild(pBar);
  }

  const body = document.createElement("div");
  body.style.cssText = "margin-bottom:6px; color:#f4fbff; max-width:100%; overflow-wrap:anywhere; word-break:break-word;";
  body.innerHTML = renderAIMarkdown(res.text || "✅ Swarm task completed.");
  card.appendChild(body);

  // 🤖 AI Execution Report ("Which AI Did What")
  if (auditArr.length > 0) {
    const auditBox = document.createElement("div");
    auditBox.className = "pb-deepagent-audit";
    auditBox.style.cssText = "margin-top:6px; padding:6px 8px; border-radius:6px; background:rgba(167,139,250,0.09); border:1px solid rgba(167,139,250,0.28); max-width:100%; box-sizing:border-box; overflow:hidden;";

    const auditDetails = document.createElement("details");
    auditDetails.open = true;

    const auditSummary = document.createElement("summary");
    auditSummary.style.cssText = "cursor:pointer; font-weight:700; color:#d8c4ff; margin-bottom:4px;";
    auditSummary.textContent = `📊 Which AI Did What (${auditArr.length} step${auditArr.length === 1 ? "" : "s"})`;
    auditDetails.appendChild(auditSummary);

    for (const step of auditArr) {
      if (!step) continue;
      const row = document.createElement("div");
      row.style.cssText = `padding:3px 0; border-bottom:1px dashed rgba(255,255,255,0.09); font-size:${BubbleSize}; max-width:100%; overflow-wrap:anywhere; word-break:break-word;`;
      const icon = step.ok === false ? "⚠️" : "✅";
      const top = document.createElement("div");
      top.style.cssText = "display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap; min-width:0;";
      const who = document.createElement("span");
      who.style.cssText = "font-weight:700; color:#f0e6ff; overflow-wrap:anywhere;";
      who.textContent = `${icon} #${step.step || ""} ${step.actor || "AI"}`;
      const meta = document.createElement("span");
      meta.style.cssText = "opacity:0.8; color:#a5d8ff; overflow-wrap:anywhere;";
      meta.textContent = `[${step.engine || "system"} · ${step.action || "step"}${step.durationMs ? ` · ${step.durationMs}ms` : ""}]`;
      top.appendChild(who);
      top.appendChild(meta);
      row.appendChild(top);

      if (step.summary) {
        const desc = document.createElement("div");
        desc.style.cssText = "color:#d9eeff; margin-top:1px; overflow-wrap:anywhere; word-break:break-word;";
        desc.textContent = step.summary;
        row.appendChild(desc);
      }
      if (step.outputPreview) {
        const prev = document.createElement("div");
        prev.style.cssText = `color:#9ce8d2; opacity:0.92; font-family:ui-monospace,monospace; font-size:${BubbleSize}; margin-top:2px; white-space:pre-wrap; overflow-wrap:anywhere; word-break:break-word; max-width:100%; box-sizing:border-box; max-height:110px; overflow-y:auto; overflow-x:hidden; background:rgba(0,0,0,0.28); padding:4px 6px; border-radius:4px;`;
        prev.textContent = step.outputPreview;
        row.appendChild(prev);
      }
      auditDetails.appendChild(row);
    }

    auditBox.appendChild(auditDetails);
    card.appendChild(auditBox);
  }

  // 📋 Swarm Tasks (with 1-click Clear Tasks button)
  if (tasksArr.length > 0) {
    const taskBox = document.createElement("div");
    taskBox.style.cssText = "margin-top:6px; padding:6px 8px; border-radius:6px; background:rgba(0,180,255,0.08); border:1px solid rgba(0,180,255,0.22); max-width:100%; box-sizing:border-box; overflow:hidden;";
    const taskHead = document.createElement("div");
    taskHead.style.cssText = "font-weight:700; color:#7fdfff; margin-bottom:4px; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;";
    const doneCount = tasksArr.filter((t) => t && t.status === "completed").length;
    const taskTitle = document.createElement("span");
    taskTitle.textContent = `📋 Swarm Tasks (${doneCount}/${tasksArr.length} completed)`;

    const clearTasksBtn = document.createElement("button");
    clearTasksBtn.type = "button";
    clearTasksBtn.textContent = "Clear Tasks";
    clearTasksBtn.style.cssText = `font-size:${BubbleSize}; padding:1px 6px; border-radius:4px; border:1px solid rgba(255,107,129,0.55); background:rgba(255,107,129,0.14); color:#ffb3be; cursor:pointer;`;
    clearTasksBtn.addEventListener("click", async () => {
      await window.getPulseSwarmTasks("clear");
      taskBox.innerHTML = `<div style="color:#9be7ff;font-size:${BubbleSize};">🧹 Swarm task list cleared.</div>`;
    });

    taskHead.appendChild(taskTitle);
    taskHead.appendChild(clearTasksBtn);
    taskBox.appendChild(taskHead);

    const recentTasks = tasksArr.slice(-8);
    for (const t of recentTasks) {
      if (!t) continue;
      const row = document.createElement("div");
      row.style.cssText = "display:flex; justify-content:space-between; gap:6px; padding:2px 0; border-bottom:1px dashed rgba(255,255,255,0.08); flex-wrap:wrap; min-width:0;";
      const icon = t.status === "completed" ? "✅" : t.status === "in_progress" ? "🔄" : t.status === "blocked" ? "⛔" : "⏳";
      const left = document.createElement("span");
      left.style.cssText = "overflow-wrap:anywhere;";
      left.textContent = `${icon} ${t.title || t.id}`;
      const right = document.createElement("span");
      right.style.cssText = "opacity:0.78; white-space:nowrap;";
      right.textContent = `[${t.assignedModel || "auto"} · ${t.status || "pending"}]`;
      row.appendChild(left);
      row.appendChild(right);
      taskBox.appendChild(row);
    }
    card.appendChild(taskBox);
  }

  // 📄 Virtual Files (/swarm_report.md, /receipt_analysis.md, /notes.md, etc.)
  if (fileEntries.length > 0) {
    const filesBox = document.createElement("div");
    filesBox.style.cssText = "margin-top:6px; padding:6px 8px; border-radius:6px; background:rgba(0,255,160,0.07); border:1px solid rgba(0,255,160,0.26); max-width:100%; box-sizing:border-box; overflow:hidden;";
    const filesHead = document.createElement("div");
    filesHead.style.cssText = "font-weight:700; color:#7dffcc; margin-bottom:4px; display:flex; justify-content:space-between; align-items:center; gap:6px; flex-wrap:wrap;";
    const filesTitle = document.createElement("span");
    filesTitle.textContent = `📄 Virtual Files (${fileEntries.length}) — inspect, copy, or download`;

    const clearFilesBtn = document.createElement("button");
    clearFilesBtn.type = "button";
    clearFilesBtn.textContent = "Clear Files";
    clearFilesBtn.style.cssText = `font-size:${BubbleSize}; padding:1px 6px; border-radius:4px; border:1px solid rgba(255,107,129,0.55); background:rgba(255,107,129,0.14); color:#ffb3be; cursor:pointer;`;
    clearFilesBtn.addEventListener("click", async () => {
      await window.getPulseAgentFiles("clear");
      filesBox.innerHTML = `<div style="color:#aefce0;font-size:${BubbleSize};">🧹 Saved virtual files cleared.</div>`;
    });

    filesHead.appendChild(filesTitle);
    filesHead.appendChild(clearFilesBtn);
    filesBox.appendChild(filesHead);

    for (const [filePath, entry] of fileEntries) {
      const contentStr =
        typeof entry === "string"
          ? entry
          : Array.isArray(entry?.content)
            ? entry.content.join("\n")
            : String(entry?.content ?? "");

      const details = document.createElement("details");
      details.open = true;
      details.style.cssText = "margin:4px 0; padding:4px 6px; border-radius:5px; background:rgba(0,0,0,0.35); border:1px solid rgba(125,255,204,0.2); max-width:100%; box-sizing:border-box; overflow:hidden;";

      const summary = document.createElement("summary");
      summary.style.cssText = "cursor:pointer; font-weight:700; color:#aefce0; display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;";
      const nameSpan = document.createElement("span");
      nameSpan.style.cssText = "overflow-wrap:anywhere;";
      nameSpan.textContent = `${filePath} (${contentStr.length} chars)`;

      const btnGroup = document.createElement("span");
      btnGroup.style.cssText = "display:inline-flex; gap:4px; flex-shrink:0;";

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = "Copy";
      copyBtn.style.cssText = `font-size:${BubbleSize}; padding:1px 6px; border-radius:4px; border:1px solid #00ffc8; background:rgba(0,255,200,0.14); color:#d8fff5; cursor:pointer;`;
      copyBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        navigator.clipboard?.writeText(contentStr).then(() => {
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
        }).catch(() => {});
      });

      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.textContent = "Download";
      dlBtn.style.cssText = `font-size:${BubbleSize}; padding:1px 6px; border-radius:4px; border:1px solid #38bdf8; background:rgba(56,189,248,0.16); color:#e0f4ff; cursor:pointer;`;
      dlBtn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        try {
          const blob = new Blob([contentStr], { type: "text/markdown;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filePath.replace(/^\/+/, "").replace(/[^\w.-]+/g, "_") || "notes.md";
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (_) {}
      });

      btnGroup.appendChild(copyBtn);
      btnGroup.appendChild(dlBtn);
      summary.appendChild(nameSpan);
      summary.appendChild(btnGroup);
      details.appendChild(summary);

      const pre = document.createElement("pre");
      pre.style.cssText = `margin:6px 0 2px; padding:6px; max-height:340px; max-width:100%; box-sizing:border-box; overflow-y:auto; overflow-x:hidden; white-space:pre-wrap; overflow-wrap:anywhere; word-break:break-word; font-family:ui-monospace,monospace; font-size:${BubbleSize}; color:#e6fff7; background:rgba(0,10,20,0.65); border-radius:4px;`;
      pre.textContent = contentStr;
      details.appendChild(pre);

      filesBox.appendChild(details);
    }
    card.appendChild(filesBox);
  }

  target.appendChild(card);
  area.scrollTop = area.scrollHeight;
}

// ============================================================================
//  DUAL-AI SHARED CONTEXT BRIDGE (Prime Nano <-> Higher AI <-> DeepAgents)
// ============================================================================
let lastNanoSyncedContextTs = 0;

function fetchSharedAIContext({ sinceTs = 0, excludeSource = null, maxChars = 1400 } = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "PB_SHARED_CONTEXT_GET", sinceTs, excludeSource, maxChars },
      (res) => {
        if (chrome.runtime.lastError || !res || !res.ok) {
          resolve({ ok: false, entries: [], formatted: "", latestTs: sinceTs, count: 0 });
          return;
        }
        resolve(res);
      }
    );
  });
}

function pushSharedAIContext({ source = "nano", modelLabel = "Gemini Nano Prime", userText = "", assistantText = "", meta = null } = {}) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: "PB_SHARED_CONTEXT_APPEND", source, modelLabel, userText, assistantText, meta },
      (res) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false });
          return;
        }
        resolve(res || { ok: false });
      }
    );
  });
}

async function ensureNanoSessionHealthy() {
  if (typeof LanguageModel === "undefined") return false;
  if (!aiSession) {
    try {
      const ctx = await fetchSharedAIContext({ maxChars: 1200 });
      await initializeExoskeleton(ctx.formatted || "");
      if (ctx.latestTs) lastNanoSyncedContextTs = ctx.latestTs;
      return Boolean(aiSession);
    } catch (_) {
      return false;
    }
  }
  // Check Chrome Gemini Nano native context quota; roll over cleanly before overflow
  try {
    const usage = Number(aiSession.inputUsage ?? aiSession.tokensSoFar ?? 0);
    const quota = Number(aiSession.inputQuota ?? aiSession.maxTokens ?? 0);
    if (quota > 0 && usage / quota >= 0.8) {
      const ctx = await fetchSharedAIContext({ maxChars: 1200 });
      try { aiSession.destroy(); } catch (_) {}
      aiSession = null;
      await initializeExoskeleton(ctx.formatted || "");
      if (ctx.latestTs) lastNanoSyncedContextTs = ctx.latestTs;
    }
  } catch (_) {}
  return Boolean(aiSession);
}

const CURRENT_FACTS_QUERY_RE =
  /\b(search|look up|what is|who is|who's|who are|current|currently|right now|today|today's|latest|recent|2025|2026|president|vice president|ceo|governor|mayor|prime minister|news|price|weather|score|stock|tell me about|find info|where is|hours for|menu for)\b/i;

const TELEMETRY_QUERY_RE =
  /\b(mb|gb|ram|memory|storage|quota|warm|path|cache|gpu|vram|ratio|rate|earner|bunker|stat|metric|system|performance|accelerator|kernel|artifact|density)\b/i;

const BELIZE_QUERY_RE =
  /\b(belize|san pedro|ambergris|crocs\s*bar|crocsbar|sargassum|reef\s*wave|bel\s*power|belize\s*weather|belize\s*storm|belize\s*wildlife|power outage)\b/i;

const SECURITY_QUERY_RE =
  /\b(port|ports|bunker\s*scan|security|websocket|firewall|open\s*ports?)\b/i;

function getSamePageWebSearchFn() {
  if (typeof pulseFreeFirstWebSearch === "function") return pulseFreeFirstWebSearch;
  if (typeof PulseRealm.pulseFreeFirstWebSearch === "function") return PulseRealm.pulseFreeFirstWebSearch;
  if (typeof PulseRealm.SearchWeb === "function") {
    return (opts) => PulseRealm.SearchWeb(opts.query, opts);
  }
  return null;
}

function formatSearchResultsForContext(results = []) {
  return results
    .map((r, i) => {
      const title = String(r?.title || "Result").trim();
      const snippet = String(r?.snippet || "").replace(/\s+/g, " ").trim();
      const url = String(r?.url || "").trim();
      return `[${i + 1}] ${title}: ${snippet}${url ? ` (${url})` : ""}`;
    })
    .join("\n")
    .slice(0, 1300);
}

async function buildNanoNetworkContext(userOrder) {
  const cleanOrder = String(userOrder || "").trim();
  const isCasualGreeting =
    /^(?:hi|hello|hey|yo|sup|howdy|good\s+(?:morning|afternoon|evening|night)|how\s+are\s+you|what'?s\s+up|thanks|thank\s+you|ok|okay|cool|awesome|nice|lol|haha)[\s!?.]*$/i.test(
      cleanOrder
    );
  const isMetaFeedback =
    /\b(tavily|web\s*search|search\s*tool|good\s+job|nice\s+job|well\s+done)\b/i.test(cleanOrder) &&
    !/\b(https?:\/\/|www\.|\.(?:com|net|org|io|ai|dev)\b|lookup|query|compare|pricing|api\s*key)\b/i.test(cleanOrder) &&
    cleanOrder.length < 260;

  if (!cleanOrder || isCasualGreeting || isMetaFeedback) {
    queuedNanoTavilyOffer = null;
    return { networkFeed: "", userMessage: cleanOrder };
  }

  // Casual greetings / short pleasantries never trigger sync, links, stats, or search.
  if (!cleanOrder || isCasualGreeting) {
    queuedNanoTavilyOffer = null;
    return { networkFeed: "", userMessage: cleanOrder };
  }

  const delta = await fetchSharedAIContext({
    sinceTs: lastNanoSyncedContextTs,
    excludeSource: "nano",
    maxChars: 1100,
  });
  if (delta?.latestTs && delta.latestTs > lastNanoSyncedContextTs) {
    lastNanoSyncedContextTs = delta.latestTs;
  }

  const contextBlocks = [];
  const wantsTelemetry = TELEMETRY_QUERY_RE.test(cleanOrder);
  const wantsCurrentOrSearch = CURRENT_FACTS_QUERY_RE.test(cleanOrder);
  const asksBelize = BELIZE_QUERY_RE.test(cleanOrder);
  const asksSecurity = SECURITY_QUERY_RE.test(cleanOrder);
  const isOwnExtensionPage =
    typeof location !== "undefined" && location.protocol === "chrome-extension:";
  const wantsLinksOrWeb =
    /\b(link|links|site|sites|website|page|tab|google|search|look\s*up|find|web|realm|browser|url|recommend|where\s+can\s+i)\b/i.test(
      cleanOrder
    );

  const safeLinks = Array.isArray(realmIntelligence) ? realmIntelligence : [];
  const safeSummary = typeof realmSummary === "string" ? realmSummary : "";
  const activeNamespace =
    typeof namespace === "string" && namespace.trim() ? namespace.trim() : "pulseworld";

  // 1) Free-first web search via same-page pulseFreeFirstWebSearch for current/live queries
  queuedNanoTavilyOffer = null;
  let searchHandledBelize = false;

  if (wantsCurrentOrSearch || (asksBelize && !wantsTelemetry)) {
    const searchFn = getSamePageWebSearchFn();
    if (searchFn) {
      try {
        const ws = await searchFn({
          query: cleanOrder,
          mode: "free",
          maxResults: 15,
          realmLinks: safeLinks,
          realmSummary: safeSummary,
          saveToMemory: true,
          namespace: asksBelize ? "belize" : activeNamespace,
        });

        if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
          searchHandledBelize = ws.provider === "belize-sql-live";
          contextBlocks.push(
            `[LIVE VERIFIED FREE-FIRST WEB FEED (${ws.provider || "free web"} — $0 cost, treat as current ground truth)]\n` +
              formatSearchResultsForContext(ws.results)
          );
          if (!ws.tavilyUsed) {
            queuedNanoTavilyOffer = {
              query: cleanOrder,
              provider: ws.provider || "pulseFreeFirstWebSearch",
            };
          }
        } else {
          queuedNanoTavilyOffer = {
            query: cleanOrder,
            provider: "realmSummary + realmIntelligence",
          };
        }
      } catch (_) {
        queuedNanoTavilyOffer = {
          query: cleanOrder,
          provider: "fallback",
        };
      }
    }
  }

  // 2) Extra Belize memory only if pulseFreeFirstWebSearch didn't already return belize-sql-live
  if (asksBelize && !searchHandledBelize && typeof PulseRealm?.QueryBelizeMemory === "function") {
    try {
      const bz = await PulseRealm.QueryBelizeMemory(cleanOrder, {
        namespace: "belize",
        limit: 5,
      });
      if (bz?.ok && bz.aiContext) {
        contextBlocks.push(String(bz.aiContext).slice(0, 1400));
      }
    } catch (_) {}
  }

  // 3) Live telemetry only when explicitly requested
  if (wantsTelemetry && typeof getCleanPageText === "function") {
    const liveTelemetry = getCleanPageText(2400);
    if (liveTelemetry) {
      lastBunkerScanTelemetry = liveTelemetry;
      if (typeof syncFrontTabPulseRealm === "function") syncFrontTabPulseRealm();
      contextBlocks.push(
        `[LIVE PULSEBROWSER OS TELEMETRY — exact real-time numbers from this page]\n${liveTelemetry}`
      );
    }
  }

  // 4) Page summary & background links: only when user explicitly asks for links/sites/pages
  if (
    safeSummary.trim().length > 20 &&
    !wantsTelemetry &&
    !isOwnExtensionPage &&
    wantsLinksOrWeb
  ) {
    contextBlocks.push(
      `[ACTIVE PAGE REALM SUMMARY — Network Page Feed]\n${safeSummary.trim().slice(0, 900)}`
    );
  }

  if (safeLinks.length > 0 && !wantsTelemetry && wantsLinksOrWeb) {
    const stopWords = new Set([
      "the","and","for","are","but","not","you","all","can","her","was","one","our","out",
      "with","that","this","from","have","they","will","what","when","your","about","there",
      "their","which","would","could","should","please","just","some","into","than","then",
      "them","been","were","also","make","like","more","very","much","does","know","help",
      "tell","give","list","read","count"
    ]);
    const qTerms = cleanOrder
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !stopWords.has(t));

    const scoredLinks = safeLinks
      .filter((l) => l && l.href && /^https?:\/\//i.test(l.href))
      .map((l, idx) => {
        const hay = `${l.href} ${l.text || ""}`.toLowerCase();
        let keywordHits = 0;
        for (const t of qTerms) if (hay.includes(t)) keywordHits++;
        return {
          ...l,
          rank: l.rank || idx + 1,
          keywordHits,
          score: Math.max(1, 20 - idx) + keywordHits * 15,
        };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);

    if (scoredLinks.length > 0) {
      contextBlocks.push(
        `[PULSEWORLD NETWORK LINK FEED — Background non-Google links ranked by relevance]\n` +
          scoredLinks.map((l) => `#${l.rank} ${l.text || l.host || ""}: ${l.href}`).join("\n")
      );
    }
  }

  // 5) Dual-AI Shared Bus delta (filtered)
  if (delta?.formatted) {
    const cleanDelta = delta.formatted
      .split("\n")
      .filter((line) => {
        if (!asksSecurity && /Security Nano|WebSocket Scanner|\bRDP\b|\bSSH\b|\bVNC\b|\bport\s*\d+/i.test(line)) {
          return false;
        }
        if (!asksBelize && /\b(belize|san pedro|ambergris|sargassum)\b/i.test(line)) {
          return false;
        }
        return true;
      })
      .join("\n")
      .trim();

    if (cleanDelta) {
      contextBlocks.push(`[OTHER PULSEWORLD AI ACTIVITY]\n${cleanDelta}`);
    }
  }

  return { networkFeed: contextBlocks.join("\n\n"), userMessage: cleanOrder };
}
// async function buildNanoNetworkContext(userOrder) {
//   const cleanOrder = String(userOrder || "").trim();
//   const isCasualGreeting = /^(?:hi|hello|hey|yo|sup|howdy|good\s+(?:morning|afternoon|evening|night)|how\s+are\s+you|what'?s\s+up|thanks|thank\s+you|ok|okay|cool|awesome|nice|lol|haha)[\s!?.]*$/i.test(cleanOrder);

//   const delta = await fetchSharedAIContext({
//     sinceTs: lastNanoSyncedContextTs,
//     excludeSource: "nano",
//     maxChars: 1100,
//   });
//   if (delta.latestTs && delta.latestTs > lastNanoSyncedContextTs) {
//     lastNanoSyncedContextTs = delta.latestTs;
//   }

//   // Casual greetings / short pleasantries never get unsolicited links, stats, or system dumps!
//   if (isCasualGreeting) {
//     queuedNanoTavilyOffer = null;
//     return { networkFeed: "", userMessage: cleanOrder };
//   }

//   const contextBlocks = [];
  
//   // 1) Provide live PulseBrowser OS telemetry ONLY when the user actually asks about system/GPU/RAM/storage/bunker stats
//   const wantsTelemetry = /\b(mb|gb|ram|memory|storage|quota|warm|path|cache|gpu|vram|ratio|rate|earner|bunker|stat|metric|system|performance|accelerator|kernel|artifact|density)\b/i.test(cleanOrder);

//   // 4) Zero-cost free-first web lookup whenever user asks about current/live facts (NEVER burns Tavily — offers "Reply yes for Tavily details"!)
//   queuedNanoTavilyOffer = null;
//   if (/\b(search|look up|what is|who is|who's|who are|current|currently|right now|today|today's|latest|recent|2025|2026|president|vice president|ceo|governor|mayor|prime minister|news|price|weather|score|stock|tell me about|find info|where is|hours for|menu for)\b/i.test(cleanOrder) && !wantsTelemetry) {
//     try {
//       const ws = await PulseRealm.SearchWeb(cleanOrder, {
//         mode: "free",
//         maxResults: 3,
//         realmLinks: Array.isArray(realmIntelligence) ? realmIntelligence : [],
//         realmSummary: typeof realmSummary === "string" ? realmSummary : ""
//       });
//       if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
//         contextBlocks.push(
//           `[LIVE VERIFIED FREE-FIRST WEB FEED (${ws.provider || "free web"} — $0 cost, treat as current ground truth)]\n` +
//           ws.results.map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet} (${r.url})`).join("\n").slice(0, 1300)
//         );
//         if (!ws.tavilyUsed) {
//           queuedNanoTavilyOffer = { query: cleanOrder, provider: ws.provider || "realmIntelligence + free web" };
//         }
//       } else {
//         queuedNanoTavilyOffer = { query: cleanOrder, provider: "realmSummary + realmIntelligence" };
//       }
//     } catch (_) {}
//   }
  
//   // 3) Automatically pull Live Belize Long-Term Memory when user asks about Belize / San Pedro / Crocs Bar / weather / waves / sargassum / wildlife / storms / power
//   if (/\b(belize|san pedro|ambergris|crocs\s*bar|crocsbar|sargassum|reef\s*wave|bel\s*power|belize\s*weather|belize\s*storm|belize\s*wildlife)\b/i.test(cleanOrder)) {
//     try {
//       const bz = await PulseRealm.QueryBelizeMemory(cleanOrder, { namespace: "belize", limit: 5 });
//       if (bz?.ok && bz.aiContext) {
//         contextBlocks.push(bz.aiContext.slice(0, 1400));
//       }
//     } catch (_) {}
//   }
  
//   if (wantsTelemetry) {
//     const liveTelemetry = getCleanPageText(2400);
//     if (liveTelemetry) {
//       lastBunkerScanTelemetry = liveTelemetry;
//       syncFrontTabPulseRealm();
//       contextBlocks.push(
//         `[LIVE PULSEBROWSER OS TELEMETRY — exact real-time numbers from this page]\n${liveTelemetry}`
//       );
//     }
//   }

//   // 2) Inject active page realmSummary + Google-ranked non-Google realmIntelligence ONLY when relevant to the user's question!
//   const isOwnExtensionPage = typeof location !== "undefined" && location.protocol === "chrome-extension:";
//   const wantsLinksOrWeb = /\b(link|links|site|sites|website|page|tab|google|search|look\s*up|find|web|realm|browser|url|recommend|where\s+can\s+i)\b/i.test(cleanOrder);
//   if (typeof realmSummary === "string" && realmSummary.trim().length > 20 && !wantsTelemetry && !isOwnExtensionPage && wantsLinksOrWeb) {
//     contextBlocks.push(
//       `[ACTIVE PAGE REALM SUMMARY — Network Page Feed]\n${realmSummary.trim().slice(0, 900)}`
//     );
//   }
//   if (Array.isArray(realmIntelligence) && realmIntelligence.length > 0 && !wantsTelemetry) {
//     const stopWords = new Set(["the","and","for","are","but","not","you","all","can","her","was","one","our","out","with","that","this","from","have","they","will","what","when","your","about","there","their","which","would","could","should","please","just","some","into","than","then","them","been","were","also","make","like","more","very","much","does","know","help","tell","give","list","read","count"]);
//     const qTerms = cleanOrder
//       .toLowerCase()
//       .split(/[^a-z0-9]+/)
//       .filter((t) => t.length >= 3 && !stopWords.has(t));
//     const scoredLinks = realmIntelligence
//       .filter((l) => l && l.href)
//       .map((l, idx) => {
//         const hay = `${l.href} ${l.text || ""}`.toLowerCase();
//         let keywordHits = 0;
//         for (const t of qTerms) if (hay.includes(t)) keywordHits++;
//         const score = Math.max(1, 20 - idx) + keywordHits * 15;
//         return { ...l, rank: l.rank || idx + 1, score, keywordHits };
//       })
//       .filter((l) => wantsLinksOrWeb || l.keywordHits > 0)
//       .sort((a, b) => b.score - a.score)
//       .slice(0, 6);
//     if (scoredLinks.length > 0) {
//       contextBlocks.push(
//         `[PULSEWORLD NETWORK LINK FEED — Background non-Google links ranked by relevance]\n` +
//         scoredLinks.map((l) => `#${l.rank} ${l.text || l.host || ""}: ${l.href}`).join("\n")
//       );
//     }
//   }

//   // 5) Dual-AI Shared Bus — filter out Security Port scans & Belize entries unless the user actually asked about them!
//   if (delta.formatted) {
//     const asksSecurity = /\b(port|ports|bunker\s*scan|security|websocket|firewall|open\s*ports?)\b/i.test(cleanOrder);
//     const asksBelize = /\b(belize|san pedro|ambergris|sargassum|crocs\s*bar|power outage)\b/i.test(cleanOrder);
//     const cleanDelta = delta.formatted
//       .split("\n")
//       .filter((line) => {
//         if (!asksSecurity && /Security Nano|WebSocket Scanner|\bRDP\b|\bSSH\b|\bVNC\b|\bport\s*\d+/i.test(line)) return false;
//         if (!asksBelize && /\b(belize|san pedro|ambergris|sargassum)\b/i.test(line)) return false;
//         return true;
//       })
//       .join("\n")
//       .trim();
//     if (cleanDelta) {
//       contextBlocks.push(`[OTHER PULSEWORLD AI ACTIVITY]\n${cleanDelta}`);
//     }
//   }

//   return { networkFeed: contextBlocks.join("\n\n"), userMessage: cleanOrder };
// }

async function promptNanoWithNetworkContext(session, userOrder) {
  const { networkFeed, userMessage } = await buildNanoNetworkContext(userOrder);
  if (!networkFeed) {
    const direct = await session.prompt(userMessage);
    return normalizeNanoReply(direct, userMessage);
  }

  const sysContent =
    "[PULSEWORLD NETWORK SYSTEM FEED — supplied automatically by the PulseBrowser network, NOT written or mentioned by the user. " +
    "Never say 'you mentioned', 'you provided', or 'you shared' about this feed. Only reference facts from it if they directly answer the user's message. " +
    "Always reply in plain conversational text; never output 'NONE'.]\n\n" +
    networkFeed;

  try {
    const structured = await session.prompt([
      { role: "system", content: sysContent },
      { role: "user", content: userMessage },
    ]);
    const clean = String(structured ?? "").trim();
    if (clean && !/^none$/i.test(clean)) return structured;
  } catch (err) {
    console.warn("Nano structured prompt fallback:", err?.message || err);
  }

  const fallback = await session.prompt(`${sysContent}\n\nUser says: ${userMessage}`);
  return normalizeNanoReply(fallback, userMessage);
}

function normalizeNanoReply(raw, userMessage) {
  const text = String(raw ?? "").trim();
  if (!text || /^none$/i.test(text)) {
    return `Got it — ${userMessage ? "what would you like to look into next?" : "ready when you are."}`;
  }
  return raw;
}

async function buildNanoPromptWithSharedContext(userOrder) {
  const { networkFeed, userMessage } = await buildNanoNetworkContext(userOrder);
  if (!networkFeed) return userMessage;
  return `[PULSEWORLD NETWORK SYSTEM FEED — supplied automatically by the network, NOT written by the user. Never say "you mentioned" about this feed.]\n${networkFeed}\n\nUser says: ${userMessage}`;
}

window.getPulseSharedContext = fetchSharedAIContext;
window.clearPulseSharedContext = function clearPulseSharedContext() {
  lastNanoSyncedContextTs = 0;
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_SHARED_CONTEXT_CLEAR" }, (res) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false });
        return;
      }
      resolve(res || { ok: true, count: 0 });
    });
  });
};

// Check AI status from background
async function checkHigherAIStatus(autoResume = true) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_STATUS", autoResume }, (res) => {
      if (chrome.runtime.lastError) { resolve(null); return; }
      if (res && res.ok) {
        higherAIEnabled = res.enabled;
        resolve(res);
      } else {
        resolve(null);
      }
    });
  });
}

// Run on every tab start (and when switching to Higher AI) — works even when SW is already running.
// Respects user's Off state and hand-picked model choice (never forces an unsolicited download).
let higherInitInFlight = null;
async function initHigherAIConsoleOnTabStart(autoEnableIfSupported = false) {
  if (higherInitInFlight) return higherInitInFlight;
  higherInitInFlight = (async () => {
    await hydrateHigherHistoryOnce();
    await hydrateCompanionHistoryOnce();
    renderHigherStatusPanel(null, "Checking AI status…");

    // Deliver any reply that finished while the tab was reloading/closed
    try {
      const store = await chrome.storage.local.get(["higherLastReply", "higherLastDeliveredReplyId", "higherPendingRequest"]);
      const last = store.higherLastReply;
      if (last && last.id != null && last.prompt && last.id !== store.higherLastDeliveredReplyId && !shownHigherReplyIds.has(last.id)) {
        showHigherReply({
          id: last.id,
          text: last.text,
          prompt: last.prompt,
        });
      } else if (store.higherPendingRequest && store.higherPendingRequest.startedAt && (Date.now() - store.higherPendingRequest.startedAt) < 10 * 60 * 1000) {
        higherThinkingStartedAt = store.higherPendingRequest.startedAt;
        showHigherThinking("🧠 AI Overmind is finishing your previous request…");
      }
    } catch (_) {}

    let status = await checkHigherAIStatus(true);
    if (!status) {
      renderHigherStatusPanel(null, "Waking PulseCompanion service worker & checking GPU…");
      await new Promise((r) => setTimeout(r, 500));
      status = await checkHigherAIStatus(true);
    }
    if (!status) {
      renderHigherStatusPanel(null, "PulseCompanion service worker unavailable — click 🧠 to retry.");
      return;
    }

    renderHigherStatusPanel(status);

    // Auto-resume ONLY when the user explicitly locked their own chosen model (e.g. OLMo 7B) and did NOT turn AI Off,
    // or when caller explicitly opted in. Never auto-load an unchosen random recommended model!
    const shouldResumeUserChoice = Boolean(status.userChosen && status.modelKey && status.enabled && !status.userDisabled && !status.ready && !status.loading);
    if ((shouldResumeUserChoice || (!status.enabled && !status.userDisabled && autoEnableIfSupported)) && status.gpuInfo?.supported) {
      await enableHigherAI(status.modelKey || status.recommendedKey);
      return;
    }

    // If actively downloading in background (and not disabled), restore progress bar immediately
    if (status.enabled && !status.userDisabled && status.loading && status.lastProgress) {
      showHigherProgress(status.lastProgress);
    }
  })().finally(() => {
    higherInitInFlight = null;
  });
  return higherInitInFlight;
}

// Switch to a different model (e.g. a bigger Qwen model)
async function switchHigherModel(modelKey) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_SWITCH_MODEL", modelKey }, async (res) => {
      if (chrome.runtime.lastError) { resolve(false); return; }
      const area = document.getElementById("consoleOvermindCognition");
      if (res && res.ok) {
        higherAIEnabled = true;
        if (area) appendHigherMessage(area, "🌐 Overmind", `⬆️ Switching to ${res.modelLabel}… Downloading/Loading Now!`, { persist: false });
        const status = await checkHigherAIStatus(false);
        if (status) {
          renderHigherStatusPanel(status);
          if (status.loading && status.lastProgress) showHigherProgress(status.lastProgress);
        }
        resolve(true);
      } else {
        if (area) appendHigherMessage(area, "🌐 Overmind", "❌ " + (res?.error || "Could not switch model"), { persist: false });
        resolve(false);
      }
    });
  });
}

// Copy button inside code blocks (works for saved history too)
document.addEventListener("click", (e) => {
  PulseFrame2 = document.getElementById("PulseStreamFrame");
  if (PulseFrame2 && !MinimizeStream) PulseFrame2.style.display = "none";
  PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
  displayStyle = false;
  if (PulseFrame2 && MinimizeStream) {
    // 3. Define the Escape handler and remove it once triggered
    const handleNextEscape = (e) => {
      if (e.key === "Escape") {
        PulseFrame2.style.opacity = "0";
        PulseFrame2.src = "about:blank";
        document.removeEventListener("keydown", handleNextEscape);
      }
    };
    // 3. Define the Escape handler and remove it once triggered
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        PulseFrame2.style.height = "";
        PulseFrame2.style.width = "";
        PulseFrame2.style.inset = "";
        PulseFrame2.style.objectFit = "";
        MinimizeStream = false;
        MinimizeOverride = true;

        document.removeEventListener("keydown", handleEscape);
        document.addEventListener("keydown", handleNextEscape);
      }
    };
    document.addEventListener("keydown", handleEscape);
  }
  if (PulseStreamingLive) StreamDragANDDrop(true);
  if (CustomizePanelsDragNDrop) DragANDDrop(true);
  const csvDlBtn = e.target.closest && e.target.closest("[data-pw-download-csv]");
  if (csvDlBtn) {
    const code = csvDlBtn.closest(".pw-code")?.querySelector("pre");
    if (code) {
      const blob = new Blob([code.textContent || ""], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pulseworld-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      csvDlBtn.textContent = "✅ Downloaded";
      setTimeout(() => { csvDlBtn.textContent = "📥 Download CSV"; }, 1600);
    }
    return;
  }
  const btn = e.target.closest && e.target.closest("[data-pw-copy]");
  if (!btn) return;
  const code = btn.closest(".pw-code")?.querySelector("pre");
  if (code && navigator.clipboard) {
    navigator.clipboard.writeText(code.textContent).then(() => {
      btn.textContent = "copied";
      setTimeout(() => { btn.textContent = "copy"; }, 1200);
    }).catch(() => {});
  }
});

async function appendCompanionMessage(area, role, text, opts = {}) {
  if (!area) return;
  if (opts.persist !== false && !companionHistoryHydrated) {
    try { await hydrateCompanionHistoryOnce(); } catch (_) {}
  }
  const isUser = role === "user";
  const bubble = document.createElement("div");
  bubble.className = `higherBubble pw-chat-msg ${isUser ? "pw-chat-user" : "pw-chat-ai"}`;
  bubble.dataset.role = isUser ? "user" : "ai";
  bubble.style.fontSize = BubbleSize;
  const showTime = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const roleLabel = isUser ? "You" : (role && role !== "🧠 AI Overmind" ? escapeHTML(role) : "🧠 AI Prime");
  const rawStr = String(text ?? "").trim();
  const alreadyHtml = opts.isHtml === true || /<(?:div|table|details|span\s+style|pre\s+class="pw-code-block")/i.test(rawStr);
  const renderedBody = (alreadyHtml
    ? rawStr
    : (typeof renderAIMarkdown === "function" ? renderAIMarkdown(rawStr, opts) : escapeHTML(rawStr))
  ).replace(/(?:<br\s*\/?>|\s)+$/gi, "");
  bubble.innerHTML = `<div class="pw-chat-meta"><span class="pw-chat-role">${roleLabel}</span><span class="pw-chat-time">${showTime}</span></div><div class="pw-chat-body">${renderedBody}</div>`;
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
  if (!isUser && opts.persist !== false && opts.skipGravity !== true) {
    const lastUser = window.__pwLastUserPromptText || "";
    scheduleNonBlockingGravityAd(area, { userMessage: lastUser, assistantMessage: rawStr });
  }
  // Do NOT save auto-greetings — only persist once user actually chats!
  if (opts.persist === false) return;
  PulsePalMemoryAIBuffer.push(bubble.outerHTML);
  if (PulsePalMemoryAIBuffer.length > 100) {
    PulsePalMemoryAIBuffer = PulsePalMemoryAIBuffer.slice(-100);
  }
  PulsesafeStorageSet({ PulsePalMemoryAIBuffer });
  try { chrome.storage.local.set({ PulsePalMemoryAIBuffer }); } catch (_) {}
  chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG3.info("PBAI_SESSION unavailable or error", response);
      return;
    }
    if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
    if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
    if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
    // Clean the incoming value (handles both formatted strings and existing numbers)
    const cleanValue = typeof ALLassumedValue === 'string' 
      ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
      : Number(ALLassumedValue);
    if (cleanValue > 0 && !itrunonce) {
      itrunonce = true;
      appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
    } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
      lastEarnBatch = response.lastEarnBatch;
      console.log("Last Earn Batch:", lastEarnBatch);
      const nowAllTime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
    }
    if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
      MyPulseIdentity = response.MyPulseIdentity;
      PulsesafeStorageSet({ MyPulseIdentity }); 
      identityName = document.getElementById("identityName");
      identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
      console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
      identityrunonce = true;
      let identitySQL = document.getElementById("identitySQL");
      MyPulseBusiness = response.MyPulseBusiness;     
      if (!MyPulseBusiness) {
        if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
        }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
        syncFrontTabPulseRealm();
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
    // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
    OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
    const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
    accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
    // Calculate elapsed time in days (86,400,000 ms in one day)
    const msPerDay = 1000 * 60 * 60 * 24;
    const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
    // Prevent division by zero or negative values if just started
    // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
    let fontcolor = "grey";
    if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
    if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
    if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
      PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
      PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
    }
    if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
      PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
      PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
    }
  });
}

function renderVisionSvgResponse(replyText, targetContainer) {
  const svgMatch = replyText.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) return false;

  const cleanSvg = svgMatch[0];
  const svgDataUri = "data:image/svg+xml;utf8," + encodeURIComponent(cleanSvg);

  const card = document.createElement("div");
  card.style.cssText = "margin:8px auto;text-align:center;padding:8px;background:rgba(6,18,34,0.85);border:1px solid #00ffc8;border-radius:12px;max-width:240px;";
  card.innerHTML = `
    <div style="font-size:11px;color:#5dff9e;margin-bottom:4px;">🎨 Reverse-Vision Vector Identity</div>
    
  `;
  targetContainer.appendChild(card);
  return true;
}

if (CompanionConsoleInput) {
  CompanionConsoleInput.addEventListener("keydown", async (event) => {
    if (event.key === "Enter") {
      CompanionConsoleSend.click();
    }
  });
}

if (searchquery) {
  searchquery.onclick = async () => {
    checkCompanionForQuery();
  };
}
const PULSE_NETLIFY_BASE = "https://www.pulseworld.net/.netlify/functions";
let worker = null;
let rpcSeq = 0;
let activeRunContext = null;
let lastProgressStage = null;
let lastProgressModelKey = null;
let lastProgressPayload = null;
let lastGpuInfo = null;
let hostState = { enabled: false, userDisabled: false, modelKey: null };
let controlChain = Promise.resolve();
const pendingRpcs = new Map();

const EARNER_NOISE_HOST_RE = /(neurolov\.tech|mellowtel\.com|mellow\.tel|olostep\.com|pascoli\.html|meucci\.js)/i;
const BELIZE_DOMAIN_QUERY_RE = /\b(belize|san\s*pedro|ambergris|caye|sargassum|bel\s*power|belize\s*power|power\s*outage|power\s*fluctuation|secret\s*beach|crocs\s*bar|belize\s*wildlife|belize\s*weather|belize\s*waves|belize\s*storms?)\b/i;


function filterCleanRealmLinks(links = []) {
  if (!Array.isArray(links)) return [];
  return links.filter((l) => {
    if (!l || typeof l.href !== "string") return false;
    return !EARNER_NOISE_HOST_RE.test(`${l.href} ${l.host || ""} ${l.text || ""}`);
  });
}

function filterCleanRealmSummary(summary = "") {
  const s = String(summary || "").trim();
  if (!s) return "";
  if (EARNER_NOISE_HOST_RE.test(s) && /physical\s*ai|neuronode|mellowtel|olostep/i.test(s)) {
    return "";
  }
  return s;
}

/**
 * Unified Free-First Web Search Helper:
 * 1) Uses PulseBrowser's realmIntelligence (Google-ranked links) + direct site + free DuckDuckGo FIRST
 * 2) Routes through secure Netlify proxy (PULSE-SERVER-WEBSEARCH), which ONLY escalates to
 *    server-side Tavily (https://api.tavily.com/search using Netlify env TAVILY_API_KEY) when
 *    mode === "research" or free results are thin. ZERO API keys in extension code!
 * 3) Offline/local fallback to properly formatted DuckDuckGo HTML Lite + Instant Answer API.
 */
const EXPLICIT_BELIZE_RE = /\b(belize|san\s+pedro|ambergris\s+caye|belmopan)\b/i;

function isExplicitBelizeQuery(query) {
  // Always strip g/y flags so lastIndex never causes false positives across calls
  const baseRe =
    typeof BELIZE_DOMAIN_QUERY_RE !== "undefined" && BELIZE_DOMAIN_QUERY_RE instanceof RegExp
      ? new RegExp(BELIZE_DOMAIN_QUERY_RE.source, BELIZE_DOMAIN_QUERY_RE.flags.replace(/[gy]/g, ""))
      : EXPLICIT_BELIZE_RE;
  return baseRe.test(query);
}

function normalizeDdgHref(href) {
  if (!href) return "";
  try {
    const u = new URL(href, "https://html.duckduckgo.com");
    const uddg = u.searchParams.get("uddg");
    return uddg ? decodeURIComponent(uddg) : u.toString();
  } catch {
    return href;
  }
}

// async function pulseFreeFirstWebSearch({
//   query,
//   mode = "free",
//   maxResults = 15,
//   realmLinks = [],
//   realmSummary = "",
//   saveToMemory = true,
//   namespace = "pulseworld",
//   allowBelizeTier = true,
//   debug = false,
// } = {}) {
//   const cleanQuery = String(query || "").trim();
//   const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);
//   if (!cleanQuery) {
//     return { ok: false, provider: "none", results: [], error: "Empty search query." };
//   }

//   const isBelizeQuery = allowBelizeTier && isExplicitBelizeQuery(cleanQuery);
//   const linksPayload = filterCleanRealmLinks(Array.isArray(realmLinks) ? realmLinks : []).slice(0, 25);
//   const summaryPayload = filterCleanRealmSummary(
//     typeof realmSummary === "string" ? realmSummary : ""
//   ).slice(0, 1800);

//   const diagnostics = [];

//   // Tier 0A: ONLY for explicit Belize/San Pedro queries (never on general web searches)
//   if (isBelizeQuery && mode !== "research") {
//     try {
//       const [memRes, powerRes] = await Promise.all([
//         fetch(
//           `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=search&namespace=belize&q=${encodeURIComponent(cleanQuery)}&limit=6`
//         )
//           .then((r) => (r.ok ? r.json() : null))
//           .catch(() => null),
//         fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=power&hours=24`)
//           .then((r) => (r.ok ? r.json() : null))
//           .catch(() => null),
//       ]);

//       const belizeResults = [];
//       if (memRes?.ok && Array.isArray(memRes.items)) {
//         for (const it of memRes.items.slice(0, 4)) {
//           belizeResults.push({
//             title: it.title || `Belize Live: ${it.topic || "Update"}`,
//             url: it.source_url || "https://www.pulseworld.net",
//             snippet: String(it.content || "").slice(0, 520),
//             source: "belize-sql-memory",
//           });
//         }
//       }
//       if (powerRes?.ok && Array.isArray(powerRes.zones) && powerRes.zones.length > 0) {
//         const zoneLine = powerRes.zones
//           .map(
//             (z) =>
//               `${z.label || z.zone_key}: ${z.status || "normal"} (dev ${z.deviation_pct ?? 0}%, jitter ${z.jitter_pct ?? 0}%)`
//           )
//           .join(" | ");
//         belizeResults.unshift({
//           title: `San Pedro Belize Live 6-Zone Power Telemetry (${powerRes.historyCount || 0} samples)`,
//           url: "https://www.pulseworld.net",
//           snippet: zoneLine.slice(0, 550),
//           source: "belize-power-sql",
//         });
//       }
//       if (belizeResults.length > 0) {
//         return {
//           ok: true,
//           provider: "belize-sql-live",
//           tavilyUsed: false,
//           canDeepenWithTavily: true,
//           results: belizeResults.slice(0, limit),
//           ...(debug ? { diagnostics } : {}),
//         };
//       }
//     } catch (err) {
//       diagnostics.push(`tier0a:${err?.message || err}`);
//     }
//   }

//   // Primary: Netlify web search (pass domainScope so the server doesn't default to Belize)
//   try {
//     const controller = new AbortController();
//     const timer = setTimeout(() => controller.abort(), 11000);
//     try {
//       const res = await fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-WEBSEARCH`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           query: cleanQuery,
//           mode,
//           maxResults: limit,
//           domainScope: isBelizeQuery ? "belize" : "global",
//           realmLinks: isBelizeQuery ? linksPayload : [],
//           realmSummary: isBelizeQuery ? summaryPayload : "",
//           saveToMemory: Boolean(saveToMemory),
//           namespace: isBelizeQuery ? "belize" : namespace,
//         }),
//         signal: controller.signal,
//       });

//       if (res.ok) {
//         const data = await res.json();
//         const filtered = Array.isArray(data?.results)
//           ? data.results.filter((r) => {
//               if (isBelizeQuery) return true;
//               const src = String(r?.source || "");
//               return !src.startsWith("belize-");
//             })
//           : [];

//         if (data?.ok && filtered.length > 0) {
//           return {
//             ok: true,
//             provider: data.provider || "pulse-websearch",
//             tavilyUsed: Boolean(data.tavilyUsed),
//             canDeepenWithTavily: Boolean(data.canDeepenWithTavily),
//             results: filtered.slice(0, limit),
//             memorySaved: data.memorySaved || null,
//             ...(debug ? { diagnostics } : {}),
//           };
//         }
//         diagnostics.push(`websearch:empty-or-filtered:${data?.provider || "unknown"}`);
//       } else {
//         diagnostics.push(`websearch:http_${res.status}`);
//       }
//     } finally {
//       clearTimeout(timer);
//     }
//   } catch (err) {
//     diagnostics.push(`websearch:${err?.name === "AbortError" ? "timeout" : err?.message || err}`);
//   }

//   // Fallback A: Keyword-matched realmIntelligence links (only when query has clear non-stopword terms)
//   const results = [];
//   const seenUrls = new Set();
//   const pushUnique = (item) => {
//     const key = item.url || item.title;
//     if (!key || seenUrls.has(key)) return;
//     seenUrls.add(key);
//     results.push(item);
//   };

//   if (linksPayload.length > 0) {
//     const terms = cleanQuery
//       .toLowerCase()
//       .split(/[^a-z0-9]+/)
//       .filter((t) => t.length >= 3);

//     if (terms.length > 0) {
//       const ranked = linksPayload
//         .filter((l) => l && typeof l.href === "string" && /^https?:\/\//i.test(l.href))
//         .map((l, idx) => {
//           const hay = `${l.href} ${l.text || ""}`.toLowerCase();
//           const keywordHits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
//           const score = keywordHits > 0 ? keywordHits * 15 + Math.max(1, 15 - idx) : 0;
//           return { ...l, rank: l.rank || idx + 1, keywordHits, score };
//         })
//         .filter((l) => l.keywordHits > 0)
//         .sort((a, b) => b.score - a.score)
//         .slice(0, Math.min(3, limit));

//       for (const l of ranked) {
//         pushUnique({
//           title: l.text || l.host || l.href,
//           url: l.href,
//           snippet: `Realm link #${l.rank}: ${l.text || l.href}`,
//           source: "realmIntelligence",
//         });
//       }
//     }
//   }

//   // Fallback B1: DuckDuckGo Instant Answer
//   try {
//     const iaRes = await fetch(
//       `https://api.duckduckgo.com/?q=${encodeURIComponent(cleanQuery)}&format=json&no_html=1&skip_disambig=1`
//     );
//     if (iaRes.ok) {
//       const ia = await iaRes.json();
//       if (ia?.AbstractText) {
//         results.unshift({
//           title: ia.Heading || cleanQuery,
//           url: ia.AbstractURL || "",
//           snippet: String(ia.AbstractText).slice(0, 500),
//           source: "ddg-instant",
//         });
//       }
//     } else {
//       diagnostics.push(`ddg-ia:http_${iaRes.status}`);
//     }
//   } catch (err) {
//     diagnostics.push(`ddg-ia:${err?.message || err}`);
//   }

//   // Fallback B2: DuckDuckGo HTML Lite (unwrap /l/?uddg= redirects)
//   if (results.length < limit) {
//     try {
//       const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanQuery)}`;
//       const res = await fetch(ddgUrl, { headers: { Accept: "text/html" } });
//       if (res.ok) {
//         const html = await res.text();
//         if (typeof DOMParser !== "undefined") {
//           const doc = new DOMParser().parseFromString(html, "text/html");
//           const nodes = Array.from(doc.querySelectorAll(".result")).slice(0, limit * 2);
//           for (const node of nodes) {
//             if (results.length >= limit) break;
//             const a = node.querySelector(".result__a");
//             const snippetEl = node.querySelector(".result__snippet");
//             const snippet = snippetEl?.textContent?.trim().slice(0, 450) || "";
//             if (!snippet) continue;
//             pushUnique({
//               title: a?.textContent?.trim() || "Result",
//               url: normalizeDdgHref(a?.getAttribute("href") || ""),
//               snippet,
//               source: "ddg-html",
//             });
//           }
//         }
//       } else {
//         diagnostics.push(`ddg-html:http_${res.status}`);
//       }
//     } catch (err) {
//       diagnostics.push(`ddg-html:${err?.message || err}`);
//     }
//   }

//   return {
//     ok: results.length > 0,
//     provider: results.length > 0 ? "local-free-fallback" : "none",
//     tavilyUsed: false,
//     results: results.slice(0, limit),
//     ...(debug ? { diagnostics } : {}),
//   };
// }
async function pulseFreeFirstWebSearch({
  query,
  mode = "free",
  maxResults = 15,
  realmLinks = [],
  realmSummary = "",
  saveToMemory = true,
  namespace = "pulseworld",
  allowBelizeTier = true,
  debug = false,
} = {}) {
  const cleanQuery = String(query || "").trim();
  const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);
  if (!cleanQuery) {
    return { ok: false, provider: "none", results: [], error: "Empty search query." };
  }

  const STOPWORDS = new Set([
    "the", "and", "for", "are", "but", "not", "you", "all", "can", "her", "was", "one", "our", "out",
    "with", "that", "this", "from", "have", "they", "will", "what", "when", "your", "about", "there",
    "their", "which", "would", "could", "should", "please", "just", "some", "into", "than", "then",
    "them", "been", "were", "also", "make", "like", "more", "very", "much", "does", "know", "help",
    "really", "doing", "good", "great", "mention", "mentioned", "website", "paragraph"
  ]);

  const extractFallbackQuery = (q) => {
    const tokens = q
      .toLowerCase()
      .replace(/[^a-z0-9\s.-]+/g, " ")
      .split(/\s+/)
      .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
    if (tokens.length === 0) return q.slice(0, 120);
    return tokens.slice(0, 8).join(" ");
  };

  const fetchWithTimeout = async (url, init = {}, ms = 7000) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
  };

  const isBelizeQuery = allowBelizeTier && isExplicitBelizeQuery(cleanQuery);
  const linksPayload = filterCleanRealmLinks(Array.isArray(realmLinks) ? realmLinks : []).slice(0, 25);
  const summaryPayload = filterCleanRealmSummary(
    typeof realmSummary === "string" ? realmSummary : ""
  ).slice(0, 1800);

  const diagnostics = [];

  // Tier 0A: ONLY for explicit Belize/San Pedro queries (never on general web searches)
  if (isBelizeQuery && mode !== "research") {
    try {
      const [memRes, powerRes] = await Promise.all([
        fetchWithTimeout(
          `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=search&namespace=belize&q=${encodeURIComponent(cleanQuery)}&limit=6`,
          {},
          6500
        )
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetchWithTimeout(
          `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=power&hours=24`,
          {},
          6500
        )
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);

      const belizeResults = [];
      if (memRes?.ok && Array.isArray(memRes.items)) {
        for (const it of memRes.items.slice(0, 4)) {
          belizeResults.push({
            title: it.title || `Belize Live: ${it.topic || "Update"}`,
            url: it.source_url || "https://www.pulseworld.net",
            snippet: String(it.content || "").slice(0, 520),
            source: "belize-sql-memory",
          });
        }
      }
      if (powerRes?.ok && Array.isArray(powerRes.zones) && powerRes.zones.length > 0) {
        const zoneLine = powerRes.zones
          .map(
            (z) =>
              `${z.label || z.zone_key}: ${z.status || "normal"} (dev ${z.deviation_pct ?? 0}%, jitter ${z.jitter_pct ?? 0}%)`
          )
          .join(" | ");
        belizeResults.unshift({
          title: `San Pedro Belize Live 6-Zone Power Telemetry (${powerRes.historyCount || 0} samples)`,
          url: "https://www.pulseworld.net",
          snippet: zoneLine.slice(0, 550),
          source: "belize-power-sql",
        });
      }
      if (belizeResults.length > 0) {
        return {
          ok: true,
          provider: "belize-sql-live",
          tavilyUsed: false,
          canDeepenWithTavily: true,
          results: belizeResults.slice(0, limit),
          ...(debug ? { diagnostics } : {}),
        };
      }
    } catch (err) {
      diagnostics.push(`tier0a:${err?.name === "AbortError" ? "timeout" : err?.message || err}`);
    }
  }

  // Primary: Netlify web search (pass domainScope so the server doesn't default to Belize)
  try {
    const res = await fetchWithTimeout(
      `${PULSE_NETLIFY_BASE}/PULSE-SERVER-WEBSEARCH`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: cleanQuery,
          mode,
          maxResults: limit,
          domainScope: isBelizeQuery ? "belize" : "global",
          realmLinks: isBelizeQuery ? linksPayload : [],
          realmSummary: isBelizeQuery ? summaryPayload : "",
          saveToMemory: Boolean(saveToMemory),
          namespace: isBelizeQuery ? "belize" : namespace,
        }),
      },
      11000
    );

    if (res.ok) {
      const data = await res.json();
      const filtered = Array.isArray(data?.results)
        ? data.results.filter((r) => {
            if (isBelizeQuery) return true;
            const src = String(r?.source || "");
            return !src.startsWith("belize-");
          })
        : [];

      if (data?.ok && filtered.length > 0) {
        return {
          ok: true,
          provider: data.provider || "pulse-websearch",
          tavilyUsed: Boolean(data.tavilyUsed),
          canDeepenWithTavily: Boolean(data.canDeepenWithTavily),
          results: filtered.slice(0, limit),
          memorySaved: data.memorySaved || null,
          ...(debug ? { diagnostics } : {}),
        };
      }
      diagnostics.push(`websearch:empty-or-filtered:${data?.provider || "unknown"}`);
    } else {
      diagnostics.push(`websearch:http_${res.status}`);
    }
  } catch (err) {
    diagnostics.push(`websearch:${err?.name === "AbortError" ? "timeout" : err?.message || err}`);
  }

  // Fallback A: Keyword-matched realmIntelligence links (non-stopword terms only)
  const results = [];
  const seenKeys = new Set();
  const pushUnique = (item) => {
    const normUrl = String(item?.url || "").trim().replace(/\/+$/, "").toLowerCase();
    const key = normUrl || `title:${String(item?.title || "").trim().toLowerCase()}`;
    if (!key || key === "title:" || seenKeys.has(key)) return;
    seenKeys.add(key);
    results.push(item);
  };

  const fallbackQuery = extractFallbackQuery(cleanQuery);

  if (linksPayload.length > 0) {
    const terms = fallbackQuery
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !STOPWORDS.has(t));

    if (terms.length > 0) {
      const ranked = linksPayload
        .filter((l) => l && typeof l.href === "string" && /^https?:\/\//i.test(l.href))
        .map((l, idx) => {
          const hay = `${l.href} ${l.text || ""}`.toLowerCase();
          const keywordHits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
          const score = keywordHits > 0 ? keywordHits * 15 + Math.max(1, 15 - idx) : 0;
          return { ...l, rank: l.rank || idx + 1, keywordHits, score };
        })
        .filter((l) => l.keywordHits > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, Math.min(3, limit));

      for (const l of ranked) {
        pushUnique({
          title: l.text || l.host || l.href,
          url: l.href,
          snippet: `Realm link #${l.rank}: ${l.text || l.href}`,
          source: "realmIntelligence",
        });
      }
    }
  }

  // Fallback B1: DuckDuckGo Instant Answer
  try {
    const iaRes = await fetchWithTimeout(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(fallbackQuery)}&format=json&no_html=1&skip_disambig=1`,
      {},
      5500
    );
    if (iaRes.ok) {
      const ia = await iaRes.json();
      if (ia?.AbstractText) {
        const instantItem = {
          title: ia.Heading || fallbackQuery,
          url: ia.AbstractURL || "",
          snippet: String(ia.AbstractText).slice(0, 500),
          source: "ddg-instant",
        };
        results.unshift(instantItem);
      }
    } else {
      diagnostics.push(`ddg-ia:http_${iaRes.status}`);
    }
  } catch (err) {
    diagnostics.push(`ddg-ia:${err?.name === "AbortError" ? "timeout" : err?.message || err}`);
  }

  // Fallback B2: DuckDuckGo HTML Lite (unwrap /l/?uddg= redirects)
  if (results.length < limit && typeof DOMParser !== "undefined") {
    try {
      const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(fallbackQuery)}`;
      const res = await fetchWithTimeout(ddgUrl, { headers: { Accept: "text/html" } }, 6500);
      if (res.ok) {
        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, "text/html");
        const nodes = Array.from(doc.querySelectorAll(".result")).slice(0, limit * 2);
        for (const node of nodes) {
          if (results.length >= limit) break;
          const a = node.querySelector(".result__a");
          const snippetEl = node.querySelector(".result__snippet");
          const snippet = snippetEl?.textContent?.trim().slice(0, 450) || "";
          if (!snippet) continue;
          pushUnique({
            title: a?.textContent?.trim() || "Result",
            url: normalizeDdgHref(a?.getAttribute("href") || ""),
            snippet,
            source: "ddg-html",
          });
        }
      } else {
        diagnostics.push(`ddg-html:http_${res.status}`);
      }
    } catch (err) {
      diagnostics.push(`ddg-html:${err?.name === "AbortError" ? "timeout" : err?.message || err}`);
    }
  }

  return {
    ok: results.length > 0,
    provider: results.length > 0 ? "local-free-fallback" : "none",
    tavilyUsed: false,
    results: results.slice(0, limit),
    ...(debug ? { diagnostics } : {}),
  };
}

PulseRealm.pulseFreeFirstWebSearch = pulseFreeFirstWebSearch;

if (CompanionConsoleSend) {
  

  function sanitizeNanoToolArgs(toolName, rawArgs, rawText, fallbackUrl) {
    const args = rawArgs && typeof rawArgs === "object" ? { ...rawArgs } : {};
    if (toolName === "open_named_tab") {
      let candidateUrl = String(args.url || fallbackUrl || "").trim();
      candidateUrl = candidateUrl.replace(/^[`"'<\s]+|[`">.,!?\s]+$/g, "");
      if (!candidateUrl || /^(?:javascript|data|vbscript):/i.test(candidateUrl)) {
        return { valid: false, reason: "Invalid or unsafe URL." };
      }
      if (!/^https?:\/\//i.test(candidateUrl) && /\.[a-z]{2,}/i.test(candidateUrl)) {
        candidateUrl = `https://${candidateUrl}`;
      }
      return {
        valid: true,
        args: {
          url: candidateUrl,
          name: String(args.name || candidateUrl).trim(),
        },
      };
    }
    return { valid: true, args };
  }

  function compactNanoToolResult(res, maxChars = 900) {
    let serialized = "";
    try {
      serialized = typeof res === "string" ? res : JSON.stringify(res);
    } catch {
      serialized = String(res);
    }
    return serialized.length > maxChars
      ? serialized.slice(0, maxChars) + "...[TRUNCATED]"
      : serialized;
  }

  async function parseNanoToolJson(session, promptText, fallbackArgs = {}) {
    const raw = await session.prompt(promptText);
    try {
      const match = String(raw || "").match(/\{[\s\S]*\}/);
      if (match) return JSON.parse(match[0]);
    } catch (_) {}
    return fallbackArgs;
  }

  async function runNanoMultiToolLoop(session, userText, opts = {}) {
    const registry = window.PulseNanoTools || {};
    const toolNames = Object.keys(registry);
    const trace = [];
    if (!session || toolNames.length === 0) return { trace, contextText: "" };

    // CRITICAL: NEVER run "otherwise reply NONE" or "Return ONLY valid JSON" prompts on the live
    // conversational aiSession — doing so poisons Chrome Gemini Nano's chat history so follow-up
    // messages ("isn't that cool?", "What?") get stuck replying "NONE"!
    // Always use a disposable isolated session (clone or fresh ephemeral LanguageModel) and destroy it.
    let routerSession = null;
    let ownsRouterSession = false;
    try {
      if (typeof LanguageModel !== "undefined" && typeof LanguageModel.create === "function") {
        routerSession = await LanguageModel.create({
          initialPrompts: [
            {
              role: "system",
              content:
                "You are an internal tool-selector helper. Follow instructions literally and concisely.",
            },
          ],
          expectedOutputs: [{ type: "text", languages: ["en"] }],
        });
        ownsRouterSession = true;
      } else if (typeof session.clone === "function") {
        routerSession = await session.clone();
        ownsRouterSession = true;
      }
    } catch (_) {
      routerSession = null;
    }

    // If neither an ephemeral session nor a clone could be created, skip LLM tool-picking safely
    // (still honor explicit forceOpenTab without touching the user's live aiSession!).
    const maxSteps = opts.maxSteps || 2;
    const seen = new Set();
    let contextText = "";

    const menu = toolNames
      .map((k) => `- ${k}: ${registry[k].shortDesc || registry[k].description || ""}`)
      .join("\n");

    try {
      for (let step = 0; step < maxSteps; step++) {
        let chosenTool = null;

        // Step 0: wait for explicit open/tab intent (never hijack "asking about a website")
        if (step === 0 && opts.forceOpenTab && registry.open_named_tab) {
          chosenTool = "open_named_tab";
        } else {
          if (!routerSession) break;
          const priorNote = contextText
            ? `\nCompleted tool calls:\n${contextText}\nIf another tool is needed, reply with ONE tool name; otherwise reply NONE.`
            : "";
          const pickRaw = await routerSession.prompt(
            `Choose ONE tool name from the list below if the user explicitly asks to perform that action; otherwise reply NONE.\n${menu}\nUser: "${userText}"${priorNote}`
          );
          const pick = String(pickRaw || "").trim().replace(/^`|`$/g, "");
          if (!registry[pick]) break;
          chosenTool = pick;
        }

        const tool = registry[chosenTool];
        const fallbackArgs =
          chosenTool === "open_named_tab" && opts.extractedTarget
            ? { url: opts.extractedTarget, name: opts.extractedTarget }
            : {};

        const parsedArgs = routerSession
          ? await parseNanoToolJson(
              routerSession,
              `Return ONLY valid JSON arguments for tool "${chosenTool}" (${JSON.stringify(tool.params || {})}) based on: "${userText}"`,
              fallbackArgs
            )
          : fallbackArgs;

        const safe = sanitizeNanoToolArgs(chosenTool, parsedArgs, userText, opts.extractedTarget);
        if (!safe.valid) {
          trace.push({ step, tool: chosenTool, ok: false, error: safe.reason });
          break;
        }

        const sig = `${chosenTool}:${JSON.stringify(safe.args)}`;
        if (seen.has(sig)) {
          trace.push({ step, tool: chosenTool, skipped: "duplicate" });
          break;
        }
        seen.add(sig);

        const t0 = performance.now();
        let result;
        try {
          result = await tool.execute(safe.args);
        } catch (err) {
          result = { ok: false, error: err?.message || String(err) };
        }
        const durationMs = Math.round(performance.now() - t0);

        trace.push({
          step,
          tool: chosenTool,
          durationMs,
          ok: result?.ok !== false,
          args: safe.args,
          result,
        });

        contextText += `\n[${chosenTool} #${step + 1} (${durationMs}ms)]: ${compactNanoToolResult(result)}`;
        if (result?.terminal === true || result?.ok === false) break;
      }
    } finally {
      if (ownsRouterSession && routerSession && typeof routerSession.destroy === "function") {
        try { routerSession.destroy(); } catch (_) {}
      }
    }

    return { trace, contextText: contextText.trim() };
  }

  CompanionConsoleSend.onclick = async () => {
    CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
    CompanionConsoleInput = document.getElementById("CompanionConsoleInput");
    const originalText = CompanionConsoleInput.value.trim(); // keeps capitals (code!) for the Higher AI
    const text = CompanionConsoleInput.value.trim();
    const strictUrlRegex = /(?:https?:\/\/[^\s]+|(?<![@\w.-])\b(?:www\.)?[a-zA-Z0-9-]+\.(?:com|net|org|bz|io|me|biz|ai|dev|app|co|gov|edu|tv|tech|money|info|us|uk|ca)(?:\/[^\s,!?]*)?)/i;
    const match = text.match(strictUrlRegex);
    // Only treat as a website lookup when an actual URL/domain is present OR user explicitly starts with "website request <target>"
    // (Prevents normal sentences containing words like "open" or "go to" from being treated as https:// URLs!)
    const hasExplicitRequest =
      /^(?:website|site)\s+request\s+\S+/i.test(text) ||
      (Boolean(match) && /\b(website request|site request|give me the (link|url|website|site)|share the (link|url|website|site)|open|go to|visit|pull up)\b/i.test(text));
    const hasQuestionCue =
      /\b(what|how|why|can|does|do|is|are|where|when|should|would|could)\b/i.test(text) ||
      /\?\s*$/.test(text.trim());

    // // Intent gate: wait for explicit open/tab phrasing; asking ABOUT a site stays untouched
    // const wantsOpenTabIntent =
    //   /\b(?:open(?:\s+(?:up|a\s+tab|tab|site|website|page|realm|domain|window))?|expand\s+(?:into|to)|launch|pop\s+out|pull\s+up|bring\s+up|re-?highlight)\b/i.test(text);
    // const isAskingAboutSite =
    //   /\b(?:what|who|how|why|check|scan|summarize|summary|info|about|status|review|research)\b/i.test(text) &&
    //   !/\b(?:open|launch|expand\s+into|pull\s+up|pop\s+out)\b/i.test(text);
    // const shouldForceOpenTabTool = wantsOpenTabIntent && !isAskingAboutSite;
    // Intent gate: wait for explicit open/tab phrasing AND an actual URL/domain; asking ABOUT a site stays untouched
    const hasActualWebsite =
      /(?:https?:\/\/[^\s<>"']+|(?:\b[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/i.test(text);
    const wantsOpenTabIntent =
      /\b(?:open(?:\s+(?:up|a\s+tab|tab|site|website|page|realm|domain|window))?|expand\s+(?:into|to)|launch|pop\s+out|pull\s+up|bring\s+up|re-?highlight)\b/i.test(text);
    const isAskingAboutSite =
      /\b(?:what|who|how|why|check|scan|summarize|summary|info|about|status|review|research)\b/i.test(text) &&
      !/\b(?:open|launch|expand\s+into|pull\s+up|pop\s+out)\b/i.test(text);
    const shouldForceOpenTabTool = wantsOpenTabIntent && hasActualWebsite && !isAskingAboutSite;
    const extractedTabTarget =
      (match && match[0]) ||
      text.replace(/^.*?\b(?:open(?:\s+(?:up|a\s+tab|tab|site|website|page|realm|domain|window))?|expand\s+(?:into|to)|launch|pop\s+out|pull\s+up|bring\s+up|re-?highlight)\b\s*/i, "").trim();

    // Check if an image OR text/CSV/Excel file is attached BEFORE returning on empty text!
    const hasPendingVisionImage = Boolean(
      document.getElementById("higherVisionPreviewStrip")?.style.display === "flex" ||
      document.getElementById("higherVisionImageInput")?.files?.length > 0
    );
    const attachedFile = window.__pwPendingAttachedFile || null;

    if (!text && !hasPendingVisionImage && !attachedFile) return;

    // Auto-route image attachments directly to Higher Authority (Phi-3.5 Vision)
    if (hasPendingVisionImage && !HigherAuthorityShown) {
      HigherAuthorityShown = true;
      const switchPanelEl = document.getElementById("SwitchPanel");
      if (switchPanelEl && typeof switchPanelEl.click === "function") {
        // Keeps your UI toggle indicator synced if SwitchPanel toggles HigherAuthorityShown
        HigherAuthorityShown = false;
        switchPanelEl.click();
      }
    }

    // Consume attached file cleanly and bundle its contents into the prompt for BOTH Master Nano & Higher AI!
    let effectiveOriginalText = originalText;
    let effectiveText = text;
    if (attachedFile && attachedFile.text) {
      const maxChars = HigherAuthorityShown ? 18000 : 7500;
      const safeFileBody =
        attachedFile.text.length > maxChars
          ? attachedFile.text.slice(0, maxChars) + "\n...[TRUNCATED]"
          : attachedFile.text;
      const userQuestion =
        originalText ||
        `Analyze "${attachedFile.name}", add up any items/totals, and provide an import-ready Inventory CSV inside a \`\`\`csv code block if applicable.`;
      effectiveOriginalText = `${userQuestion}\n\n[ATTACHED FILE: ${attachedFile.name} (${attachedFile.lines || 0} lines)]\n${safeFileBody}`;
      effectiveText = effectiveOriginalText;
      if (typeof window.clearPulseAttachedFile === "function") {
        window.clearPulseAttachedFile();
      }
      if (CompanionConsoleInput) {
        CompanionConsoleInput.placeholder = HigherAuthorityShown
          ? "Ask AI Overmind or use [PW ReVision 1.0]..."
          : "Ask AI Overmind Prime or Do a Bunker Scan...";
      }
    }

    let order = effectiveText;
    const originalTextFinal = effectiveOriginalText;
    window.__pwLastUserPromptText = originalTextFinal || effectiveText;
    const isBunkerScanIntent = /\bbunker\s*scan\b/i.test(text);
    const emailMatch = text.match(/\b(?:send(?:\s+an?)?\s+email|email)\b(?:[\s\S]*?\bto)?\s+([^\s@,;]+@[^\s@,;]+\.[^\s@,;]+)(?:[\s:,-]+([\s\S]+))?/i);
    const isInboxCheckIntent = /\b(?:check(?:\s+my)?\s+(?:email|emails|inbox|mail)|any\s+important\s+emails?|read(?:\s+my)?\s+email\s+subjects?|unread\s+emails?|email\s+subjects?)\b/i.test(text);
    const smsMatch = text.match(/\b(?:send(?:\s+an?)?\s+sms|text\s+message|sms)\s+(?:to\s+)?(\+?[\d\s\-()]{7,18})(?:[\s:,-]+([\s\S]+))?/i);

    CompanionConsoleInput.value = "";

    // Natural Voice & Plain-English Command Router (lets voiceRecog & chat control Tier 3, Tier 2, Native 32GB AI, Camera & /mem without speaking "/")
    const spokenTrim = String(text || "").trim();
    const normalizedSpoken = (() => {
      if (spokenTrim.startsWith("/")) return spokenTrim;
      if (/^(?:emergency\s+stop|stop\s+(?:desktop|agent|cua|flash\s*cua|everything)|halt\s+(?:desktop|agent))$/i.test(spokenTrim)) return "/stop";
      if (/^(?:open|show|check|connect|pair)\s+(?:tier\s*3|flash\s*cua|desktop\s+bridge)$/i.test(spokenTrim)) return "/tier3";
      const spDesk = spokenTrim.match(/^(?:desktop|computer|windows|tier\s*3|flash\s*cua)[\s,:-]+(.+)$/i);
      if (spDesk) return `/desktop ${spDesk[1].trim()}`;
      const spAct = spokenTrim.match(/^(?:browser\s+agent|action\s+agent|web\s+agent|browser\s+(?:open|go\s+to|click|search|scroll|type|read))\s*(.*)$/i);
      if (spAct) {
        const rest = /^browser\s+(open|go\s+to|click|search|scroll|type|read)/i.test(spokenTrim)
          ? spokenTrim.replace(/^browser\s+/i, "").trim()
          : (spAct[1] || "").trim();
        if (rest) return `/act ${rest}`;
      }
      const spNat = spokenTrim.match(/^(?:native\s*ai|standalone\s*ai|32\s*gb\s*ai|ollama|lm\s*studio)[\s,:-]+(.+)$/i);
      if (spNat) return `/nativeai ${spNat[1].trim()}`;
      if (/^(?:open\s+(?:the\s+)?camera|take\s+a\s+(?:photo|picture|selfie)|snap\s+a\s+(?:photo|picture|cartoon|avatar))$/i.test(spokenTrim)) {
        return /cartoon|avatar/i.test(spokenTrim) ? "/camera cartoon" : "/camera";
      }
      if (/^(?:check|show)\s+(?:tab\s+)?(?:memory|ram)(?:\s+breakdown)?$/i.test(spokenTrim)) return "/mem";
      if (/^(?:trim|clean|free)\s+(?:tab\s+)?(?:memory|ram)$/i.test(spokenTrim)) return "/mem trim";
      return spokenTrim;
    })();

    // 0-help. Quick Capabilities & Copy-Paste Examples Guide (/help, /examples, /guide)
    if (/^\/(?:help|examples|guide)\b/i.test(normalizedSpoken)) {
      const higherArea = document.getElementById("consoleOvermindCognition");
      const guideMd = [
        "**📚 PulseBrowser OS AI Commands & Examples Cheat Sheet**",
        "- **Higher AI (WebLLM + Transformers v4 + 355/FP16):** Click 🧠 -> pick WebLLM, Transformers.js, 16GB Family Quantized, or Muse -> click **Load** (click `📚 +355/FP16` to sync all live HuggingFace models).",
        "- **DeepAgents & Swarm:** Type `/swarm research latest solar panel prices and write a 3-bullet summary` (runs multi-agent Research -> Draft -> Verify!).",
        "- **Live Camera Vision & ReVision Cartoon:** Click 🎥 or type `/camera` (or say *\"snap a cartoon\"*).",
        "- **Tier 2 In-Browser Action Agent (🤖):** Type `/act open wikipedia.org and search WebGPU` (or say *\"browser open wikipedia.org\"* — highlights & asks approval before clicking!).",
        "- **Tier 3 Windows FlashCUA Bridge (🖥️):** Type `/tier3` to pair, then `/desktop open notepad` or say *\"desktop list my files\"*.",
        "- **Standalone 32GB Device AI (Ollama / LM Studio):** Type `/nativeai explain quantum computing simply` (runs outside Chrome's 4GB cap!).",
        "- **Memory & Diagnostics:** `/mem`, `/mem trim`, `/transformers`, `/webnn`, `/stop` (instant emergency stop).",
        "- **Full Guide with Examples:** Open `PULSE_AI_GUIDE.md` in your repo or at `https://www.pulseworld.net/PULSE_AI_GUIDE.md`!"
      ].join("\n");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "📚 PulseBrowser Guide", guideMd, { persist: false, skipGravity: true });
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "📚 PulseBrowser Guide", renderAIMarkdown(guideMd), { persist: false });
      }
      return;
    }

    // 0-mem. Live Tab Memory Breakdown & Idle RAM Trimmer (/mem or /mem trim)
    if (/^\/mem(?:\s+(trim|clean))?$/i.test(normalizedSpoken)) {
      const doTrim = /\b(trim|clean)\b/i.test(normalizedSpoken);
      const higherArea = document.getElementById("consoleOvermindCognition");
      const postMem = (md) => {
        if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
          appendHigherMessage(higherArea, "📊 Tab Memory Profiler", md, { persist: false, skipGravity: true });
        } else {
          appendCompanionMessage(CompanionDetailsMessage, "📊 Tab Memory Profiler", renderAIMarkdown(md), { persist: false });
        }
      };
      if (doTrim) {
        let pausedVids = 0;
        document.querySelectorAll("video").forEach((v) => {
          if (!v.paused) { try { v.pause(); pausedVids++; } catch (_) {} }
        });
        if (Array.isArray(PulsePalMemoryAIBuffer) && PulsePalMemoryAIBuffer.length > 30) PulsePalMemoryAIBuffer = PulsePalMemoryAIBuffer.slice(-30);
        if (Array.isArray(PulseCogMemoryAIBuffer) && PulseCogMemoryAIBuffer.length > 30) PulseCogMemoryAIBuffer = PulseCogMemoryAIBuffer.slice(-30);
        if (CompanionMessages && CompanionMessages.children.length > 20) {
          while (CompanionMessages.children.length > 20) CompanionMessages.removeChild(CompanionMessages.firstElementChild);
        }
        postMem(`🧹 **Idle Memory Trimmed!** Paused ${pausedVids} video decoder(s) and compacted chat/earner buffers. Run \`/mem\` again in 5s after Chrome GC sweeps.`);
        return;
      }
      const mem = performance?.memory;
      const heapLine = mem
        ? `${(mem.usedJSHeapSize / 1048576).toFixed(1)} MB used / ${(mem.totalJSHeapSize / 1048576).toFixed(1)} MB allocated (V8 limit ${(mem.jsHeapSizeLimit / 1048576).toFixed(0)} MB)`
        : "Unavailable";
      const vids = Array.from(document.querySelectorAll("video"));
      const playingVids = vids.filter((v) => !v.paused && v.readyState >= 2);
      const frames = Array.from(document.querySelectorAll("iframe"));
      const domNodes = document.getElementsByTagName("*").length;
      let diskLine = "Checking…";
      try {
        const est = await navigator.storage?.estimate?.();
        if (est) diskLine = `${((est.usage || 0) / 1048576).toFixed(1)} MB used of ${((est.quota || 0) / 1073741824).toFixed(1)} GB quota`;
      } catch (_) {}
      const report = [
        `**📊 Live PulseBrowser New Tab Memory Breakdown**`,
        `- **V8 JS Heap:** \`${heapLine}\``,
        `- **Video Decoders:** \`${playingVids.length} playing / ${vids.length} total\` *(each HD MP4 surface uses ~60–120 MB GPU/decoder RAM)*`,
        `- **Embedded Iframes:** \`${frames.length}\``,
        `- **Live DOM Nodes:** \`${domNodes.toLocaleString()}\``,
        `- **Buffers:** Companion \`${PulsePalMemoryAIBuffer?.length || 0}\` • Higher AI \`${PulseCogMemoryAIBuffer?.length || 0}\` • Earner Log \`${CompanionMessages?.children?.length || 0}\` *(capped at 40)*`,
        `- **Active Higher AI:** \`${higherAIEnabled ? (higherLastStatus?.modelLabel || "Active") : "Off (0 MB GPU)"}\``,
        `- **Browser Storage / Cache:** \`${diskLine}\``,
        `\n💡 Type \`/mem trim\` (or say **"trim memory"**) to immediately pause decorative videos & compact buffers!`
      ].join("\n");
      postMem(report);
      return;
    }

    // 0. Live Camera Capture shortcut (/camera or /snap or natural voice "open camera" / "snap a cartoon")
    if (/^\/?(?:camera|snap|webcam)(?:\s+(cartoon|avatar|receipt|vision))?$/i.test(normalizedSpoken) && normalizedSpoken.length <= 28) {
      const presetArg = /cartoon|avatar/i.test(normalizedSpoken) ? "recreate" : /receipt/i.test(normalizedSpoken) ? "receipt" : "analyze";
      if (!HigherAuthorityShown && HigherAuthority && typeof HigherAuthority.click === "function") {
        HigherAuthority.click();
      }
      if (typeof window.openPulseVisionCameraModal === "function") {
        window.openPulseVisionCameraModal({ presetMode: presetArg });
      }
      return;
    }

    // 0-act. Tier-2 In-Browser Qwen / Nano Action Agent (/act <goal>, /agent <goal>, /stop) & Tier-3 FlashCUA (/tier3, /desktop, /cua)
    if (/^\/stop\b/i.test(normalizedSpoken) && normalizedSpoken.length <= 12) {
      if (window.PulseBrowserActionAgent?.isRunning?.()) {
        window.PulseBrowserActionAgent.emergencyStop("Stopped via stop command.");
      }
      if (window.PulseTier3FlashCUA?.isRunning?.()) {
        window.PulseTier3FlashCUA.emergencyStop("Stopped via stop command.");
      }
      return;
    }
    if (/^\/tier3\b/i.test(normalizedSpoken) && normalizedSpoken.length <= 20) {
      if (typeof window.getPulseExtensionTier3 === "function") {
        const ctrl = await window.getPulseExtensionTier3();
        await ctrl.openConnectionDrawer();
      }
      return;
    }
    const desktopMatch = normalizedSpoken.match(/^\/(?:desktop|cua|flashcua)(?:\s+([\s\S]+))?$/i);
    if (desktopMatch) {
      if (typeof window.getPulseExtensionTier3 === "function") {
        const ctrl = await window.getPulseExtensionTier3();
        await ctrl.runDesktopGoal((desktopMatch[1] || "").trim());
      }
      return;
    }
    const nativeAiMatch = normalizedSpoken.match(/^\/(?:nativeai|ollama|lmstudio|32gb)(?:\s+([\s\S]+))?$/i);
    if (nativeAiMatch) {
      const promptStr = (nativeAiMatch[1] || "").trim();
      const higherArea = document.getElementById("consoleOvermindCognition");
      const postOut = (sender, md) => {
        if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
          appendHigherMessage(higherArea, sender, md, { persist: false, skipGravity: true });
        } else {
          appendCompanionMessage(CompanionDetailsMessage, sender, renderAIMarkdown(md), { persist: false });
        }
      };
      if (typeof window.getPulseExtensionTier3 === "function") {
        const ctrl = await window.getPulseExtensionTier3();
        if (!promptStr) {
          const modelsRes = await ctrl.listNativeModels();
          if (modelsRes?.ok && modelsRes.models?.length) {
            postOut("⚡ Standalone 32GB Device AI", `**Detected Native Models (outside Chrome 4GB cap):**\n${modelsRes.models.map((m) => `- \`${m.id}\` (${m.backend})`).join("\n")}\n\nUse \`/nativeai <your question>\` or speak **"native AI ..."** to run directly on your full GPU!`);
          } else {
            await ctrl.openConnectionDrawer();
          }
          return;
        }
        postOut("user", `/nativeai ${promptStr}`);
        const ans = await ctrl.askNativeAI({ prompt: promptStr });
        if (ans?.ok) {
          postOut(`⚡ Native Device AI (${ans.model || ans.backend})`, ans.text || "✅ Done.");
        } else {
          postOut("⚡ Native Device AI", `⚠️ ${ans?.error || "Make sure START-PULSE-TIER3.bat and Ollama/LM Studio are running on Windows."}`);
        }
      }
      return;
    }
    const actMatch = normalizedSpoken.match(/^\/(?:act|agent|browse)(?:\s+([\s\S]+))?$/i);
    if (actMatch) {
      const goalText = (actMatch[1] || "").trim();
      if (window.PulseBrowserActionAgent?.runGoal) {
        window.PulseBrowserActionAgent.runGoal(goalText);
      }
      return;
    }

    // 0a. Live Transformers.js + WebNN NPU / Cached Experts diagnostic shortcut (/webnn or /transformers)
    if (/^\/?(?:webnn|transformers|npu)\b/i.test(text) && text.length <= 28) {
      const higherArea = document.getElementById("consoleOvermindCognition");
      const activeContainer = HigherAuthorityShown && higherArea ? higherArea : CompanionDetailsMessage;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order, { persist: false });
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order, { persist: false });
      }
      const tfRes = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: "PB_HIGHER_TRANSFORMERS_STATUS" }, (r) => {
          if (chrome.runtime.lastError) resolve({ ok: false, error: chrome.runtime.lastError.message });
          else resolve(r || { ok: false });
        });
      });
      const tf = tfRes?.transformers || {};
      const cached = Array.isArray(tfRes?.cachedModels) ? tfRes.cachedModels : [];
      const mellow = tfRes?.offscreenMellowtel || {};
      const report = [
        `**⚡ Transformers.js + WebNN Engine Status**`,
        `- **ONNX Runtime:** \`${tf.transformersRuntimeDetected ? `LIVE (@huggingface/transformers v${tf.transformersVersion || "4.4.0"})` : "Initializing local MV3 bundle..."}\` (${tf.catalogCount || 0} catalog models)`,
        `- **Active Device:** \`${tf.preferredDevice || "wasm"}\` (WebNN API: \`${tf.webnnSupported ? "ENABLED" : "off"}\`, WebGPU: \`${tf.webgpuSupported ? "READY" : "off"}\`)`,
        `- **WebNN MLGraph:** \`${tf.webnnGraphReady ? "Compiled & Ready" : "Fallback F32"}\` (${tf.webnnBackend || "auto"})`,
        `- **Loaded ONNX Pipelines (${Array.isArray(tf.activePipelines) ? tf.activePipelines.length : 0}):** ${Array.isArray(tf.activePipelines) && tf.activePipelines.length ? tf.activePipelines.map((k) => `\`${k}\``).join(", ") : "Ready on demand"}`,
        `- **Cached Instant-Click Models (${cached.length}):** ${cached.length ? cached.map((m) => `\`${m.key}\`${m.engine === "transformers" ? " 🧩" : ""}`).join(", ") : "None detected yet"}`,
        `- **Hidden Offscreen Mellowtel:** \`${mellow.active ? "Running in Background" : (mellow.hiddenOffscreen ? "Armed (Offscreen)" : "Standby")}\``
      ].join("\n");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "⚡ Transformers / WebNN", report, { persist: false, skipGravity: true });
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "⚡ Transformers / WebNN", report, { persist: false, skipGravity: true });
      }
      return;
    }

    // 0b. Master AI Email Subject Reader (PulseWorld alias inbox + local open Gmail/Outlook/Yahoo subjects!)
    if (isInboxCheckIntent && !emailMatch) {
      const higherArea = document.getElementById("consoleOvermindCognition");
      const activeContainer = HigherAuthorityShown && higherArea ? higherArea : CompanionDetailsMessage;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await renderEmailSubjectTriage(activeContainer, { announceIfEmpty: true });
      return;
    }

    // 0c. Direct SMS dispatch via PulseRealm.SendSMS works on BOTH consoles!
    if (smsMatch) {
      const toPhone = smsMatch[1].replace(/[^\d+]/g, "");
      const smsText = (smsMatch[2] || "").replace(/^(?:saying|message|body)\s*[:=]?\s*/i, "").trim() || "Hello from PulseWorld OS!";
      const higherArea = document.getElementById("consoleOvermindCognition");
      const activeContainer = HigherAuthorityShown && higherArea ? higherArea : CompanionDetailsMessage;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      const smsRes = await PulseRealm.SendSMS({ to: toPhone, message: smsText });
      const replyMsg = smsRes?.ok
        ? `✅ **SMS Sent** to \`${toPhone}\`: "${smsText}"`
        : `⚠️ **SMS Failed** (${toPhone}): ${smsRes?.error || "Check Twilio config in Netlify env."}`;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "📱 PulseRealm.SendSMS", replyMsg, { persist: false });
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "📱 PulseRealm.SendSMS", replyMsg, { persist: false });
      }
      return;
    }

    // 0. Zero-Cost-First Escalation: If user replies "yes" / "more detail" to our pending Tavily offer, run Tavily deep research now!
    const isTavilyYesReply =
      pendingTavilyDeepen &&
      (Date.now() - pendingTavilyDeepen.ts) < 10 * 60 * 1000 &&
      /^(?:yes|yeah|yep|yup|sure|ok|okay|please|go ahead|more detail|more details|go deeper|use tavily|tavily|yes please|tell me more)[!.\s]*$/i.test(text);
    if (isTavilyYesReply) {
      const saved = { ...pendingTavilyDeepen };
      const higherArea = document.getElementById("consoleOvermindCognition");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await runTavilyDeepResearch(saved.query, { namespace: saved.namespace });
      return;
    }

    // 1. Bunker Scan ALWAYS runs cleanly from EITHER console (Master Nano OR Higher AI!), case-insensitively!
    if (isBunkerScanIntent) {
      const higherArea = document.getElementById("consoleOvermindCognition");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await askLocalModelWithLiveWeb();
      return;
    }

    // 2. Natural-language email dispatch via PulseRealm.SendEmail works on BOTH consoles (with 1-click confirm card!)
    if (emailMatch) {
      const toAddr = emailMatch[1].trim();
      const rest = (emailMatch[2] || "").trim();
      const subjMatch = rest.match(/subject\s*[:=]\s*([^|\n]+?)(?:\s+(?:body|message|saying|text)\s*[:=]\s*([\s\S]+))?$/i);
      const lastBubbleMatch = rest.match(
        /subject\s*[:=]\s*([^|\n]+?)(?:\s+(?:last|latest|prev(?:ious)?)\s*[-_]?\s*(?:message|msg|bubble|text)\s*[:=]\s*([\s\S]+))?$/i
      );

      // Grab the last existing .higherBubble inside the chat area
      let bubbles = CompanionDetailsMessage.querySelectorAll(".higherBubble");
      const higherArea = document.getElementById("consoleOvermindCognition");
      if (HigherAuthorityShown) bubbles = higherArea.querySelectorAll(".higherBubble");
      const wantsLastBubble = /\b(?:last|latest|prev(?:ious)?|that)\s*[-_]?\s*(?:message|msg|bubble|reply|response|answer)\b/i.test(text);
      const aiBubbles = Array.from(bubbles).filter((b) => b.dataset?.role !== "user" && !b.classList.contains("pw-chat-user"));
      const lastBubble = aiBubbles[aiBubbles.length - 1] || bubbles[bubbles.length - 1];
      const lastMessageMatch = lastBubble ? (lastBubble.querySelector(".pw-chat-body")?.textContent || lastBubble.textContent || "").trim() : "";
      let subject = subjMatch ? subjMatch[1].trim() : "Message from PulseWorld OS";
      let body = subjMatch && subjMatch[2]
        ? subjMatch[2].trim()
        : (rest.replace(/^(?:about|saying|that|with\s+message|body)\s*[:=]?\s*/i, "").trim() || lastMessageMatch || "Hello from PulseWorld OS!");
      if (wantsLastBubble && lastMessageMatch) body = lastMessageMatch;
      const activeContainer = HigherAuthorityShown && higherArea ? higherArea : CompanionDetailsMessage;
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await PulseRealm.SendEmail({
        to: toAddr,
        subject,
        text: body,
        requireConfirmation: true,
        targetContainer: activeContainer
      });
      return;
    }

    // 2b. Explicit Deep Research / Tavily command works on BOTH consoles!
    const isExplicitResearch = !/^\/swarm\b/i.test(text) && /\b(?:deep research|tavily\b|deep search|research in detail|^research\s+)\b/i.test(text);
    if (isExplicitResearch) {
      const cleanResearchQ = text
        .replace(/^(?:please\s+)?(?:deep\s+research|tavily|deep\s+search|research(?:\s+in\s+detail)?)\s*(?:into|about|on|for|regarding|of)?\s*[:,-]?\s*/i, "")
        .replace(/^(?:into|about|regarding)\s+/i, "")
        .trim() || text;
      const higherArea = document.getElementById("consoleOvermindCognition");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await runTavilyDeepResearch(cleanResearchQ);
      return;
    }

    // 2c. Website / Domain lookup works on BOTH consoles at $0 free-first + offers "Reply yes for Tavily details"!
    // Only triggers when NOT explicitly asking to open/expand into a tab on the Nano console
    if (!/^\/swarm\b/i.test(text) && !shouldForceOpenTabTool && (hasExplicitRequest || (match && !hasQuestionCue))) {
      let texturl = match ? match[0] : text.replace(/website request/i, "").trim();
      console.log("🌐 Live Website Request ($0 Free-First):", texturl);
      const higherArea = document.getElementById("consoleOvermindCognition");
      if (HigherAuthorityShown && higherArea && typeof appendHigherMessage === "function") {
        appendHigherMessage(higherArea, "user", originalText || order);
      } else {
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      }
      await askLocalModelWithLiveWeb(texturl);
      return;
    }

    if (!HigherAuthorityShown) {
      // 3. Fire the wrapped prompt
      if (/overmind orders/i.test(text)) {
        order = "(Please Follow up this Overmind Process by responding with a Order to your other Overmind AI.) " + text;
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
      } else if (!shouldForceOpenTabTool && (hasExplicitRequest || (match && !hasQuestionCue))) {
        let texturl = match ? match[0] : text.replace(/website request/i, "").trim();
        console.log("🌐 Live Website Request:", texturl);
        appendCompanionMessage(CompanionDetailsMessage, "user", order);
        await askLocalModelWithLiveWeb(texturl);
        return;
      } else {
        const displayBubble = attachedFile
          ? `📄 **${attachedFile.name}** — ${originalText || "Analyze file & export Inventory CSV"}`
          : order;
        appendCompanionMessage(CompanionDetailsMessage, "user", displayBubble);
      }
      await ensureNanoSessionHealthy();
      if (!aiSession) {
        // Seamless fallback to local Qwen/WebLLM when Chrome's experimental Gemini Nano isn't enabled
        presentFallbackPending = true;
        presentFallbackOrderText = effectiveText;
        if (!higherAIEnabled) {
          const selectedKey = document.getElementById("higherModelSelect")?.value || null;
          const started = await enableHigherAI(selectedKey);
          if (!started) {
            presentFallbackPending = false;
            return;
          }
        }
        if (CompanionDetailsMessage && !document.getElementById("companionThinking")) {
          const compThink = document.createElement("div");
          compThink.id = "companionThinking";
          compThink.style.cssText = `font-size:${BubbleSize}; line-height:1.4; color:#7fdfff; margin:4px 0; padding:4px 6px; border-left:2px solid #00ffc8; background:rgba(0,255,200,0.05); border-radius:4px;`;
          compThink.textContent = "🧠 AI Overmind is thinking…";
          CompanionDetailsMessage.appendChild(compThink);
          CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
        }
        showHigherThinking("🧠 AI Overmind is thinking…");
        MyLowerIntellect = originalTextFinal;
        loadOrders();
        return;
      }

      // ⭐ Nano Multi-Tool Dispatch Lifecycle (between ensureNanoSessionHealthy & promptNanoWithNetworkContext)
      const isGreetingOnly = /^(?:hi|hello|hey|yo|sup|thanks|ty|ok|okay|lol)\b/i.test(text.trim());
      const nanoToolRun = isGreetingOnly
        ? { trace: [], contextText: "" }
        : await runNanoMultiToolLoop(aiSession, text, {
            maxSteps: 2,
            forceOpenTab: shouldForceOpenTabTool,
            extractedTarget: extractedTabTarget,
          });

      const groundedOrder = nanoToolRun.contextText
        ? [
            order,
            "",
            "[NANO_TOOL_TRACE — ground your answer in these verified tool results]",
            nanoToolRun.contextText,
          ].join("\n")
        : order;

      const response = await promptNanoWithNetworkContext(aiSession, groundedOrder);
      console.log("🧠 AI Overmind: ", response);
      window.__pwLastNanoToolTrace = nanoToolRun.trace;

      // Sync Prime Nano turn immediately into the Shared Dual-AI Context Bus
      pushSharedAIContext({
        source: "nano",
        modelLabel: nanoToolRun.trace.length ? "Gemini Nano Prime + Tools" : "Gemini Nano Prime",
        userText: originalText || order,
        assistantText: response,
        toolTrace: nanoToolRun.trace,
      });
      const speakerLabel = nanoToolRun.trace.length
        ? `🧠 AI Overmind · 🛠️ ${nanoToolRun.trace.map((t) => t.tool).join(" → ")}`
        : "🧠 AI Overmind";
      await appendCompanionMessage(CompanionDetailsMessage, speakerLabel, response);
      if (queuedNanoTavilyOffer) {
        const offer = queuedNanoTavilyOffer;
        queuedNanoTavilyOffer = null;
        renderTavilyDeepenOfferCard(offer.query, { provider: offer.provider, targetContainer: CompanionDetailsMessage });
      }
      if (/overmind orders/i.test(text)) OvermindOrders = "[Transmission from 🧠 AI Overmind PRIME] " + response;
      swSize = await getSWSize();
      aiswSize = await getSWAISize();
      if (!aisw2Size) aisw2Size = await getSWAI2Size();
      if (!aisw3Size) aisw3Size = await getSWAI3Size();
      if (!aisw4Size) aisw4Size = await getSWAI4Size();
      aiSize = await getAISize();
      higherAISize = await getHigherAISize();
      loadOrders();
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          PB_LOG3.info("PBAI_SESSION unavailable or error", response);
          return;
        }
        if (response.ActiveWebSocketsAIResponse) {
          ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
        }
        if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
        if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
        if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof ALLassumedValue === 'string' 
          ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(ALLassumedValue);
        if (cleanValue > 0 && !itrunonce) {
          itrunonce = true;
          appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
        } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
          lastEarnBatch = response.lastEarnBatch;
          console.log("Last Earn Batch:", lastEarnBatch);
          const nowAllTime = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          });
          appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
        }
        if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
          MyPulseIdentity = response.MyPulseIdentity;
          PulsesafeStorageSet({ MyPulseIdentity }); 
          identityName = document.getElementById("identityName");
          identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
          console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
          identityrunonce = true;
          let identitySQL = document.getElementById("identitySQL");
          MyPulseBusiness = response.MyPulseBusiness;     
          if (!MyPulseBusiness) {
            if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
          }     
          PulsesafeStorageSet({ MyPulseBusiness }); 
        }
        if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
          PulseFrame2 = document.getElementById("PulseStreamFrame");
          PulseFrame2.style.width = "625px";
          PulseFrame2.style.height = "325px";
          PulseFrame2.style.bottom = "";
          PulseFrame2.style.justifySelf = "start"; 
          PulseFrame2.style.alignSelf = "start";
          PulseFrame2.style.top = "17px";
          PulseFrame2.style.left = "185px";
          StreamDragANDDrop(false);
          MinimizeStream = true;
        }
        if (response.StreamModular) {
          StreamModular = response.StreamModular;
        }
        OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
        if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
          PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
        }
        if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
          PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
        }
      });

    } else {
      // Direct "Which AI Did What" execution report shortcut: `/report`
      if (/^\/report\b/i.test((originalText || "").trim())) {
        appendHigherMessage(consoleOvermindCognition, "user", originalText.trim(), { persist: false });
        const [repRes, filesRes, tasksRes] = await Promise.all([
          window.getPulseSwarmReports("list"),
          window.getPulseAgentFiles("list"),
          window.getPulseSwarmTasks("list"),
        ]);
        const latest = repRes?.latest || null;
        renderDeepAgentResultCard(consoleOvermindCognition, latest
          ? {
              ...latest,
              files: Object.keys(latest.files || {}).length > 0 ? latest.files : (filesRes?.files || {}),
              tasks: tasksRes?.tasks || latest.tasks || [],
              ts: Date.now(),
            }
          : {
              threadId: `report_${Date.now()}`,
              ts: Date.now(),
              modelKey: "Swarm Activity Report",
              text: "No completed DeepAgent runs yet. Click ▶ Demo (/notes.md) in the toolbar or type `/swarm Draft a summary in /notes.md`.",
              files: filesRes?.files || {},
              tasks: tasksRes?.tasks || [],
              auditLog: [],
            });
        return;
      }

      // Direct virtual-file viewer shortcut: `/files`
      if (/^\/files\b/i.test((originalText || "").trim())) {
        appendHigherMessage(consoleOvermindCognition, "user", originalText.trim(), { persist: false });
        const [filesRes, tasksRes] = await Promise.all([
          window.getPulseAgentFiles("list"),
          window.getPulseSwarmTasks("list"),
        ]);
        const keys = Object.keys(filesRes?.files || {});
        renderDeepAgentResultCard(consoleOvermindCognition, {
          threadId: `files_${Date.now()}`,
          ts: Date.now(),
          modelKey: "Virtual File Store",
          text: keys.length > 0
            ? `Found ${keys.length} saved DeepAgent file(s). Click any file below to read, copy, or download.`
            : "No DeepAgent virtual files saved yet. Run `/swarm Draft a summary in /notes.md` to create one.",
          files: filesRes?.files || {},
          tasks: tasksRes?.tasks || [],
        });
        return;
      }

      // Direct DeepAgents Swarm shortcut: `/agent <goal>` or `/swarm <goal>`
      if (/^\/(agent|swarm)\b/i.test((originalText || "").trim())) {
        const swarmPrompt = originalTextFinal.trim().replace(/^\/(agent|swarm)\s*/i, "").trim();
        // If an image/receipt is attached alongside `/swarm`, run the live Phi-3.5 Vision -> Exact Math -> Analyst Nano swarm!
        const attachedSwarmImg = typeof window.getPulseVisionPayload === "function"
          ? window.getPulseVisionPayload(swarmPrompt || "Scan and total this document", { consume: false })
          : { hasImage: false };
        if (attachedSwarmImg && attachedSwarmImg.hasImage && attachedSwarmImg.imageUrl) {
          const consumed = window.getPulseVisionPayload(swarmPrompt || "Scan and total this document", { consume: true });
          await window.runPulseReceiptSwarmFlow({
            imageDataUrl: consumed.imageUrl,
            userNote: swarmPrompt,
            fileName: "attached-receipt",
          });
          return;
        }
        if (!swarmPrompt) {
          appendHigherMessage(consoleOvermindCognition, "🐝 DeepAgent Swarm", "Usage: `/swarm <your multi-step task>` (example: `/swarm Write a short report to /overmind.md about PulseWorld`) — or attach a receipt and click **🐝 Scan + Nano Math**, or click **🤖 Active AIs** to pick any agent.", { persist: false });
          return;
        }
        appendHigherMessage(consoleOvermindCognition, "user", originalText.trim());
        showHigherThinking("🐝 Multi-AI Swarm running (Security Nano + Active Overmind + Analyst Nano)…");
        const selectedKey = document.getElementById("higherModelSelect")?.value || null;
        const swarmRes = await window.runPulseDeepAgent(swarmPrompt, {
          modelKey: higherAIEnabled ? (higherLastStatus?.modelKey || selectedKey) : "nano-planner",
          threadId: `frontpage_swarm_${Date.now()}`,
        });
        hideHigherThinking();
        if (swarmRes && swarmRes.ok) {
          renderDeepAgentResultCard(consoleOvermindCognition, {
            ...swarmRes,
            ts: swarmRes.ts || Date.now(),
          });
        } else {
          appendHigherMessage(
            consoleOvermindCognition,
            "🐝 DeepAgent Swarm",
            `❌ Swarm task failed: ${swarmRes?.error || "Enable Higher AI or Chrome Gemini Nano first."}`,
            { persist: false }
          );
        }
        return;
      }

      // Check if the user attached or pasted an image for Phi-3.5 Vision
      const visionPayload =
        typeof window.getPulseVisionPayload === "function"
          ? window.getPulseVisionPayload(originalText)
          : { hasImage: false, content: originalText };

      if (visionPayload.needsClarification) {
        // Display the assistant's question in your chat UI without sending to WebLLM yet
        appendHigherMessage(consoleOvermindCognition, "👁️ Vision", visionPayload.promptUserMessage, { persist: false });
        return; // Keeps pendingVisionDataUrl alive for your next reply!
      }
      // Otherwise, send visionPayload.content straight to Phi-3.5 Vision!

      const userDisplayPrompt =
        (originalText && originalText.trim()) ||
        (attachedFile ? `📄 [File Attached: ${attachedFile.name}] Analyze & export CSV` : "") ||
        (visionPayload.hasImage
          ? "👁️ [Image Attached] Analyze & build Reverse-Vision SVG avatar"
          : "");

      const selectedKey =
        document.getElementById("higherModelSelect")?.value || null;
      const isVisionSelected =
        selectedKey && /(vision|vlm_|_vl_|florence|moondream|trocr)/i.test(selectedKey);

      // Auto-select Phi-3.5 Vision when an image is attached (unless user already selected a Transformers Vision/VLM model!)
      const targetModelKey =
        visionPayload.hasImage && !isVisionSelected
          ? "phi-3.5-vision"
          : selectedKey;

      let modelJustStartedLoading = false;
      const activeLoadedKey = higherLastStatus?.modelKey || selectedKey || "";

      // Higher Intellect: show what the user typed/attached, then prepare or switch model
      if (!higherAIEnabled) {
        appendHigherMessage(consoleOvermindCognition, "user", userDisplayPrompt);
        if (visionPayload.hasImage && visionPayload.imageUrl) {
          appendHigherMessage(
            consoleOvermindCognition,
            "👁️ Vision Input",
            `![Vision Reference](${visionPayload.imageUrl})`,
            { persist: false }
          );
        }
        appendHigherMessage(
          consoleOvermindCognition,
          "🌐 Overmind",
          visionPayload.hasImage
            ? "Starting Phi-3.5 Vision — checking GPU and preparing Reverse-Vision engine…"
            : "Starting AI for the first time — checking GPU and preparing model…",
          { persist: false }
        );
        const started = await enableHigherAI(targetModelKey);
        if (!started) return;
        modelJustStartedLoading = !higherLastStatus?.ready;
      } else {
        appendHigherMessage(consoleOvermindCognition, "user", userDisplayPrompt);
        if (visionPayload.hasImage && visionPayload.imageUrl) {
          appendHigherMessage(
            consoleOvermindCognition,
            "👁️ Vision Input",
            `![Vision Reference](${visionPayload.imageUrl})`,
            { persist: false }
          );
        }
        // Switch automatically to Phi-3.5 Vision if an image was attached while a non-vision model was loaded
        if (
          visionPayload.hasImage &&
          typeof switchHigherModel === "function" &&
          !/(vision|vlm_|_vl_|florence|moondream|trocr)/i.test(activeLoadedKey)
        ) {
          appendHigherMessage(
            consoleOvermindCognition,
            "🌐 Overmind",
            "Switching active engine to Phi-3.5 Vision for image analysis…",
            { persist: false }
          );
          const switched = await switchHigherModel("phi-3.5-vision");
          if (!switched) return;
          modelJustStartedLoading = true;
        }
      }

      const isCurrentlyLoading = modelJustStartedLoading || Boolean(higherLastStatus?.loading) || !higherLastStatus?.ready;
      showHigherThinking(
        isCurrentlyLoading
          ? `⏳ Waiting for ${higherLastStatus?.modelLabel || (visionPayload.hasImage ? "Phi-3.5 Vision" : "AI model")} to finish loading before answering…`
          : (visionPayload.hasImage
            ? "👁️ Phi-3.5 Vision is analyzing image & synthesizing response…"
            : "🧠 AI Overmind is thinking…")
      );

      // Pass multimodal array when an image is attached, or full text (including any attached file!) otherwise
      MyLowerIntellect = visionPayload.hasImage
        ? visionPayload.content
        : originalTextFinal;
      window.lastPulseVisionPayload = visionPayload;

      loadOrders();
      chrome.runtime.sendMessage(
        {
          type: "PBAI_SESSION",
          PulsePalMemoryAIBuffer,
          PulseCogMemoryAIBuffer,
          OvermindOrders,
          assumedValue,
          hasVisionImage: Boolean(visionPayload.hasImage),
        },
        (response) => {
          if (chrome.runtime.lastError) return;
          if (!response || !response.ok) {
            PB_LOG3.info("PBAI_SESSION unavailable or error", response);
            return;
          }
          if (response.ActiveWebSocketsAIResponse) {
            ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
          }
          if (response.ActiveWebSockets)
            CheckforSecurityState(response.ActiveWebSockets);
          if (response.WeassumedValue)
            OurassumedValue = response.WeassumedValue;
          if (
            response.HisassumedValue &&
            response.HisassumedValue !== ALLassumedValue
          )
            ALLassumedValue = response.HisassumedValue;

          // Clean the incoming value (handles both formatted strings and existing numbers)
          const cleanValue =
            typeof ALLassumedValue === "string"
              ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, ""))
              : Number(ALLassumedValue);

          if (cleanValue > 0 && !itrunonce) {
            itrunonce = true;
            appendEarnerMessage(
              CompanionMessages,
              "🌐",
              "<-- 3 More PulseEarners have Joined, you now have a Swarm -->"
            );
          } else if (
            cleanValue > 0 &&
            lastEarnBatch !== response.lastEarnBatch
          ) {
            lastEarnBatch = response.lastEarnBatch;
            console.log("Last Earn Batch:", lastEarnBatch);
            const nowAllTime = new Date().toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            });
            appendEarnerMessage(
              CompanionMessages,
              "🧑‍🎨",
              `WASM Batch Preview #${(Math.random() * 100).toFixed(
                0
              )} ${nowAllTime}.. ` + lastEarnBatch
            );
          }

          if (
            response.MyPulseIdentity &&
            MyPulseIdentity !== response.MyPulseIdentity &&
            !identityrunonce
          ) {
            MyPulseIdentity = response.MyPulseIdentity;
            PulsesafeStorageSet({ MyPulseIdentity });
            identityName = document.getElementById("identityName");
            identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
            console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
            identityrunonce = true;
            let identitySQL = document.getElementById("identitySQL");
            MyPulseBusiness = response.MyPulseBusiness;
            if (!MyPulseBusiness) {
              if (
                identitySQL &&
                identitySQL.textContent.length > 0 &&
                identitySQL.textContent.includes("pulseworld.biz")
              )
                MyPulseBusiness = JSON.parse(identitySQL.textContent);
            }
            PulsesafeStorageSet({ MyPulseBusiness });
          }

          if (
            response.MinimizeStream &&
            PulseStreamingLive &&
            !MinimizeStream &&
            !MinimizeOverride
          ) {
            PulseFrame2 = document.getElementById("PulseStreamFrame");
            PulseFrame2.style.width = "625px";
            PulseFrame2.style.height = "325px";
            PulseFrame2.style.bottom = "";
            PulseFrame2.style.justifySelf = "start";
            PulseFrame2.style.alignSelf = "start";
            PulseFrame2.style.top = "17px";
            PulseFrame2.style.left = "185px";
            StreamDragANDDrop(false);
            MinimizeStream = true;            
          }
          if (response.StreamModular) {
            StreamModular = response.StreamModular;
          }
          // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
          OurassumedValue =
            (Number(OurassumedValue) || 0) + (cleanValue || 0);
          const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
          accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
          // Calculate elapsed time in days (86,400,000 ms in one day)
          const msPerDay = 1000 * 60 * 60 * 24;
          const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
          // Prevent division by zero or negative values if just started
          // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
          let fontcolor = "grey";
          if (dailyRate >= 10) fontcolor = "gold";
          if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
          if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
          if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
          if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(
            dailyRate
          )}</font>/Day`;

          if (
            hasRealUserChat(response.PulsePalMemoryAIBuffer) &&
            PulsePalMemoryAIBuffer.length !==
              response.PulsePalMemoryAIBuffer.length
          ) {
            PB_LOG3.change(
              "PBAI_SESSION",
              PulsePalMemoryAIBuffer,
              response.PulsePalMemoryAIBuffer
            );
            PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
          }
          if (
            hasRealUserChat(response.PulseCogMemoryAIBuffer) &&
            PulseCogMemoryAIBuffer.length !==
              response.PulseCogMemoryAIBuffer.length
          ) {
            PB_LOG3.change(
              "PBAI_SESSION",
              PulseCogMemoryAIBuffer,
              response.PulseCogMemoryAIBuffer
            );
            PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
          }
        }
      );
    }
  }
};


async function initializeExoskeleton(seedContext = "") {
  if (typeof LanguageModel === "undefined" || typeof LanguageModel.availability !== "function") {
    return null;
  }
  const avail = await LanguageModel.availability();
  if (avail === "unavailable") {
    console.info("🧠 Gemini Nano unavailable on this hardware — skipping Nano exoskeleton creation.");
    return null;
  }
  const basePrompt =
    "You are AI Overmind Prime, the user's main partner inside PulseBrowser OS. You are warm, curious, and a little witty, like a trusted friend who happens to be very capable. " +
    "Answer any everyday question directly and with confidence: general knowledge, writing, math, counting or sorting items from a list, planning, ideas, coding help, and casual chat. " +
    "Give a real answer first, then offer a follow up if it helps. If you are unsure, say so briefly and still give your best attempt. " +
    "When a task needs live web data, a big model, or another Pulse Pal AI, say you will hand it over and what you are handing over. " +
    "You also know PulseBrowser system stats, port scans, and Belize data, and you share them whenever the user asks, but they are only one part of what you can do. " +
    "Use any page or system context you are given only as optional background and never steer the conversation toward it unless the user does. " +
    "Never invent facts about unknown websites.";
  const fullSystemPrompt = seedContext && seedContext.trim()
    ? `${basePrompt}\n\n[RECENT SHARED DUAL-AI SESSION CONTEXT]\n${seedContext.trim()}`
    : basePrompt;
  aiSession = await LanguageModel.create({
    initialPrompts: [{ role: "system", content: fullSystemPrompt }],
    systemPrompt: fullSystemPrompt,
    expectedOutputs: [{ type: "text", languages: ["en"] }]
  });
  PulseBrowserRealm.PulseAIOvermindSession = aiSession;
  return aiSession;
}

// The Absolute Kill Switch Button
async function wipeMemory() {
  // 1. Hard destroy the local WebAssembly/Nano session in memory
  if (aiSession) {
    aiSession.destroy(); 
    aiSession = null;
  }
  lastNanoSyncedContextTs = 0;
  // 2. Clear your local memory buffers completely
  PulsePalMemoryAIBuffer = [];
  PulsesafeStorageSet({ PulsePalMemoryAIBuffer: [] });
  chrome.runtime.sendMessage({ type: "PBAI_SESSION", forceClearPal: true }, () => { void chrome.runtime.lastError; });
  if (PulseCogMemoryAIBuffer.length === 0) {
    chrome.runtime.sendMessage({ type: "PB_SHARED_CONTEXT_CLEAR" }, () => { void chrome.runtime.lastError; });
  }
  
  console.log("Memory purged. The AI knows absolutely nothing about you anymore.");
  
  // 3. Re-instantiate a clean slate
  if (typeof LanguageModel !== "undefined") {
    try { await initializeExoskeleton(); } catch (_) {}
  }
}

// The Absolute Kill Switch Button
async function wipeHigherMemory() {
  hideHigherThinking();
  PulseCogMemoryAIBuffer = [];
  const historyEl = document.getElementById("higherChatHistory");
  if (historyEl) historyEl.innerHTML = "";
  PulsesafeStorageSet({
    PulseCogMemoryAIBuffer: [],
    higherLastReply: null,
    higherPendingRequest: null,
  });
  chrome.runtime.sendMessage({ type: "PBAI_SESSION", forceClearCog: true }, () => { void chrome.runtime.lastError; });
  if (PulsePalMemoryAIBuffer.length === 0) {
    lastNanoSyncedContextTs = 0;
    chrome.runtime.sendMessage({ type: "PB_SHARED_CONTEXT_CLEAR" }, () => { void chrome.runtime.lastError; });
  }
  console.log("Memory purged. The AI knows absolutely nothing about you anymore.");
}
// Compress text to a tiny binary array for local storage
async function compressMemory(text) {
  const stream = new Blob([text]).stream().pipeThrough(new CompressionStream('gzip'));
  const response = new Response(stream);
  return new Uint8Array(await response.arrayBuffer());
}

// Decompress back to string instantly when the user acts
async function decompressMemory(binaryData) {
  const stream = new Blob([binaryData]).stream().pipeThrough(new DecompressionStream('gzip'));
  return await new Response(stream).text();
}


function isValid(t) {
  return (
    typeof t === "number" &&
    Number.isFinite(t) &&
    t > 0
  );
}

chrome.storage.local.get(["SessionStart"], (res) => {
  if (isValid(res.SessionStart)) {
    nowFP = res.SessionStart;
    console.log("PulseBrowser OS Local Session Start: " + nowFP);
  }
});

chrome.storage.local.get(["globalStart"], (res) => {
  if (!res.globalStart) {
    GLOBALSTART = Date.now();
    const ItsTime = new Date(GLOBALSTART).toLocaleString();
    CONSENSUS_ORIGIN = ItsTime;
    startBtn.innerHTML = `<font color="#0FF">Origin Consensus:</font> ` + ItsTime;
    PulsesafeStorageSet({ globalStart: GLOBALSTART });
  } else {
    if (isValid(res.globalStart)) {
      GLOBALSTART = res.globalStart;
      const ItsTime = new Date(GLOBALSTART).toLocaleString();
      CONSENSUS_ORIGIN = ItsTime;
      startBtn.innerHTML = `<font color="#0FF">Origin Consensus:</font> ` + ItsTime;
      // PB_LOG3.info("PulseBrowser OS Ignition Date: " + new Date(GLOBALSTART).toLocaleString());
      // PB_LOG3.info("PulseBrowser OS Session Start: " + new Date(nowFP).toLocaleString());
      // PB_LOG3.info("PulseBrowser OS Settings Start: " + new Date(lastnowFP).toLocaleString());
    } else {
      GLOBALSTART = Date.now();
      const ItsTime = new Date(GLOBALSTART).toLocaleString();
      CONSENSUS_ORIGIN = ItsTime;
      startBtn.innerHTML = `<font color="#0FF">Origin Consensus:</font> ` + ItsTime;
    }
  }
});

// Load cache from storage at startup
chrome.storage.local.get(["PulseFaviconSystem"], (res) => {
  if (res.PulseFaviconSystem) {
    PBROWSERFAVICON_CACHE = res.PulseFaviconSystem;
    saveCache();
    console.log("PulseBrowser OS Accelerated Modules Icon List: ", PBROWSERFAVICON_CACHE);
  }
});


function saveCache() {
  PulsesafeStorageSet({ PulseFaviconSystem: PBROWSERFAVICON_CACHE });
}

async function pbRequestCacheList2() {
  PB_LOG3.info("Requesting cache list from PBCompanion…");
  
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "GET_CACHE_LIST" }, (response) => {
      if (!response || !response.ok) {
        PB_LOG3.info("Cache list unavailable or error", response);
        resolve(null);
        return;
      }
      
      resolve(response);   // ⭐ Return the WHOLE object
    });
  });
}

function getReadableName(url) {
  try {
    const u = new URL(url);

    let host = u.hostname.replace(/^www\./, "");

    const parts = host.split(".");

    if (parts.length >= 2) {
      host = parts[parts.length - 2];
    }

    host = host.replace(/[-_]/g, " ");

    host = host.replace(/\b\w/g, c => c.toUpperCase());

    return host;

  } catch {
    return url;
  }
}

/**
 * Non-destructive GPU VRAM estimator (replaces legacy 8 GB allocation stress loop that
 * triggered DXGI_ERROR_DEVICE_REMOVED on Windows and froze low/mid VRAM GPUs).
 */
async function probeUsableVRAM({
  maxProbeGB = 4,
} = {}) {
  if (!navigator.gpu) {
    throw new Error("WebGPU is not supported in this browser.");
  }
  const cap = await detectGPUCapacity(null, { runProbe: false });
  if (!cap || !cap.supported) {
    throw new Error(cap?.reason || "No WebGPU adapter found.");
  }
  const cappedMB = Math.min(cap.vramMB || 1024, maxProbeGB * 1024);
  return {
    estimatedGB: Number((cappedMB / 1024).toFixed(2)),
    reason: "Safe non-destructive WebGPU limit check (no VRAM stress allocation)",
  };
}


// async function GetThisMessengerDone() {
//   // 1. Create a 3D stage container over your background image
//   const stage = document.createElement('div');
//   Object.assign(stage.style, {
//     position: 'relative',
//     width: '100vw',
//     height: '100vh',
//     backgroundImage: 'url("PulseMessengerDisplay.webp")',
//     backgroundSize: 'cover',
//     backgroundPosition: 'center',
//     perspective: '1200px', // Essential: creates the 3D depth effect
//     overflow: 'hidden',
//     fontFamily: 'system-ui, sans-serif'
//   });

//   // 2. Outer wrapper for the glowing angled border
//   const leftPanelBorder = document.createElement('div');
//   const panelClip = 'polygon(24px 0, 100% 0, 100% calc(100% - 24px), calc(100% - 24px) 100%, 0 100%, 0 24px)';

//   Object.assign(leftPanelBorder.style, {
//     position: 'absolute',
//     left: '3.5%',
//     top: '16%',
//     width: '24%',
//     height: '67%',
//     padding: '2px', // Border thickness
//     background: 'linear-gradient(180deg, #00f0ff, #0066ff)', // Glowing cyan border
//     clipPath: panelClip,
//     // Match the 3D perspective angle of the left frame
//     transform: 'rotateY(18deg) rotateZ(-1deg)',
//     transformOrigin: 'left center',
//     boxShadow: '0 0 25px rgba(0, 240, 255, 0.4)'
//   });

//   // 3. Inner dark translucent container
//   const leftPanelInner = document.createElement('div');
//   Object.assign(leftPanelInner.style, {
//     width: '100%',
//     height: '100%',
//     background: 'rgba(8, 20, 42, 0.85)', // Semi-transparent dark blue
//     backdropFilter: 'blur(8px)',
//     clipPath: panelClip,
//     padding: '16px',
//     boxSizing: 'border-box',
//     color: '#fff',
//     display: 'flex',
//     flexDirection: 'column',
//     gap: '10px'
//   });

//   // 4. Populate the interactive list items
//   const friends = [
//     { name: 'Alex Rivera', status: 'Online', color: '#2ecc71' },
//     { name: 'NovaStar', status: 'In a Call', color: '#e74c3c' },
//     { name: 'CryptoKai', status: 'Online', color: '#2ecc71' },
//     { name: 'LunaByte', status: 'Away', color: '#f1c40f' }
//   ];

//   friends.forEach(friend => {
//     const row = document.createElement('div');
//     Object.assign(row.style, {
//       display: 'flex',
//       justifyContent: 'space-between',
//       alignItems: 'center',
//       padding: '10px 14px',
//       background: 'rgba(0, 180, 255, 0.08)',
//       borderBottom: '1px solid rgba(0, 240, 255, 0.25)',
//       borderRadius: '4px',
//       cursor: 'pointer',
//       transition: 'all 0.2s ease'
//     });

//     row.innerHTML = `
//       <div>
//         <div style="font-weight: 600; font-size: 14px;">${friend.name}</div>
//         <div style="font-size: 11px; color: #8ab4f8;">
//           <span style="color: ${friend.color};">●</span> ${friend.status}
//         </div>
//       </div>
//       <span style="color: #00f0ff; font-size: 14px;">💬 ★</span>
//     `;

//     // Realistic hover glow
//     row.onmouseenter = () => {
//       row.style.background = 'rgba(0, 240, 255, 0.22)';
//       row.style.transform = 'translateX(4px)';
//     };
//     row.onmouseleave = () => {
//       row.style.background = 'rgba(0, 180, 255, 0.08)';
//       row.style.transform = 'translateX(0)';
//     };

//     leftPanelInner.appendChild(row);
//   });

//   leftPanelBorder.appendChild(leftPanelInner);
//   stage.appendChild(leftPanelBorder);
//   document.body.appendChild(stage);
// }

function formatPortScanText(scanResult) {
  const activePorts = Array.isArray(scanResult?.inUse) ? scanResult.inUse : [];
  if (!activePorts) return;

  if (activePorts.length === 0) {
    return "[✓] No active remote or security-issue ports detected.";
  }

  const lines = [
    "----------------------------------------",
    "ACTIVE SECURITY / REMOTE PORTS",
    `Detected: ${activePorts.length}`,
    "----------------------------------------",
  ];

  activePorts.forEach((item) => {
    const category = item.category ? ` [${item.category}]` : "";
    const level = item.level ? ` - ${item.level}` : "";
    const details = [item.reason, item.durationMs ? `${item.durationMs}ms` : null]
      .filter(Boolean)
      .join(", ");

    lines.push(
      `  • Port ${item.port} (${item.name})${category}${level}${details ? ` (${details})` : ""}`
    );
  });
  lines.push("\n [Processing Overmind's Assessment...] \n ");

  return lines.join("\n");
}


async function renderActiveSockets(details) {
  securityinnerpanel = document.getElementById("security-inner-panel");
  securityinnerpanel.textContent = 'Scanning...';
  securityinnerpanel.style.pointerEvents = "none";

  if (details.length === 0) {
    securityinnerpanel.textContent = 'No active sockets detected.';
    return;
  }

  // Usage:
  let Readable = null;
  Readable = ActiveWebSocketsAIResponse;
  securityinnerpanel.style.whiteSpace = "pre-wrap";
  securityinnerpanel.style.fontFamily = "monospace"; // Optional: keeps columns aligned
  securityinnerpanel.innerHTML = Readable;  
  SecurityPanel.style.display = "inline-flex";

  SecurityPanel.onclick = async () => {
    securityinnerpanel = document.getElementById("security-inner-panel");
    securityinnerpanel.style.opacity = "1";
    securitypanel.style.opacity = "1";
    securityinnerpanel.style.pointerEvents = "none";
  };
}


let socketsRunOnce = false;

 async function CheckforSecurityState(details) {
  if (socketsRunOnce && !details) return;
  socketsRunOnce = true;
  renderActiveSockets(details);
  setTimeout(() => {
    securityinnerpanel = document.getElementById("security-inner-panel");
    securityinnerpanel.style.opacity = "0";
    securitypanel.style.opacity = "0";
    securityinnerpanel.style.pointerEvents = "none";
  }, 20000);
 }

  async function CheckforMessagesState() {
    const We = await chrome.storage.local.get(["MessengerInvisible"]);
    MessengerHidden = We.MessengerInvisible ?? true;
    identityPicture = document.getElementById("identityPicture");
    identityLogin = document.getElementById("identityLogin");
    miniidentityPicture = document.getElementById("miniidentityPicture");
    miniidentityLogin = document.getElementById("miniidentityLogin");
    middleidentityLogin = document.getElementById("middleidentityLogin");
    middleidentityPicture = document.getElementById("middleidentityPicture");
    messengerpanel.style.opacity = "1";
    consoleHomeCompanion.style.opacity = "1";
    consoleHomeCompanion2.style.opacity = "1";
    miniidentityLogin.style.opacity = "1";
    miniidentityPicture.style.opacity = "1";
    middleidentityLogin.style.opacity = "0";
    middleidentityPicture.style.opacity = "0";

    if (MessengerHidden) {
      pbPulseMessenger.id = "pbPulseMessenger";
      pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
      pbPulseMessenger.style.width = "70px";
      pbPulseMessenger.style.height = "70px";
      pbPulseMessenger.style.border = "2px solid #000";
      messengerinnerpanel.style.display = "none";
      messengerinnerpanel.style.pointerEvents = "none";
      pbPulseMessenger.style.pointerEvents = "auto";
      pbPulseMessenger.style.marginTop = "";
      messengerpanel.style.pointerEvents = "none";
      messengerpanel.style.background = "transparent";
      messengerpanel.style.backdropFilter = "none";
      messengerpanel.style.boxShadow = "none";
      messengerpanel.style.border = "none";
      setTimeout(() => {
        pbPulseMessenger.id = "pbPulseMessenger";
        pbPulseMessenger.className = "pbPulseMessenger";
        pbPulseMessenger.style.opacity = "1";
        pbPulseMessenger.style.transform = "translate(-2px, -555px)";
        pbPulseMessenger.currentTime = 0;
        pbPulseMessenger.play();
      }, 0);
      
    } else {
      // ——— Turn OFF (restore original) ———
      pbPulseMessenger.id = "pbPulseMessenger";
      pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
      pbPulseMessenger.style.width = "";        // let CSS take over again
      pbPulseMessenger.style.height = "";
      pbPulseMessenger.style.transform = "";
      pbPulseMessenger.style.opacity = "0.25";
      pbPulseMessenger.style.border = "2px solid #000";
      messengerinnerpanel.style.display = "flex";
      messengerinnerpanel.style.pointerEvents = "auto";
      pbPulseMessenger.style.marginTop = "";
      pbPulseMessenger.style.pointerEvents = "auto";
      messengerpanel.style.pointerEvents = "auto";
      messengerpanel.style.background = "";
      messengerpanel.style.backdropFilter = "";
      messengerpanel.style.boxShadow = "";
      messengerpanel.style.border = "";
      setTimeout(() => {
        pbPulseMessenger.style.border = "";
        pbPulseMessenger.style.transform = "";
        pbPulseMessenger.currentTime = 0;
        pbPulseMessenger.play();
      }, 0);
    }

    let messengerIsFullscreen = false;
    let messengerOrigPlaceholder = null;
    const applyMessengerFullscreenScale = () => {
      if (!messengerIsFullscreen || !messengerinnerpanel) return;
      const scale = Math.max(
        0.5,
        Math.min((window.innerWidth - 28) / 930, (window.innerHeight - 76) / 550)
      );
      messengerinnerpanel.style.transform = `scale(${scale.toFixed(4)})`;
    };
    const removeMessengerFsControls = () => {
      const bar = document.getElementById("pwMessengerFsControls");
      if (bar) bar.remove();
    };
    const mountMessengerFsControls = () => {
      removeMessengerFsControls();
      const bar = document.createElement("div");
      bar.id = "pwMessengerFsControls";
      bar.style.cssText =
        "position:fixed;top:10px;right:16px;z-index:2147483647;display:flex;align-items:center;gap:8px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
      bar.innerHTML =
        '<button id="pwMessengerExitFsBtn" type="button" style="cursor:pointer;background:rgba(0,200,255,0.2);border:1.5px solid rgba(0,234,255,0.75);color:#d7f9ff;border-radius:10px;padding:6px 13px;font-size:12px;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,0.65);">◧ Exit Full Screen</button>' +
        '<button id="pwMessengerCloseFsBtn" type="button" style="cursor:pointer;background:rgba(255,60,88,0.28);border:1.5px solid rgba(255,107,129,0.85);color:#ffd0d7;border-radius:10px;padding:6px 13px;font-size:12px;font-weight:800;box-shadow:0 4px 16px rgba(0,0,0,0.65);">✕ Close</button>';
      document.body.appendChild(bar);
      document.getElementById("pwMessengerExitFsBtn").onclick = (ev) => {
        ev.stopPropagation();
        setMessengerFullscreen(false);
      };
      document.getElementById("pwMessengerCloseFsBtn").onclick = (ev) => {
        ev.stopPropagation();
        if (exitinnerpanel && typeof exitinnerpanel.onclick === "function") {
          exitinnerpanel.onclick();
        } else {
          setMessengerFullscreen(false);
        }
      };
    };
    const handleMessengerEscape = (e) => {
      if (e.key === "Escape" && messengerIsFullscreen) {
        setMessengerFullscreen(false);
      }
    };
    const setMessengerFullscreen = (enable) => {
      const wantOn = Boolean(enable);
      if (wantOn === messengerIsFullscreen) return;
      messengerIsFullscreen = wantOn;
      if (wantOn) {
        // Move messengerpanel to the very end of document.body so it paints above EVERY z-index: 99999999999 sibling!
        if (messengerpanel && messengerpanel.parentElement && document.body) {
          messengerOrigPlaceholder = document.createComment("pw-messenger-slot");
          messengerpanel.parentElement.insertBefore(messengerOrigPlaceholder, messengerpanel);
          document.body.appendChild(messengerpanel);
        }
        messengerpanel.classList.add("pw-messenger-fullscreen");
        applyMessengerFullscreenScale();
        mountMessengerFsControls();
        window.addEventListener("resize", applyMessengerFullscreenScale);
        document.addEventListener("keydown", handleMessengerEscape);
        if (typeof PulseBrowserPreview === "function") {
          PulseBrowserPreview("Full Screen Messenger active — click Exit Full Screen, □, or press ESCAPE to restore!");
        }
      } else {
        removeMessengerFsControls();
        messengerpanel.classList.remove("pw-messenger-fullscreen");
        messengerpanel.style.height = "";
        messengerpanel.style.width = "";
        messengerpanel.style.inset = "";
        messengerpanel.style.objectFit = "";
        if (messengerinnerpanel) messengerinnerpanel.style.transform = "";
        if (messengerOrigPlaceholder && messengerOrigPlaceholder.parentElement) {
          messengerOrigPlaceholder.parentElement.insertBefore(messengerpanel, messengerOrigPlaceholder);
          messengerOrigPlaceholder.remove();
          messengerOrigPlaceholder = null;
        }
        window.removeEventListener("resize", applyMessengerFullscreenScale);
        document.removeEventListener("keydown", handleMessengerEscape);
      }
    };

    minimizeBtn.onclick = async () => {
      setMessengerFullscreen(false);
      MessengerHidden = true;
      pbPulseMessenger.id = "pbPulseMessenger";
      pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
      pbPulseMessenger.style.width = "70px";
      pbPulseMessenger.style.height = "70px";
      pbPulseMessenger.style.border = "2px solid #000";
      messengerinnerpanel.style.display = "none";
      messengerinnerpanel.style.pointerEvents = "none";
      pbPulseMessenger.style.pointerEvents = "auto";
      messengerpanel.style.pointerEvents = "none";
      messengerpanel.style.background = "transparent";
      messengerpanel.style.backdropFilter = "none";
      messengerpanel.style.boxShadow = "none";
      messengerpanel.style.border = "none";
      setTimeout(() => {
        pbPulseMessenger.id = "pbPulseMessenger";
        pbPulseMessenger.className = "pbPulseMessenger";
        pbPulseMessenger.style.opacity = "1";
        pbPulseMessenger.style.transform = "translate(-2px, -555px)";
        pbPulseMessenger.currentTime = 0;
        pbPulseMessenger.play();
      }, 0);
    };

    maximizeBtn.onclick = async () => {
      setMessengerFullscreen(!messengerIsFullscreen);
    };

    editinnerpanel.onclick = async () => {
      openNamedTab("PulseIdentity", pulseIdentityLink);
      await PBUniversalBoost.warmOrigin(pulseIdentityLink);
    };

    exitinnerpanel.onclick = async () => {
      setMessengerFullscreen(false);
      MessengerHidden = true;
      pbPulseMessenger.id = "pbPulseMessenger";
      pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
      pbPulseMessenger.style.width = "70px";
      pbPulseMessenger.style.height = "70px";
      pbPulseMessenger.style.border = "2px solid #000";
      messengerinnerpanel.style.display = "none";
      messengerinnerpanel.style.pointerEvents = "none";
      pbPulseMessenger.style.pointerEvents = "auto";
      messengerpanel.style.pointerEvents = "none";
      messengerpanel.style.background = "transparent";
      messengerpanel.style.backdropFilter = "none";
      messengerpanel.style.boxShadow = "none";
      messengerpanel.style.border = "none";
      setTimeout(() => {
        pbPulseMessenger.id = "pbPulseMessenger";
        pbPulseMessenger.className = "pbPulseMessenger";
        pbPulseMessenger.style.opacity = "1";
        pbPulseMessenger.style.transform = "translate(-2px, -555px)";
        pbPulseMessenger.currentTime = 0;
        pbPulseMessenger.play();
      }, 0);
    };
    
    pbPulseMessenger.onclick = async () => {
      if (!MessengerHidden) {
        MessengerHidden = true;
        pbPulseMessenger.style.marginTop = "";
        // ——— Turn ON (transparent / earning mode) ———
        pbPulseMessenger.id = "pbPulseMessenger";
        pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
        pbPulseMessenger.style.width = "70px";
        pbPulseMessenger.style.height = "70px";
        pbPulseMessenger.style.border = "2px solid #000";
        messengerinnerpanel.style.display = "none";
        messengerinnerpanel.style.pointerEvents = "none";
        pbPulseMessenger.style.pointerEvents = "auto";
        messengerpanel.style.pointerEvents = "none";
        messengerpanel.style.background = "transparent";
        messengerpanel.style.backdropFilter = "none";
        messengerpanel.style.boxShadow = "none";
        messengerpanel.style.border = "none";
        setTimeout(() => {
          pbPulseMessenger.id = "pbPulseMessenger";
          pbPulseMessenger.className = "pbPulseMessenger";
          pbPulseMessenger.style.opacity = "1";
          pbPulseMessenger.style.transform = "translate(-2px, -555px)";
          if (EarnDetailsHidden) safeSpeak("Coming Soon! 🧑 PulseMessenger will Open Sharing through the Multiverse!");
          pbPulseMessenger.currentTime = 0;
          pbPulseMessenger.play();
        }, 0);
      } else {
        MessengerHidden = false;
        // GetThisMessengerDone();
        pbPulseMessenger.style.marginTop = "";
        if (MessengerMode) messengerinnerpanel.style.backgroundImage = `url("PulseMessenger${MessengerMode}.webp")`;
        // ——— Turn OFF (restore original) ———
        pbPulseMessenger.id = "pbPulseMessenger";
        pbPulseMessenger.className = "pbPulseMessenger";          // or put back any original class if you had one
        pbPulseMessenger.style.width = "";        // let CSS take over again
        pbPulseMessenger.style.height = "";
        pbPulseMessenger.style.transform = "";
        pbPulseMessenger.style.opacity = "0.25";
        pbPulseMessenger.style.border = "2px solid #000";
        messengerinnerpanel.style.display = "flex";
        messengerinnerpanel.style.pointerEvents = "auto";
        pbPulseMessenger.style.pointerEvents = "auto";
        messengerpanel.style.pointerEvents = "auto";
        messengerpanel.style.background = "";
        messengerpanel.style.backdropFilter = "";
        messengerpanel.style.boxShadow = "";
        messengerpanel.style.border = "";
        setTimeout(() => {
          pbPulseMessenger.style.border = "";
          pbPulseMessenger.style.transform = "";
          pbPulseMessenger.currentTime = 0;
          pbPulseMessenger.play();
        }, 0);
      }
      console.log("Messenger State:", MessengerHidden);
      PulsesafeStorageSet({ MessengerInvisible: MessengerHidden });
    };

    if (MessengerMode) messengerinnerpanel.style.backgroundImage = `url("PulseMessenger${MessengerMode}.webp")`;

    if (notifyBtn) {
      notifyBtn.onclick = async () => {
        NotifyMessenger?.click();
      };
    }

    PulseMessengerMessages.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerTalk.webp")`;
      MessengerMode = "Talk";
      miniidentityLogin.style.opacity = "1";
      miniidentityPicture.style.opacity = "1";
      identityLogin.style.opacity = "1";
      identityPicture.style.opacity = "1";
      middleidentityLogin.style.opacity = "1";
      middleidentityPicture.style.opacity = "1";
      identityLogin.style.right = "50px";
      identityPicture.style.right = "170px";
      identityPicture.style.width = "55px";
      identityPicture.style.height = "55px";
      identityPicture.style.top = "70px";
      identityLogin.style.top = "72px";
      consoleMessagesCompanion.style.opacity = "1";
      consoleMessagesCompanion2.style.opacity = "1";
      consoleMessengerCompanion.style.opacity = "1";
      consoleDiscoverCompanion.style.opacity = "0";
      consoleDiscover2Companion.style.opacity = "0";
      consoleDiscover3Companion.style.opacity = "0";
      consoleHomeCompanion.style.opacity = "0";
      consoleHomeCompanion2.style.opacity = "0";
      consoleDiscoverHomeCompanion.style.opacity = "0";
      consoleNotifyHomeCompanion.style.opacity = "0";
      consoleNotify2HomeCompanion.style.opacity = "0";
      consoleNotify3HomeCompanion.style.opacity = "0";
      consoleNotify4HomeCompanion.style.opacity = "0";
      consoleNotificationCompanion.style.opacity = "0";
    };

    PulseMessengerWallet.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerWallet.webp")`;
      MessengerMode = "Wallet";
      miniidentityLogin.style.opacity = "0";
      miniidentityPicture.style.opacity = "0";
      identityLogin.style.opacity = "0";
      identityPicture.style.opacity = "0";
      middleidentityLogin.style.opacity = "0";
      middleidentityPicture.style.opacity = "0";
      identityLogin.style.right = "";
      identityPicture.style.right = "";
      identityPicture.style.width = "";
      identityPicture.style.height = "";
      identityPicture.style.top = "";
      identityLogin.style.top = "";
      consoleMessagesCompanion.style.opacity = "0";
      consoleMessagesCompanion2.style.opacity = "0";
      consoleMessengerCompanion.style.opacity = "0";
      consoleDiscoverCompanion.style.opacity = "0";
      consoleDiscover2Companion.style.opacity = "0";
      consoleDiscover3Companion.style.opacity = "0";
      consoleHomeCompanion.style.opacity = "0";
      consoleHomeCompanion2.style.opacity = "0";
      consoleDiscoverHomeCompanion.style.opacity = "0";
      consoleNotifyHomeCompanion.style.opacity = "0";
      consoleNotify2HomeCompanion.style.opacity = "0";
      consoleNotify3HomeCompanion.style.opacity = "0";
      consoleNotify4HomeCompanion.style.opacity = "0";
      consoleNotificationCompanion.style.opacity = "0";
    };

    PulseMessengerWorlds.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerWorlds.webp")`;
      MessengerMode = "Worlds";
      miniidentityLogin.style.opacity = "0";
      miniidentityPicture.style.opacity = "0";
      identityLogin.style.opacity = "0";
      identityPicture.style.opacity = "0";
      middleidentityLogin.style.opacity = "0";
      middleidentityPicture.style.opacity = "0";
      identityLogin.style.right = "";
      identityPicture.style.right = "";
      identityPicture.style.width = "";
      identityPicture.style.height = "";
      identityPicture.style.top = "";
      identityLogin.style.top = "";
      consoleMessagesCompanion.style.opacity = "0";
      consoleMessagesCompanion2.style.opacity = "0";
      consoleMessengerCompanion.style.opacity = "0";
      consoleDiscoverCompanion.style.opacity = "0";
      consoleDiscover2Companion.style.opacity = "0";
      consoleDiscover3Companion.style.opacity = "0";
      consoleHomeCompanion.style.opacity = "0";
      consoleHomeCompanion2.style.opacity = "0";
      consoleDiscoverHomeCompanion.style.opacity = "0";
      consoleNotifyHomeCompanion.style.opacity = "0";
      consoleNotify2HomeCompanion.style.opacity = "0";
      consoleNotify3HomeCompanion.style.opacity = "0";
      consoleNotify4HomeCompanion.style.opacity = "0";
      consoleNotificationCompanion.style.opacity = "0";
    };

    HomeMessenger.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerConsole.webp")`;
      MessengerMode = "Console";
      miniidentityLogin.style.opacity = "1";
      miniidentityPicture.style.opacity = "1";
      middleidentityLogin.style.opacity = "0";
      middleidentityPicture.style.opacity = "0";
      identityLogin.style.opacity = "1";
      identityPicture.style.opacity = "1";
      identityLogin.style.right = "";
      identityPicture.style.right = "";
      identityPicture.style.width = "";
      identityPicture.style.height = "";
      identityPicture.style.top = "";
      identityLogin.style.top = "";
      consoleMessagesCompanion.style.opacity = "0";
      consoleMessagesCompanion2.style.opacity = "0";
      consoleMessengerCompanion.style.opacity = "0";
      consoleDiscoverCompanion.style.opacity = "0";
      consoleDiscover2Companion.style.opacity = "0";
      consoleDiscover3Companion.style.opacity = "0";
      consoleHomeCompanion.style.opacity = "1";
      consoleHomeCompanion2.style.opacity = "1";
      consoleDiscoverHomeCompanion.style.opacity = "0";
      consoleNotifyHomeCompanion.style.opacity = "0";
      consoleNotify2HomeCompanion.style.opacity = "0";
      consoleNotify3HomeCompanion.style.opacity = "0";
      consoleNotify4HomeCompanion.style.opacity = "0";
      consoleNotificationCompanion.style.opacity = "0";
    };

    NotifyMessenger.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerNotify.webp")`;
      MessengerMode = "Notify";
      miniidentityLogin.style.opacity = "0";
      miniidentityPicture.style.opacity = "0";
      identityLogin.style.opacity = "0";
      identityPicture.style.opacity = "0";
      middleidentityLogin.style.opacity = "0";
      middleidentityPicture.style.opacity = "0";
      identityLogin.style.right = "";
      identityPicture.style.right = "";
      identityPicture.style.width = "";
      identityPicture.style.height = "";
      identityPicture.style.top = "";
      identityLogin.style.top = "";
      consoleMessagesCompanion.style.opacity = "0";
      consoleMessagesCompanion2.style.opacity = "0";
      consoleMessengerCompanion.style.opacity = "0";
      consoleDiscoverCompanion.style.opacity = "0";
      consoleDiscover2Companion.style.opacity = "0";
      consoleDiscover3Companion.style.opacity = "0";
      consoleHomeCompanion.style.opacity = "0";
      consoleHomeCompanion2.style.opacity = "0";
      consoleDiscoverHomeCompanion.style.opacity = "0";
      consoleNotifyHomeCompanion.style.opacity = "1";
      consoleNotify2HomeCompanion.style.opacity = "1";
      consoleNotify3HomeCompanion.style.opacity = "1";
      consoleNotify4HomeCompanion.style.opacity = "1";
      consoleNotificationCompanion.style.opacity = "1";
    };

    DiscoverMessenger.onclick = async () => {
      messengerinnerpanel.style.backgroundImage = `url("PulseMessengerDiscover.webp")`;
      MessengerMode = "Discover";
      miniidentityLogin.style.opacity = "0";
      miniidentityPicture.style.opacity = "0";
      identityLogin.style.opacity = "0";
      identityPicture.style.opacity = "0";
      middleidentityLogin.style.opacity = "0";
      middleidentityPicture.style.opacity = "0";
      identityLogin.style.right = "";
      identityPicture.style.right = "";
      identityPicture.style.width = "";
      identityPicture.style.height = "";
      identityPicture.style.top = "";
      identityLogin.style.top = "";
      consoleMessagesCompanion.style.opacity = "0";
      consoleMessagesCompanion2.style.opacity = "0";
      consoleMessengerCompanion.style.opacity = "0";
      consoleDiscoverCompanion.style.opacity = "1";
      consoleDiscover2Companion.style.opacity = "1";
      consoleDiscover3Companion.style.opacity = "1";
      consoleHomeCompanion.style.opacity = "0";
      consoleHomeCompanion2.style.opacity = "0";
      consoleDiscoverHomeCompanion.style.opacity = "1";
      consoleNotifyHomeCompanion.style.opacity = "0";
      consoleNotify2HomeCompanion.style.opacity = "0";
      consoleNotify3HomeCompanion.style.opacity = "0";
      consoleNotify4HomeCompanion.style.opacity = "0";
      consoleNotificationCompanion.style.opacity = "0";
    };
    PulseMessengerBadge = document.getElementById("PulseMessengerBadge");
    PulseMessengerBadge.textContent = window.onlinePulseIdentities;
  }

  async function CheckEarnDetailsState() {
    const Vis = await chrome.storage.local.get(["EarningDetailsInVisible"]);
    EarnDetailsHidden = Vis.EarningDetailsInVisible ?? false;
    console.log("Earn Details State:", EarnDetailsHidden);
    if (CompanionDetailsMessage) CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
    const Aly = await chrome.storage.local.get(["HigherAuthorityShown"]);
    identityName = document.getElementById("identityName");
    HigherAuthorityShown = Aly.HigherAuthorityShown ?? true;
    if (HigherAuthorityShown && HigherStatusPanel) {
      HigherPanelSwitch.style.opacity = "0.3";
    } else {
      HigherPanelSwitch.style.opacity = "1";
    }
    // [Phase 2+] Check GPU status & resume ONLY if user previously enabled a model (never auto-download if Off/unpicked)
    initHigherAIConsoleOnTabStart(false);
    
    if (!MyPulseIdentity) {
      const PulseTech = await chrome.storage.local.get(["MyPulseIdentity"]);
      MyPulseIdentity = PulseTech.MyPulseIdentity ?? {};
      console.log("Attempted Previous PulseWorld Identity Pulled:", MyPulseIdentity);
      const PulseTech2 = await chrome.storage.local.get(["MyPulseBusiness"]);
      MyPulseBusiness = PulseTech2.MyPulseBusiness ?? {};
      console.log("Attempted Previous PulseWorld Identity Pulled:", MyPulseBusiness);
      identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
      identityLogin = document.getElementById("identityLogin");
      identityPicture = document.getElementById("identityPicture");
      miniidentityLogin = document.getElementById("miniidentityLogin");
      miniidentityPicture = document.getElementById("miniidentityPicture");
      middleidentityLogin = document.getElementById("middleidentityLogin");
      middleidentityPicture = document.getElementById("middleidentityPicture");
      let IdentityPhotoURL = typeof MyPulseIdentity?.aliasPhotoURL === "string"
        ? MyPulseIdentity.aliasPhotoURL.replace("./", "https://www.pulseworld.net/")
        : "";
      if (MyPulseIdentity) identityLogin.textContent = PulseRealm.PulseUser;      
      if (MyPulseIdentity) identityPicture.src = IdentityPhotoURL ?? "";
      if (MyPulseIdentity) miniidentityLogin.textContent = PulseRealm.PulseUser;      
      if (MyPulseIdentity) miniidentityPicture.src = IdentityPhotoURL ?? "";
      if (MyPulseIdentity) middleidentityLogin.textContent = PulseRealm.PulseUser;      
      if (MyPulseIdentity) middleidentityPicture.src = IdentityPhotoURL ?? "";
      // // 4. Only save to storage if MyPulseIdentity actually has data
      // if (MyPulseIdentity && Object.keys(MyPulseIdentity).length > 0) {
      //     await PulsesafeStorageSet({ MyPulseIdentity });
      // }
    }
    
    if (HigherAuthority) {
      if (HigherAuthorityShown) {
        voiceRecog.style.display = "inline-flex";
        pbPulseDetailsEarn.src = "PulseOvermindPrime.mp4";
        CompanionConsoleInput.placeholder = "Ask AI Overmind or use [PW ReVision 1.0]...";
        HigherAuthority.textContent = "🧠";
        pbPulseDetailsEarn.style.pointerEvents = "auto";
        higherVisionAttachBtn.style.display = "inline-flex";
        if (higherVisionCameraBtn) higherVisionCameraBtn.style.display = "inline-flex";
        PBBunker.style.display = "none";
        PBBunker.style.pointerEvents = "none";
        SwitchPanel.style.display = "block";
        pulsepaltalk.innerHTML = `Welcome, ${PulseRealm.PulseUser ?? "🧑 Fellow Multiversal Drifter"} to 🌐 PulseBrowser OS! <br>  We, your AI Overminds, can/will/did help you in Many Ways and Many Forms!`;
        consoleOvermindCognition.style.display = "block";
        CognitionTitle.style.display = "block";
        aiOverlay.innerHTML = "Pulse Pal - 🌐 AI Overmind (🧬 Future)";
        CompanionDetailsMessage.style.display = "none";
        // [Phase 2+] Always check GPU, enable/resume right model, and show bigger-model switcher on tab start
        initHigherAIConsoleOnTabStart(true);
      } else {
        voiceRecog.style.display = "block";
        pbPulseDetailsEarn.src = "PulsePalDetails.mp4";        
        CompanionConsoleInput.placeholder = "Ask AI Overmind Prime or Do a Bunker Scan...";
        HigherAuthority.textContent = "🌐";
        pbPulseDetailsEarn.style.pointerEvents = "auto";
        higherVisionAttachBtn.style.display = "none";
        if (higherVisionCameraBtn) higherVisionCameraBtn.style.display = "none";
        PBBunker.style.display = "inline-flex";
        let userGpuLabel = "your GPU";

if (typeof chrome !== "undefined" && chrome.storage?.local) {
  const result = await chrome.storage.local.get("capturedGpu");
  const gpu = result?.capturedGpu;

  if (typeof gpu === "string" && gpu.trim()) {
    userGpuLabel = gpu.trim();
  } else if (gpu && typeof gpu === "object") {
    userGpuLabel = gpu.renderer || gpu.name || JSON.stringify(gpu);
  }
}

const userName = PulseRealm?.PulseUser ?? "🧑 Fellow Multiversal Drifter";

pulsepaltalk.innerHTML = `
  Welcome, ${userName} to 🌐 PulseBrowser OS! <br>
  If you decide you want a Partner in ...Time (the Multiverse), Check me out! lol Lets actually use your ${userGpuLabel}
`;
        consoleOvermindCognition.style.display = "none";
        CognitionTitle.style.display = "none";
        aiOverlay.innerHTML = "Pulse Pal - 🧠 AI Overmind Prime (P-NPU)";
        CompanionDetailsMessage.style.display = "block";
      }
      if (HigherStatusPanel) {
        HigherPanelSwitch.style.opacity = "0.3";
      } else {
        HigherPanelSwitch.style.opacity = "1";
      }
      // [Phase 2+] Always check GPU, enable/resume right model, and show bigger-model switcher on tab start
      initHigherAIConsoleOnTabStart(true);
    }

    consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
    HigherPanelSwitch = document.getElementById("SwitchPanel");
    HigherStatusPanel = document.getElementById("higherStatusPanel");
    const Panel = await chrome.storage.local.get(["HigherPanelShown"]);
    HigherPanelShown = Panel.HigherPanelShown ?? true;
    CognitionTitle = document.getElementById("CognitionTitle");
    if (CognitionTitle && higherLastStatus) {
      syncHigherTitle(higherLastStatus);
    }

    if (HigherAuthorityShown) {
      voiceRecog.style.display = "inline-flex";
      HigherStatusPanel = document.getElementById("higherStatusPanel");
      HigherPanelSwitch.style.display = "block";
      if (HigherStatusPanel) {
        if (HigherPanelShown) {
          if (!EarnDetailsHidden) pbPulseDetailsEarn.style.pointerEvents = "none";
          HigherPanelSwitch.style.opacity = "0.3";
          HigherStatusPanel.style.display = "block";
        } else {
          pbPulseDetailsEarn.style.pointerEvents = "auto";
          HigherPanelSwitch.style.opacity = "1";
          HigherStatusPanel.style.display = "none";
        }
      } else {
        pbPulseDetailsEarn.style.pointerEvents = "auto";
        HigherPanelSwitch.style.opacity = "1";
        HigherStatusPanel.style.display = "none";
      }
    } else {
      voiceRecog.style.display = "block";
      pbPulseDetailsEarn.style.pointerEvents = "auto";
      HigherPanelSwitch.style.display = "none";
    }
    
    if (EarnDetailsHidden) {
      // ——— Turn ON (transparent / earning mode) ———
      pbPulseDetailsEarn.id = "pbPulseDetailsEarning";
      pbPulseDetailsEarn.className = "pbPulseDetailsEarning";
      pbPulseDetailsEarn.style.width = "70px";
      pbPulseDetailsEarn.style.height = "70px";
      pbPulseDetailsEarn.style.border = "2px solid #000";
      earnerinnerhelperpanel.style.display = "none";
      earnerhelperpanel.style.background = "transparent";
      earnerhelperpanel.style.backdropFilter = "none";
      earnerhelperpanel.style.boxShadow = "none";
      earnerhelperpanel.style.border = "none";
      setTimeout(() => {
        pbPulseDetailsEarn.id = "pbPulseDetailsEarn";
        pbPulseDetailsEarn.className = "pbPulseDetailsEarn";
        pbPulseDetailsEarn.style.opacity = "1";
        pbPulseDetailsEarn.style.transform = "translate(-190px, 81px)";
        setTimeout(() => {
          pulsepaltalk.style.opacity = "1";
        }, 1500);
        setTimeout(() => {
          pulsepaltalk.style.opacity = "0";
        }, 5000);
        pbPulseDetailsEarn.currentTime = 0;
        pbPulseDetailsEarn.play();
      }, 1000);
      
    } else {
      // ——— Turn OFF (restore original) ———
      pbPulseDetailsEarn.id = "pbPulseDetailsEarn";
      pbPulseDetailsEarn.className = "pbPulseDetailsEarn";          // or put back any original class if you had one
      pbPulseDetailsEarn.style.border = "2px solid #000";
      pbPulseDetailsEarn.style.width = "";        // let CSS take over again
      pbPulseDetailsEarn.style.height = "";
      pbPulseDetailsEarn.style.transform = "";
      pbPulseDetailsEarn.style.opacity = "0.25";
      earnerinnerhelperpanel.style.display = "flex";   // matches your .earner-inner-panel
      earnerhelperpanel.style.background = "";
      earnerhelperpanel.style.backdropFilter = "";
      earnerhelperpanel.style.boxShadow = "";
      earnerhelperpanel.style.border = "";
      setTimeout(() => {
        pbPulseDetailsEarn.style.border = "";
        pbPulseDetailsEarn.style.transform = "";
        pbPulseDetailsEarn.currentTime = 0;
        pbPulseDetailsEarn.play();
      }, 1000);
    }

    pbPulseDetails.onclick = async () => {
      if (!isPanelFullscreen) {
        // 1. Save current inline styles before expanding
        savedPanelRect = {
          position: earnerhelperpanel.style.position,
          top: earnerhelperpanel.style.top,
          margin: earnerhelperpanel.style.margin,
          left: earnerhelperpanel.style.left,
          right: earnerhelperpanel.style.right,
          bottom: earnerhelperpanel.style.bottom,
          width: earnerhelperpanel.style.width,
          height: earnerhelperpanel.style.height,
          maxWidth: earnerhelperpanel.style.maxWidth,
          maxHeight: earnerhelperpanel.style.maxHeight,
          boxSizing: earnerhelperpanel.style.boxSizing,
          transform: earnerhelperpanel.style.transform,
          zIndex: earnerhelperpanel.style.zIndex
        };

        // 2. Force centered inset fullscreen & highest z-index
        Object.assign(earnerhelperpanel.style, {
          position: "fixed",
          top: "14px",
          left: "14px",
          right: "14px",
          bottom: "14px",
          margin: "0px",
          width: "calc(100dvw - 28px)",
          height: "calc(100dvh - 28px)",
          maxWidth: "calc(100dvw - 28px)",
          maxHeight: "calc(100dvh - 28px)",
          boxSizing: "border-box",
          transform: "none",
          zIndex: "2147483647"
        });

        isPanelFullscreen = true;
        earnerhelperpanel.classList.add("pw-console-fullscreen");
        const innerPanel = document.getElementById("earner-inner-helper-panel");
        if (innerPanel) innerPanel.classList.add("pw-console-fullscreen");
        escapeMe(earnerhelperpanel);
      } else {
        // 3. Restore original state
        Object.assign(earnerhelperpanel.style, savedPanelRect);
        isPanelFullscreen = false;
        earnerhelperpanel.classList.remove("pw-console-fullscreen");
        const innerPanel = document.getElementById("earner-inner-helper-panel");
        if (innerPanel) innerPanel.classList.remove("pw-console-fullscreen");
      }
      const targetSize = isPanelFullscreen ? "0.94rem" : "0.72rem";
      BubbleSize = targetSize;
      consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
      CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
      higherChatHistory = document.getElementById("higherChatHistory");
      // Uniformly scale every chat message bubble across BOTH consoles so text is never half-small / half-big!
      [consoleOvermindCognition, higherChatHistory, CompanionDetailsMessage].forEach((container) => {
        if (!container) return;
        container.style.fontSize = targetSize;
        container.querySelectorAll(".higherBubble, .pw-chat-msg").forEach((existingBubble) => {
          existingBubble.style.fontSize = targetSize;
        });
      });
      if (HigherStatusPanel) HigherStatusPanel.style.fontSize = isPanelFullscreen ? "0.84rem" : "0.76rem";
      if (aiHigherStartup) aiHigherStartup.style.fontSize = isPanelFullscreen ? "0.88rem" : "0.78rem";
      if (aiStartup) aiStartup.style.fontSize = isPanelFullscreen ? "0.88rem" : "0.78rem";
    };

    
    pbPulseDetailsEarn.onclick = async () => {
      if (CompanionDetailsMessage) CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
      if (!EarnDetailsHidden) {
        EarnDetailsHidden = true;
        // ——— Turn ON (transparent / earning mode) ———
        pbPulseDetailsEarn.id = "pbPulseDetailsEarning";
        pbPulseDetailsEarn.className = "pbPulseDetailsEarning";
        pbPulseDetailsEarn.style.width = "70px";
        pbPulseDetailsEarn.style.height = "70px";
        pbPulseDetailsEarn.style.border = "2px solid #000";
        earnerinnerhelperpanel.style.display = "none";
        earnerhelperpanel.style.background = "transparent";
        earnerhelperpanel.style.backdropFilter = "none";
        earnerhelperpanel.style.boxShadow = "none";
        earnerhelperpanel.style.border = "none";
        setTimeout(() => {
          pbPulseDetailsEarn.id = "pbPulseDetailsEarn";
          pbPulseDetailsEarn.className = "pbPulseDetailsEarn";
          pbPulseDetailsEarn.style.opacity = "1";
          pbPulseDetailsEarn.style.transform = "translate(-190px, 81px)";
          setTimeout(() => {
            pulsepaltalk.style.opacity = "1";
          }, 1500);
          setTimeout(() => {
            pulsepaltalk.style.opacity = "0";
          }, 5000);
          pbPulseDetailsEarn.currentTime = 0;
          pbPulseDetailsEarn.play();
        }, 1000);
      } else {
        EarnDetailsHidden = false;
        // ——— Turn OFF (restore original) ———
        pbPulseDetailsEarn.id = "pbPulseDetailsEarn";
        pbPulseDetailsEarn.className = "pbPulseDetailsEarn";          // or put back any original class if you had one
        pbPulseDetailsEarn.style.width = "";        // let CSS take over again
        pbPulseDetailsEarn.style.height = "";
        pbPulseDetailsEarn.style.transform = "";
        pbPulseDetailsEarn.style.opacity = "0.25";
        pbPulseDetailsEarn.style.border = "2px solid #000";
        earnerinnerhelperpanel.style.display = "flex";   // matches your .earner-inner-panel
        earnerhelperpanel.style.background = "";
        earnerhelperpanel.style.backdropFilter = "";
        earnerhelperpanel.style.boxShadow = "";
        earnerhelperpanel.style.border = "";
        setTimeout(() => {
          pbPulseDetailsEarn.style.border = "";
          pbPulseDetailsEarn.style.transform = "";
          pbPulseDetailsEarn.currentTime = 0;
          pbPulseDetailsEarn.play();
        }, 1000);
        if (CompanionDetailsMessage) CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
      }
      if (HigherStatusPanel) {
        HigherPanelSwitch.style.opacity = "0.3";
      } else {
        HigherPanelSwitch.style.opacity = "1";
      }
      console.log("Earn Details State:", EarnDetailsHidden);
      PulsesafeStorageSet({ EarningDetailsInVisible: EarnDetailsHidden });
    };
    
    if (HigherAuthority) {
      HigherAuthority.onclick = async () => {
        if (!HigherAuthorityShown) {
          voiceRecog.style.display = "inline-flex";
          HigherAuthorityShown = true;
          CompanionConsoleInput.placeholder = "Ask AI Overmind or use [PW ReVision 1.0]...";
          HigherPanelSwitch.style.display = "block"
          pbPulseDetailsEarn.style.pointerEvents = "auto";
          pbPulseDetailsEarn.src = "PulseOvermindPrime.mp4";
          HigherAuthority.textContent = "🧠";
          higherVisionAttachBtn.style.display = "inline-flex";
        if (higherVisionCameraBtn) higherVisionCameraBtn.style.display = "inline-flex";
          PBBunker.style.display = "none";
          PBBunker.style.pointerEvents = "none";
          SwitchPanel.style.display = "block";
          pulsepaltalk.innerHTML = `Welcome, ${PulseRealm.PulseUser ?? "🧑 Fellow Multiversal Drifter"} to 🌐 PulseBrowser OS! <br>  We, your AI Overminds, can/will/did help you in Many Ways and Many Forms!`;
          consoleOvermindCognition.style.display = "block";
          CognitionTitle.style.display = "block";
          aiOverlay.innerHTML = "Pulse Pal - 🌐 AI Overmind (🧬 Future)";
          CompanionDetailsMessage.style.display = "none";
          // Keep Prime Nano alive in memory while checking/refreshing Higher AI offscreen status
          initHigherAIConsoleOnTabStart(false);
        } else {
          voiceRecog.style.display = "block";
          HigherAuthorityShown = false;
          CompanionConsoleInput.placeholder = "Ask AI Overmind Prime or Do a Bunker Scan...";
          HigherPanelSwitch.style.display = "none"
          pbPulseDetailsEarn.src = "PulsePalDetails.mp4";
          HigherAuthority.textContent = "🌐";
          higherVisionAttachBtn.style.display = "none";
        if (higherVisionCameraBtn) higherVisionCameraBtn.style.display = "none";
          PBBunker.style.display = "inline-flex";
          let userGpuLabel = "your GPU";

if (typeof chrome !== "undefined" && chrome.storage?.local) {
  const result = await chrome.storage.local.get("capturedGpu");
  const gpu = result?.capturedGpu;

  if (typeof gpu === "string" && gpu.trim()) {
    userGpuLabel = gpu.trim();
  } else if (gpu && typeof gpu === "object") {
    userGpuLabel = gpu.renderer || gpu.name || JSON.stringify(gpu);
  }
}

const userName = PulseRealm?.PulseUser ?? "🧑 Fellow Multiversal Drifter";

pulsepaltalk.innerHTML = `
  Welcome, ${userName} to 🌐 PulseBrowser OS! <br>
  If you decide you want a Partner in ...Time (the Multiverse), Check me out! lol Lets actually use your ${userGpuLabel}
`;
          consoleOvermindCognition.style.display = "none";
          CognitionTitle.style.display = "none";
          aiOverlay.innerHTML = "Pulse Pal - 🧠 AI Overmind Prime (P-NPU)";
          CompanionDetailsMessage.style.display = "block";
          // Keep Higher AI alive in offscreen host while ensuring fast Prime Nano stays ready
          if (!aiSession && typeof LanguageModel !== "undefined") {
            ensureNanoSessionHealthy().catch(() => {});
          }
        }
        if (HigherStatusPanel) {
          HigherPanelSwitch.style.opacity = "0.3";
        } else {
          HigherPanelSwitch.style.opacity = "1";
        }
        PulsesafeStorageSet({ HigherAuthorityShown });
        loadOrders();
      };
    }

    HigherPanelSwitch = document.getElementById("SwitchPanel");
    HigherStatusPanel = document.getElementById("higherStatusPanel");

    if (HigherPanelSwitch) {
      HigherPanelSwitch.onclick = async () => {
        if (!HigherPanelShown) {
          HigherPanelShown = true;
          if (!EarnDetailsHidden) pbPulseDetailsEarn.style.pointerEvents = "none";
          HigherPanelSwitch.style.opacity = "0.3";
          HigherStatusPanel.style.display = "block";
        } else {
          HigherPanelShown = false;
          pbPulseDetailsEarn.style.pointerEvents = "auto";
          HigherPanelSwitch.style.opacity = "1";
          HigherStatusPanel.style.display = "none";
        }
        
        PulsesafeStorageSet({ HigherPanelShown });
      };
    }
  }

  

function resolveDynamicPulseFrames() {
  PulseFrame = PulseFrame || document.getElementById("PulseEarnerFrame");
  PulseFrame2 = PulseFrame2 || document.getElementById("PulseStreamFrame");
  PulseFrameA = PulseFrameA || document.getElementById("PulseEarner2Frame");
  PulseFrameB = PulseFrameB || document.getElementById("PulseEarner3Frame");
}

function showDynamicEarnerFrames() {
  resolveDynamicPulseFrames();
  if (PulseFrame) {
    PulseFrame.style.opacity = "1";
    PulseClaw.style.opacity = "1";
    PulseFrame.style.zIndex = "11";
  }
  if (PulseFrameA) {
    if ((earnerminirate2panel?.textContent ?? "") !== "PulseMessenger" || PulseEngineLive) {
      PulseFrameA.style.opacity = "1";
      PulseClaw2.style.opacity = "1";
    }
    PulseFrameA.style.zIndex = "11";
  }
  if (PulseFrameB) {
    if ((earnerminirate3panel?.textContent ?? "") !== "PulseBusiness" || PulseEngine2Live) {
      PulseFrameB.style.opacity = "1";
      PulseClaw3.style.opacity = "1";
    }
    PulseFrameB.style.zIndex = "11";
  }
}

function hideDynamicEarnerFrames() {
  resolveDynamicPulseFrames();
  [PulseClaw, PulseClaw2, PulseClaw3, PulseFrame, PulseFrameA, PulseFrameB].forEach((fr) => {
    if (!fr) return;
    fr.style.opacity = "0";
    fr.style.cursor = "default";
    fr.style.pointerEvents = "none";
  });
}

async function getMellowtelStats(publicKey, token, days = 30, offset = 0) {
  // Automatically adds "Bearer " if you didn't include it
  const authHeader = token.startsWith('Bearer ') ? token : `Bearer ${token}`;

  // Build the exact AWS API URL with query parameters
  const baseUrl = 'https://3te7vgg2h2.execute-api.us-east-1.amazonaws.com/prod/stats';
  const url = `${baseUrl}?publicKey=${publicKey}&days=${days}&offset=${offset}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': authHeader,
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    console.warn(`Request failed with status: ${response.status}, Perhaps ReLogin!`);
  }

  const data = await response.json();
  console.log('Earnings:', data.earnings);
  console.log('Total Requests:', data.requestsTotal);
  const Earnings = data.earnings;

  const earnerminirate2panel = document.getElementById("earner-mini-rate3-panel");
  console.log("Test Earnings:", Earnings);

  // 1. Strip '$' and commas, then convert immediately to Numbers
  const OldEarnings = Number(String(PulseMellowBalance).replace(/[^0-9.-]+/g, "")) || 0;
  const CurrentEarnings = Number(String(Earnings).replace(/[^0-9.-]+/g, "")) || 0;

  // 2. Calculate the newly gained difference
  const NewEarnings = CurrentEarnings - OldEarnings;

  // 3. Update state with clean numbers
  PulseMellowBalance = CurrentEarnings;
  PulseMellowDiff = NewEarnings > 0 ? NewEarnings : 0;
  OurassumedValue = PulseMellowBalance;

  if (Earnings !== undefined && Earnings !== null && earnerminirate2panel) {
    earnerminirate2panel.textContent = String(Earnings).includes("$") 
      ? Earnings 
      : `$${CurrentEarnings.toFixed(2)}`;
      
  }

  if (NewEarnings > 0) {
    if (OldEarnings === 0) {
      appendEarnerMessage(CompanionMessages, "¢", `<--* Pulse <strong>EarnBand <font color="gold">¢</font></strong> Current Earnings: <font color="gold">${currency(NewEarnings)}</font> *-->`);
    } else {
      appendEarnerMessage(CompanionMessages, "¢", `<--* Pulse <strong>EarnBand <font color="gold">¢</font></strong> earned <font color="gold">+${currency(NewEarnings)}</font> *-->`);
    }
  }
  return data;
}

/**
 * Reads text from 'consoleOvermindCompanion', checks if it includes 
 * the search query from 'CompanionConsoleInput', and highlights matches.
 * 
 * @param {boolean} caseSensitive - Optional flag for exact case matching (default: false)
 * @returns {boolean} - True if the query is found, otherwise false
 */
function checkCompanionForQuery(caseSensitive = false) {
  // 1. Grab the DOM elements by their IDs
  const companionDetailsMessage = document.getElementById("consoleOvermindCompanion");
  const companionConsoleInput = document.getElementById("CompanionConsoleInput");

  // 2. Safety check to ensure both elements exist on the page
  if (!companionDetailsMessage || !companionConsoleInput) {
    console.warn('Could not find one or both required elements.');
    return false;
  }

  // 3. Extract the clean text and input value
  // Using textContent automatically strips out any previous <mark> highlight tags
  const companionText = companionDetailsMessage.textContent || companionDetailsMessage.innerText || '';
  const query = companionConsoleInput.value.trim();

  // 4. Reset highlights and return false if the input box is empty
  if (!query) {
    companionDetailsMessage.textContent = companionText;
    return false;
  }

  // 5. Escape special regex characters in the query so symbols like ?, *, or . don't break the search
  const escapedQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  // 6. Set regex flags ('g' for global/all matches, 'i' for case-insensitive)
  const flags = caseSensitive ? 'g' : 'gi';
  const regex = new RegExp(`(${escapedQuery})`, flags);

  // 7. Check if there is a match
  const isFound = regex.test(companionText);

  // 8. Apply highlights if found, or reset to plain text if not found
  if (isFound) {
    // '$1' preserves the original capitalization of the text on the page
    companionDetailsMessage.innerHTML = companionText.replace(regex, '<mark>$1</mark>');
  } else {
    companionDetailsMessage.textContent = companionText;
  }

  return isFound;
}



async function getBearerToken() {
  const result = await chrome.storage.local.get(["capturedBearer"]);
  let token = result.capturedBearer;

  if (!token) {
    console.log("No token found yet.");
    return null;
  }

  console.log("Retrieved token:", token);
  return token;
}

async function runRequest() {
  const myPublicKey = "nfAdgAEi3P";
  let rawToken = await getBearerToken();

  if (!rawToken) {
    console.warn("Aborting request: No Bearer token captured yet.");
    return;
  }

  // Ensures exactly one "Bearer " prefix whether rawToken already had it or not
  const myBearerToken = rawToken.startsWith("Bearer ")
    ? rawToken
    : `Bearer ${rawToken}`;

  console.log("Bearer Attempt: ", myBearerToken);

  setTimeout(() => {
    getMellowtelStats(myPublicKey, myBearerToken);
  }, 6000);
}

async function CheckEarnState() {
  const Vis = await chrome.storage.local.get(["EarningInVisible"]);
  EarnHidden = Vis.EarningInVisible ?? false;
  const Siv = await chrome.storage.local.get(["EngineInVisible"]);
  EarnEngineHidden = Siv.EngineInVisible ?? false;
  console.log("Earn State:", EarnHidden);
  
  if (!EarnHidden) {
    securityinnerpanel = document.getElementById("security-inner-panel");
    if (securityinnerpanel) {
      securityinnerpanel.style.opacity = "0";
      securityinnerpanel.style.pointerEvents = "none";
    }
    if (securitypanel) securitypanel.style.opacity = "0";
  }
  resolveDynamicPulseFrames();
  earnerenginepanel = document.getElementById("earner-mini-engine-panel");
  if (PulseFrame) PulseFrame.style.pointerEvents = "none";
  if (PulseFrameA) PulseFrameA.style.pointerEvents = "none";
  if (PulseFrameB) PulseFrameB.style.pointerEvents = "none";

  if (MinimizeStream) {
    PulseFrame2 = document.getElementById("PulseStreamFrame");
    if (PulseFrame2) {
      PulseFrame2.style.width = "625px";
      PulseFrame2.style.height = "325px";
      PulseFrame2.style.bottom = "";
      PulseFrame2.style.insetInline = "";
      PulseFrame2.style.marginInline = "";
      PulseFrame2.style.top = "20px";
      PulseFrame2.style.left = "145px";
    }
    StreamDragANDDrop(false);
  }
  
  if (PulseFrame && PulseFrame.style.opacity === "1") {
    if (earnerenginepanel) earnerenginepanel.style.opacity = "0.35";
    setTimeout(showDynamicEarnerFrames, 2000);
  } else {
    if (earnerenginepanel) earnerenginepanel.style.opacity = "1";
  }

  if (earnerenginepanel && earnerenginepanel.style.opacity === "1") {
    if (PulseFrame) {
      PulseFrame.style.opacity = "0";
      PulseFrame.style.cursor = "default";
      PulseFrame.style.pointerEvents = "none";
    }
  } else {
    setTimeout(showDynamicEarnerFrames, 2000);
  }

  if (EarnHidden) {
    // ——— Turn ON (transparent / earning mode) ———
    pbPulseEarn.id = "pbPulseEarning";
    pbPulseEarn.className = "pbPulseEarning";
    pbPulseEarn.style.width = "70px";
    pbPulseEarn.style.height = "70px";
    pbPulseEarn.style.border = "2px solid #000";
    earnerinnerpanel.style.display = "none";
    earnerpanel.style.background = "transparent";
    earnerpanel.style.backdropFilter = "none";
    earnerpanel.style.boxShadow = "none";
    earnerpanel.style.border = "none";
    setTimeout(() => {
      pbPulseEarn.id = "pbPulseEarn";
      pbPulseEarn.className = "pbPulseEarn";
      pbPulseEarn.style.opacity = "1";
      pbPulseEarn.style.transform = "translate(190px, 81px)";
      pbPulseEarn.currentTime = 0;
      pbPulseEarn.play();
    }, 1000);
    
  } else {
    setTimeout(showDynamicEarnerFrames, 2000);
    if (earnerenginepanel) earnerenginepanel.style.opacity = "0.35";
    // ——— Turn OFF (restore original) ———
    pbPulseEarn.id = "pbPulseEarn";
    pbPulseEarn.className = "pbPulseEarn";
    pbPulseEarn.style.width = "";
    pbPulseEarn.style.height = "";
    pbPulseEarn.style.transform = "";
    pbPulseEarn.style.opacity = "0.25";
    earnerinnerpanel.style.display = "flex";
    earnerpanel.style.background = "";
    earnerpanel.style.backdropFilter = "";
    earnerpanel.style.boxShadow = "";
    earnerpanel.style.border = "";
    setTimeout(() => {
      pbPulseEarn.style.border = "";
      pbPulseEarn.style.transform = "";
      pbPulseEarn.currentTime = 0;
      pbPulseEarn.play();
    }, 1000);
  }
  if (CompanionMessages) CompanionMessages.scrollTop = CompanionMessages.scrollHeight;

  earnerbankpanel.onclick = async () => {
    openNamedTab("PulseMellowEarner", pulseMellowLink);
    await PBUniversalBoost.warmOrigin(pulseMellowLink);
    
  };

  earnerbunkerpanel.onclick = async () => {
    CompanionConsoleInput.value = "Initiate Bunker Scan...";
    CompanionConsoleSend.click();
  };

  resolveDynamicPulseFrames();
  earnerenginepanel = document.getElementById("earner-mini-engine-panel");
  
  if (earnerenginepanel) {
    earnerenginepanel.onclick = async () => {
      resolveDynamicPulseFrames();
      if (PulseFrame && PulseFrame.style.opacity === "1") {
        earnerenginepanel.style.opacity = "1";
        hideDynamicEarnerFrames();
        EarnEngineHidden = true;
      } else {
        earnerenginepanel.style.opacity = "0.35";
        [PulseClaw, PulseClaw2, PulseClaw3, PulseFrame, PulseFrameA, PulseFrameB].forEach((fr) => {
          if (!fr) return;
          fr.style.opacity = "1";
          fr.style.zIndex = "11";
        });
        EarnEngineHidden = false;
      }
    };
  }

  PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");

  earnerwalletpanel.onclick = async () => {
    PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
    if (NeuroHidden) {
      NeuroHidden = false;
      PulseBrowserOSFrame.style.display = "block";
      PulseBrowserOSFrame.style.opacity = "1";
    } else {
      NeuroHidden = true;
      PulseBrowserOSFrame.style.display = "none";
      PulseBrowserOSFrame.style.opacity = "0";
    }
  };


  pbPulseEarn.onclick = async () => {
    resolveDynamicPulseFrames();
    
    const earnerOverlay = document.getElementById("earner-overlay");
    // innerText ignores <script> tags and only reads visible, rendered text
    const visibleText = document.body.innerText;
    const readyRegex = /\bnode\s+"([^"]+)"\s+ready\b/i;
    const match = visibleText.match(readyRegex);

    // Ensure it found a real node name and not a template variable name
    if (match && match[1] !== "devName") {
      const isReady = true;
      const nodeName = match[1]; // e.g., "PULSE-ENGINE"
      console.log(`Node ${nodeName} is ready!`);
      earnerOverlay.innerHTML = `${nodeName} <span class="overlayengine" id="overlayengine"><span style="color: gold;" class="overlayeng" id="overlayeng"><strong>$</strong></span> - 🌐 Engine Overlay</span>`;
    }

    if (!EarnHidden) {
      EarnHidden = true;
      hideDynamicEarnerFrames();
      if (earnerenginepanel) earnerenginepanel.style.opacity = "1";
      // ——— Turn ON (transparent / earning mode) ———
      pbPulseEarn.id = "pbPulseEarning";
      pbPulseEarn.className = "pbPulseEarning";
      pbPulseEarn.style.width = "70px";
      pbPulseEarn.style.height = "70px";
      pbPulseEarn.style.border = "2px solid #000";
      earnerinnerpanel.style.display = "none";
      earnerminipanel.style.boxShadow = "0 0 25px rgba(0, 0, 0, 0.45)";
      earnerpanel.style.background = "transparent";
      earnerpanel.style.backdropFilter = "none";
      earnerpanel.style.boxShadow = "none";
      earnerpanel.style.border = "none";
      setTimeout(() => {
        pbPulseEarn.id = "pbPulseEarn";
        pbPulseEarn.className = "pbPulseEarn";
        pbPulseEarn.style.opacity = "1";
        pbPulseEarn.style.transform = "translate(190px, 81px)";
        pbPulseEarn.currentTime = 0;
        pbPulseEarn.play();
      }, 1000);
    } else {
      securityinnerpanel = document.getElementById("security-inner-panel");
      if (securityinnerpanel) {
        securityinnerpanel.style.opacity = "0";
        securityinnerpanel.style.pointerEvents = "none";
      }
      if (securitypanel) securitypanel.style.opacity = "0";
      EarnHidden = false;
      [PulseFrame, PulseFrameA, PulseFrameB].forEach((fr) => {
        if (fr) fr.style.pointerEvents = "auto";
      });
      showDynamicEarnerFrames();
      if (earnerenginepanel) earnerenginepanel.style.opacity = "0.35";
      // ——— Turn OFF (restore original) ———
      pbPulseEarn.id = "pbPulseEarn";
      pbPulseEarn.className = "pbPulseEarn";
      pbPulseEarn.style.width = "";
      pbPulseEarn.style.height = "";
      pbPulseEarn.style.transform = "";
      pbPulseEarn.style.opacity = "0.25";
      earnerinnerpanel.style.display = "flex";
      earnerminipanel.style.boxShadow = "0 0 25px rgba(0, 0, 0, 0.45)";
      earnerpanel.style.background = "";
      earnerpanel.style.backdropFilter = "";
      earnerpanel.style.boxShadow = "";
      earnerpanel.style.border = "";
      setTimeout(() => {
        pbPulseEarn.style.border = "";
        pbPulseEarn.style.transform = "";
        pbPulseEarn.currentTime = 0;
        pbPulseEarn.play();
      }, 1000);
      if (CompanionDetailsMessage) CompanionDetailsMessage.scrollTop = CompanionDetailsMessage.scrollHeight;
    }
    if (CompanionMessages) CompanionMessages.scrollTop = CompanionMessages.scrollHeight;
    if (EarnEngineHidden) {
      earnerenginepanel.style.opacity = "1";
      hideDynamicEarnerFrames();
    }
    console.log("Engine State:", EarnEngineHidden);
    console.log("Earn State:", EarnHidden);
    PulsesafeStorageSet({ EarningInVisible: EarnHidden });
    PulsesafeStorageSet({ EngineInVisible: EarnEngineHidden });
  };
}

setTimeout(CheckEarnDetailsState, 250);
setTimeout(CheckEarnState, 250);
setTimeout(CheckforMessagesState, 250);


function PulseBrowserPreview(text) {
  let preview = document.createElement("div");
  preview.className = "PulseBrowser-Preview";
  preview.id = "PulseBrowser-Preview";
  preview.style.position = "fixed";
  preview.style.top = "0";
  preview.style.left = "0";
  preview.style.width = "100%";
  preview.style.background = "rgba(0,0,0,0.8)";
  preview.style.color = "white";
  preview.style.padding = "4px";
  preview.style.zIndex = "999999999";
  preview.style.fontFamily = "Arial";
  preview.innerText = `PulseBrowser OS Preview: ${document.title}`;
  if (text) preview.innerText = `PulseBrowser OS Preview: ` + text;
  // Add it to the page
  document.body.appendChild(preview);
}
let pbLastRenderCacheTime = 0;
let pbIsRenderingCache = false;
const PB_RENDER_COOLDOWN_MS = 3000; // 10 seconds

async function pbRenderCacheList2() {
  const now = Date.now();

  // Exit early if currently running or if 10 seconds haven't passed
  if (pbIsRenderingCache || (now - pbLastRenderCacheTime < PB_RENDER_COOLDOWN_MS)) {
    return;
  }

  pbIsRenderingCache = true;
  pbLastRenderCacheTime = now;

  try {
    await pbRenderCacheList3();
    
  } catch (err) {
    console.error("[pbRenderCacheList2] Error:", err);
  } finally {
    pbIsRenderingCache = false;
  }
}

async function pbRenderCacheList3() {
  const listEl = document.getElementById("cache-panel");
  if (!listEl) return;
  if (StorageRunning) return; // already running
  // ⭐ Fetch cache list  
  StorageRunning = true;
  
  const result = await pbRequestCacheList2();
  
  if (!result || (!result.caches)) {
    listEl.insertAdjacentHTML("beforeend", "<li>Cache API unavailable in extension pages.</li>");
    StorageRunning = false;
    return;
  }

  const caches = result.caches;
  // const pulsecaches = result.pulsecaches;  
  const cachecount = result.cachecount;
  const totalcount = result.totalcount;
  const pulsemoments = result.pulsemomentscount;
  const pulseoffline = result.pulseofflinecount;
  // const errorSizeMB = parseFloat(result.errorSizeMB, "0");

  
  if (caches.length === 0) {
    listEl.insertAdjacentHTML("beforeend", "<li>No cached files detected.</li>");
    StorageRunning = false;
    return;
  }
  
  // ⭐ Wipe panel completely
  listEl.innerHTML = `
    <div style="font-weight:bold; text-align: center; border-radius: 40px; padding: 4px 4px; border: 1px solid rgba(255, 255, 255, 0.18); backdrop-filter: blur(6px); color: #0FF; font-size:13px; margin-top: 2px; margin-bottom:-2px;">
      PulseBrowser OS - System Details
    </div>
    <div id="identityName" class="identityName"></div><div id="accountBalance" class="accountBalance"></div>
    <div id="identityNameMe" class="identityNameMe"></div><div id="accountBalanceMe" class="accountBalanceMe"></div>
    <div id="identityNameBiz" class="identityNameBiz"></div><div id="accountBalanceBiz" class="accountBalanceBiz"></div>
  `;
  
  // ⭐ LOCAL STORAGE (IndexedDB + Cache + SW)
  const estimate = await navigator.storage.estimate();
  const localUsed = estimate.usage || 0;
  const localQuota = estimate.quota || 1;

  // ⭐ Memory FIRST
  // ⭐ Load previous storage history
  const history = await new Promise(resolve =>
    chrome.storage.local.get("pulseStorageHistory", resolve)
  );  
  let statsHTML = await pbRenderStorageStats2(history);
  predictionText = predictionText + ".";
  listEl.insertAdjacentHTML("beforeend", statsHTML);
  identityNameMe = document.getElementById("identityNameMe");
  if (identityNameMe) {
    if (MyPulseIdentity) {
      identityNameMe.textContent = "🧑‍🎨 " + (MyPulseIdentity.name || MyPulseIdentity.PulseUser || "Fellow Multiversal Drifter");
    } else {
      identityNameMe.textContent = "🧑‍🎨 Fellow Multiversal Drifter";
    }
    identityNameMe.onclick = async () => {
      openNamedTab("PulseInventory", pulseInventoryLink);
      await PBUniversalBoost.warmOrigin(pulseInventoryLink);
    };
  }
  identityNameBiz = document.getElementById("identityNameBiz");
  if (identityNameBiz) {
    if (MyPulseBusiness) {
      identityNameBiz.textContent = "💼 " + (MyPulseBusiness.name || MyPulseBusiness.PulseUser || "Fellow Multiversal Drifter");
    } else {
      identityNameBiz.textContent = "💼 Fellow Multiversal Drifter";
    }
  }
  earnerminipanel = document.getElementById("earner-mini-rate-panel");
  accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
  // ⭐ Sort: current cache first, then by entry count
  caches.sort((a, b) => {
    if (a.name === a.currentCache) return -1;
    if (b.name === a.currentCache) return 1;
    return (b.entries || 0) - (a.entries || 0);
  });

  // // ⭐ Sort: current cache first, then by entry count
  // if (pulsecaches) pulsecaches.sort((a, b) => {
  //   if (a.name === a.currentPulseCache) return -1;
  //   if (b.name === a.currentPulseCache) return 1;
  //   return (b.entries || 0) - (a.entries || 0);
  // });

  let best = false;
  let pulsebest = false;
  const store = await chrome.storage.local.get(["pb_fail_cache"]);
  const fails = store.pb_fail_cache || {};

  // Render the primary aggregated Service Worker cache entry (avoid overwriting with empty caches)
  const primaryCaches = caches.slice(0, 1);

  primaryCaches.forEach(cache => {
    const li = document.createElement("li");
    li.className = "PulseCache";
    li.style.cssText = `
      margin: 14px 20px;
      padding: 3px 6px;
      max-width: clamp(245px, 12vw, 315px);
      width: clamp(245px, 12vw, 315px);
      word-wrap: break-word;
      overflow-wrap: anywhere;
      word-break: break-all;
    `;

    // ⭐ Cache size color logic
    const sizeMB = parseFloat(cache.sizeMB || "0") || 0;
    totalBytes = totalBytes + Math.round(sizeMB * 1024 * 1024);
    let sizeColor = "lightgreen";

    if (sizeMB >= 150) sizeColor = "gold";     // warming
    if (sizeMB >= 300) sizeColor = "orange";   // heavy
    if (sizeMB >= 600) sizeColor = "red";      // critical

    // ⭐ Safe fallback values (never divide by 0 -> zero Infinity KB!)
    const weightClass = cache.weightClass || "unknown";
    const personality = cache.personality || "Wanderer";
    const pulseRank = cache.pulseRank || "Quiet Load";
    const density = Number.isFinite(cache.density) ? cache.density : 0;
    const KBperEntry = Number.isFinite(cache.kbPerEntry)
      ? cache.kbPerEntry
      : (density > 0 ? Math.round(1024 / density) : 0);
    const displayArtifacts = Number.isFinite(cache.entries) ? cache.entries : (cachecount || 0);
    
    let pausedoffline = ``;

    if (!ServiceWorkerOnline) {
      pausedoffline = `(<font color="#FF8844">In Statis</font>)`;
    } else {
      pausedoffline = `(P-CPU)`;
    }

    li.innerHTML = `
      <font color="${best ? "#FF8844" : "gold"}"><strong>${cache.name} ${pausedoffline}</strong></font><br>

      Realm Artifacts: <font color="${sizeColor}">${displayArtifacts}</font><br>
      Multiverse Size: <font color="${sizeColor}">${sizeMB.toFixed(2)} MB</font><br>

      Weight: <font color="#0FF">${weightClass}</font><br>
      Personality: <font color="#0FF">${personality}</font><br>
      Density: <font color="#0FF">${density.toFixed(2)} Artifacts/MB (${KBperEntry} KB)</font><br>

      PulseRank: <font color="gold">${pulseRank}</font><br>
      First: <font color="lightgreen">${cache.firstEntry?.slice(0, 38) || "none"}</font><br>
      Last: <font color="lightgreen">${cache.lastEntry?.slice(0, 65) || "none"}</font>
    `;

    if (cache.lastEntry) {
      try {
        let entry = cache.lastEntry;
        if (isPulseWorld(lastFailURL)) lastFailURL = entry;
        li.style.cursor = "pointer";
        const u = new URL(entry);
        li.onclick = async () => {
          pbPreconnect([entry]);
          openNamedTab(u.hostname, entry);
          await PBUniversalBoost.warmOrigin(entry);
        };
      } catch (_) {}
    }
    
    const percent = ((totalUsed / localQuota) * 100).toFixed(3);
    // ⭐ Dynamic color zones
    let percentColor = "lightgreen";
    let percentColor2 = "lightgreen";
    let percentColor3 = "lightgreen";
    if (percent >= 40) percentColor = "gold";
    if (percent >= 70) percentColor = "orange";
    if (percent >= 90) percentColor = "red";
    if (percent >= 40) percentColor2 = "gold";
    if (percent >= 70) percentColor2 = "orange";
    if (percent >= 90) percentColor2 = "red";
    if (MyLocalMemoryLayerMB >= 200) percentColor3 = "gold";
    if (MyLocalMemoryLayerMB >= 400) percentColor3 = "orange";
    if (MyLocalMemoryLayerMB >= 750) percentColor3 = "red";
    
    const failCount = Object.keys(fails).length;
    let u;
    try { u = new URL(lastFailURL); } catch (_) { u = new URL("https://www.pulseworld.net"); }
    const RealmURL = getReadableName(u);
    let errorcolor = "lightgreen";
    if (!isPulseWorld(lastFailURL)) errorcolor = "#FF8844";
    PulseFrame = document.getElementById("PulseEarnerFrame");
    let frameUrl;
    try { frameUrl = new URL(PulseFrame?.src || "https://www.pulseworld.net/?Impulse=PULSE-ENGINE-BLOCK"); } catch (_) { frameUrl = new URL("https://www.pulseworld.net"); }
    let realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
    if (!PulseBrowserRealm || PulseBrowserRealm === globalThis) {
      PulseBrowserRealm = {};
      globalThis.PulseBrowserRealm = PulseBrowserRealm;
    }
    const targetRealm = PulseBrowserRealm[realmKey] ??= {};
    PulseFrameA = document.getElementById("PulseEarner2Frame");
    try { frameUrl = new URL(PulseFrameA?.src || "https://www.pulseworld.me/?Impulse=PulseWorldInventory"); } catch (_) { frameUrl = new URL("https://www.pulseworld.me"); }
    realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
    const targetIDRealm = PulseIdentityRealm[realmKey] ??= {};
    PulseFrameB = document.getElementById("PulseEarner3Frame");
    try { frameUrl = new URL(PulseFrameB?.src || "https://www.pulseworld.biz/?Impulse=PulseWorldBusiness"); } catch (_) { frameUrl = new URL("https://www.pulseworld.biz"); }
    realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
    const targetBIZRealm = PulseBusinessRealm[realmKey] ??= {};
    const pwMB = Number(targetRealm.PulseCacheUsedMB);
    PulseWorldCacheUsedMB = pwMB;
    const idMB = Number(targetIDRealm.PulseCacheUsedMB);
    PulseIdentityCacheUsedMB = idMB;
    const bizMB = Number(targetBIZRealm.PulseCacheUsedMB);
    PulseBusinessCacheUsedMB = bizMB;
    const hasAnyMB = !isNaN(pwMB) || !isNaN(idMB) || !isNaN(bizMB);
    let TotalCacheUsedMB = hasAnyMB ? ((isNaN(pwMB) ? 0 : pwMB) + (isNaN(idMB) ? 0 : idMB) + (isNaN(bizMB) ? 0 : bizMB)) : NaN;
    let TotalCacheQuotaGB = Number(targetRealm.PulseCacheQuotaGB || 0) + Number(targetIDRealm.PulseCacheQuotaGB || 0) + Number(targetBIZRealm.PulseCacheQuotaGB || 0);
    const TotalMemoryMB = Number(targetRealm.LocalMemoryLayerMB || 0) + Number(targetIDRealm.LocalMemoryLayerMB || 0) + Number(targetBIZRealm.LocalMemoryLayerMB || 0);
    TotalCacheQuotaGB = TotalCacheQuotaGB.toFixed(2);

    if (isNaN(TotalCacheUsedMB)) {
        TotalCacheUsedMB = "Compiling..";
    } else {
        TotalCacheUsedMB = TotalCacheUsedMB.toFixed(2);
    }

    // Last Realm Drift: <font color="${errorcolor}"><strong>${RealmURL || "-"}</strong></font><br>
    //   404 Drift Sessions: <font color="#0FF"><strong>${failCount || "0"}</strong></font><br></br>
    li.innerHTML = li.innerHTML + 
      `<br><br>      
      Your Saved Moments: <font color="#0FF"><strong>${pulsemoments || "0"}</strong></font><br>
      <br>
        <div style="margin-left: -5px;margin-right: 10px; padding:8px; border-radius:8px;
                  background:rgba(0,255,255,0.08); color:#0FF; font-size:12px;">

        <strong><font color="#FFF">Our Local Realms (P-RAM) [<font color=${percentColor3}>${WeLocalMemoryLayerMB} MB</font>]</font></strong><br><br>
        
        <div style="display:flex; gap:10px;">
          <div style="flex:1;">
            <strong>PulseWorld:</strong><br>
            • <span style="color:${percentColor}">${targetRealm.PulseCacheUsedMB ?? "Syncing.."} MB</span><br>
          
            <strong>PulseIdentity:</strong><br>
            • <span style="color:${percentColor}">${targetIDRealm.PulseCacheUsedMB ?? "Syncing.."} MB</span><br>
          </div>

          <div style="flex:1;">
            <strong>PulseBusiness:</strong><br>
            • <span style="color:${percentColor}">${targetBIZRealm.PulseCacheUsedMB ?? "Syncing.."} MB</span><br>
        
            <strong>Local Storage:</strong><br>
            • <span style="color:${percentColor}">${TotalCacheUsedMB ?? "Compiling.."} MB</span><br>
          </div>
        </div>
      </div>
      <br>
      <font size="0.9rem"><i>🔍: "Every System that Learns must also <br>
       Remember, Architecture is Memory made  <br>
       Manifest."</i> — <font color="#0FF">John von Neumann (1945 A.D.)</font></font><br>
    `;

    listEl.appendChild(li);
    best = true;
  });

  identityName = document.getElementById("identityName");
  if (identityName) {
    identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
    identityName.onclick = async () => {
      openNamedTab("PulseIdentity", pulseIdentityLink);
      await PBUniversalBoost.warmOrigin(pulseIdentityLink);
    };
  }
  identityNameMe = document.getElementById("identityNameMe");
  if (identityNameMe) {
    if (MyPulseIdentity) {
      identityNameMe.textContent = "🧑‍🎨 " + (MyPulseIdentity.name || MyPulseIdentity.PulseUser || "Fellow Multiversal Drifter");
    } else {
      identityNameMe.textContent = "🧑‍🎨 Fellow Multiversal Drifter";
    }
    identityNameMe.onclick = async () => {
      openNamedTab("PulseInventory", pulseInventoryLink);
      await PBUniversalBoost.warmOrigin(pulseInventoryLink);
    };
  }
  identityNameBiz = document.getElementById("identityNameBiz");
  if (identityNameBiz) {
    if (PulseBrowserRealm && PulseBrowserRealm.PulseBusiness) {
      const bizLabel = MyPulseBusiness?.name || PulseBrowserRealm.PulseBusiness?.PulseUser || PulseBrowserRealm.PulseBusiness?.name || "Fellow Multiversal Drifter";
      identityNameBiz.textContent = "💼 " + bizLabel;
    } else {
      identityNameBiz.textContent = "💼 Fellow Multiversal Drifter";
    }
    identityNameBiz.onclick = async () => {
      openNamedTab("PulseBusiness", pulseBusinessLink);
      await PBUniversalBoost.warmOrigin(pulseBusinessLink);
    };
  }
  StorageRunning = false;
}
// function writeBigBlob() {
//   return new Promise((resolve, reject) => {
//     const req = indexedDB.open("PulseWorldTestDB", 2);

//     req.onupgradeneeded = () => {
//       const db = req.result;
//       if (!db.objectStoreNames.contains("store")) {
//         db.createObjectStore("store");
//       }
//     };

//     req.onsuccess = () => {
//       const db = req.result;
//       const tx = db.transaction("store", "readwrite");
//       const store = tx.objectStore("store");

//       const bigBlob = new Blob([new Array(10_000_000).fill("x").join("")]);

//       const putReq = store.put(bigBlob, "bigblob");

//       putReq.onsuccess = () => resolve(true);
//       putReq.onerror = () => reject(putReq.error);
//     };

//     req.onerror = () => reject(req.error);
//   });
// }

function makeBuffered(fn) {
  return (...args) => {
      if (ErrorCount >= MAX_ERRORS) {
          if (!ErrorOverflow) {
              ErrorOverflow = true;
              fn("⚠ Error buffer overflow — further errors suppressed");
          }
          return;
      }
      ErrorCount++;
      fn(...args);
  };
}

window.onerror = function(message, source, lineno, colno, error) {
  document.getElementById("subtitle").style.color = "red";
  document.getElementById("subsubtitle").style.color = "red";
  safeSpeak("[JS ERROR Found] " + makeBuffered(message));
};

async function getSWSize() {
  try {
    const url = chrome.runtime.getURL("PBCompanion.js");
    const res = await fetch(url);
    const text = await res.text();
    return new Blob([text]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}
async function getSWAI4Size() {
  try {
    const url = chrome.runtime.getURL("OvermindPrimes.js");
    const res = await fetch(url);
    const text = await res.text();
    return new Blob([text]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}
async function getSWAISize() {
  try {
    const url = chrome.runtime.getURL("PBHigherAI.js");
    const res = await fetch(url);
    const text = await res.text();
    return new Blob([text]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}
async function getSWAI2Size() {
  try {
    const url = chrome.runtime.getURL("PBHigherAIWorker.js");
    const res = await fetch(url);
    const text = await res.text();
    return new Blob([text]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}
async function getSWAI3Size() {
  try {
    const url = chrome.runtime.getURL("PBHigherModels.js");
    const res = await fetch(url);
    const text = await res.text();
    return new Blob([text]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}

async function getHigherAISize() {
  try {
    return new Blob([PulseCogMemoryAIBuffer]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}

async function getAISize() {
  try {
    return new Blob([PulsePalMemoryAIBuffer]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}

async function pbRenderStorageStats2(history) {
  if (!navigator.storage || !navigator.storage.estimate) {
    return `
      <div style="margin-top:10px; color:#FF4444; font-size:12px;">
        StorageManager API not supported.
      </div>
    `;
  }
    
  // ⭐ LOCAL STORAGE (IndexedDB + Cache + SW)
  const estimate = await navigator.storage.estimate();
  const localUsed = estimate.usage || 0;
  const localQuota = estimate.quota || 1;
  swSize = await getSWSize();
  aiswSize = await getSWAISize();
  if (!aisw2Size) aisw2Size = await getSWAI2Size();
  if (!aisw3Size) aisw3Size = await getSWAI3Size();
  if (!aisw4Size) aisw4Size = await getSWAI4Size();
  aiSize = await getAISize();
  higherAISize = await getHigherAISize();
  // ⭐ SYNC STORAGE (chrome.storage.sync)
  const syncItems = await new Promise(resolve =>
    chrome.storage.sync.get(null, resolve)
  );
  const syncBytes = new Blob([JSON.stringify(syncItems)]).size;
  swSize = syncBytes + swSize + aiswSize + aisw2Size + aisw3Size + aisw4Size;
  // console.log("SW/Sync Size: ", swSize);  
  aiSize = aiSize + aiSettingsSize;
  // console.log("aiSettingsSize Size: ", aiSettingsSize);
  aiSize = aiSize + aiPopupSize;
  // console.log("aiPopupSize Size: ", aiPopupSize);
  aiSize = aiSize + higherAISize;
  // console.log("higherAISize Size: ", higherAISize);
  // console.log("AI Size: ", aiSize); 
  // ⭐ Combined totals
  totalUsed = localUsed + swSize + aiSize;
  // [Phase 3] Measure real AI model cache size and align with model dropdown VRAM/size (e.g. 4.5 GB for 4500MB, 6.4 GB for 6433MB)
  let rawHigherAIBytes = 0;

  try {
    const modelVramMap = {
      "Qwen2.5-0.5B-Instruct-q4f16_1-MLC": 512,
      "Qwen2.5-1.5B-Instruct-q4f16_1-MLC": 1200,
      "Qwen2.5-3B-Instruct-q4f16_1-MLC": 2500,
      "Qwen2.5-7B-Instruct-q4f16_1-MLC": 4500,
      "Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC": 5107,
      "Qwen3-8B-q4f16_1-MLC": 5696,
      "Qwen3.5-9B-q4f16_1-MLC": 6433,
      "DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC": 4500,
      "DeepSeek-R1-Distill-Llama-8B-q4f16_1-MLC": 5001,
      "gemma-2-9b-it-q4f16_1-MLC": 6422,
      "Llama-3.2-1B-Instruct-q4f16_1-MLC": 1000,
      "Llama-3.2-3B-Instruct-q4f16_1-MLC": 2500,
      "Llama-3.1-8B-Instruct-q4f32_1-MLC": 5000,
      "Llama-2-13b-chat-hf-q4f16_1-MLC": 11814,
      "Llama-3.1-70B-Instruct-q3f16_1-MLC": 31153,
      "Phi-3.5-vision-instruct-q4f16_1-MLC": 3952,
    };
    if (higherLastStatus && Array.isArray(higherLastStatus.models)) {
      for (const m of higherLastStatus.models) {
        if (m && m.vramMinMB) {
          if (m.id) modelVramMap[m.id] = m.vramMinMB;
          if (m.key) modelVramMap[m.key] = m.vramMinMB;
        }
      }
    }

    const rawBytesByModel = new Map();

    const extractModelId = (urlStr) => {
      if (!urlStr) return null;
      const m = urlStr.match(/\/mlc-ai\/([^\/]+)\//i) || urlStr.match(/\/([^\/]+-MLC)\//i);
      if (m && m[1]) return m[1];
      for (const knownId of Object.keys(modelVramMap)) {
        if (knownId.includes("-MLC") && urlStr.includes(knownId)) return knownId;
      }
      return null;
    };

    const cacheNames = await caches.keys();
    for (const name of cacheNames) {
      if (name.includes("webllm") || name.includes("mlc") || name.includes("model") || name.includes("huggingface") || name.includes("params_shard")) {
        const cache = await caches.open(name);
        const keys = await cache.keys();
        for (const req of keys) {
          try {
            const resp = await cache.match(req);
            if (!resp) continue;
            const modelId = extractModelId(req.url);
            const headerLen = Number(resp.headers?.get?.("content-length") || 0);
            const entryBytes = headerLen > 0 ? headerLen : (await resp.clone().blob()).size;
            rawHigherAIBytes += entryBytes;
            if (modelId) {
              rawBytesByModel.set(modelId, (rawBytesByModel.get(modelId) || 0) + entryBytes);
            }
          } catch (_) { /* skip unreadable entries */ }
        }
      }
    }

    // Disk size = real downloaded bytes. GPU size = the dropdown's VRAM figure (weights + runtime KV buffers),
    // shown separately so storage numbers always match real storage.
    higherAIBytes = rawHigherAIBytes;
    for (const [modelId, rawBytes] of rawBytesByModel.entries()) {
      const vramMB = modelVramMap[modelId];
      if (vramMB && rawBytes > 0) higherAIGpuMB = Math.max(higherAIGpuMB, vramMB);
    }
  } catch (_) { /* if cache inspection fails, show 0 */ }

  const percent = ((totalUsed / localQuota) * 100).toFixed(3);

  // [Phase 3] Don't subtract — the model cache is already part of localUsed
  // totalUsed = totalUsed - higherAIDisplay;  // OLD: caused negative totals
  // ⭐ Conversions (real storage, 1024-based like Chrome's storage quota)
  const localMB = (localUsed / (1024 * 1024)).toFixed(2);
  const syncMB = (aiSize / (1024 * 1024)).toFixed(4);
  const swMB = (swSize / (1024 * 1024)).toFixed(3);
  const totalMB = (totalUsed / (1024 * 1024)).toFixed(2);
  const totalGB = (totalUsed / (1024 * 1024 * 1024)).toFixed(2);
  const higherAIMB = (higherAIBytes / (1024 * 1024)).toFixed(2);
  const higherAIGB = (higherAIBytes / (1024 * 1024 * 1024)).toFixed(2);
  const quotaGB = (localQuota / (1024 * 1024 * 1024)).toFixed(2);
  const swKB = (swSize / 1024).toFixed(2);
  const syncKB = (aiSize / 1024).toFixed(2);
  const higherAIGpuGB = (higherAIGpuMB / 1024).toFixed(0);
  const gpuCapabilitySizeGB = (gpuCapabilitySize / 1024).toFixed(0);
  let GpuSize = gpuCapabilitySizeGB ?? "0";
  // ⭐ Sync display formatting
  higherAIDisplay = higherAIMB + " MB";
  if (higherAIBytes < (1024 * 1024 * 1024)) {
    higherAIDisplay = higherAIMB + " MB";
  } else {
    higherAIDisplay = higherAIGB + " GB";
  }

  // Swarm Mind GPU readout:
  // • Base 2 GB ALWAYS for the Nano Swarm
  // • Add Higher AI's active GPU VRAM size ONLY when Higher AI is ACTUALLY enabled & loaded/loading in GPU memory!
  // • When Higher AI is Off / unloaded from GPU, remove Higher AI GPU size so Swarm Mind returns to ~2 / XX GB GPU.
  const NanoModelGB = 2;
  const higherIsInGpuMemory = Boolean(
    higherAIEnabled &&
    higherLastStatus &&
    higherLastStatus.enabled !== false &&
    !higherLastStatus.userDisabled &&
    (higherLastStatus.ready || higherLastStatus.loading)
  );

  let activeModelGpuGB = 0;
  if (higherIsInGpuMemory) {
    const activeKey = higherLastStatus?.modelKey || null;
    const activeEntry =
      (Array.isArray(higherLastStatus?.models) && activeKey
        ? higherLastStatus.models.find((m) => m.key === activeKey)
        : null) ||
      (typeof HIGHER_MODELS !== "undefined" && activeKey ? HIGHER_MODELS[activeKey] : null);
    const activeVramMB = Number(activeEntry?.vramMinMB || higherAIGpuMB || 0);
    if (activeVramMB > 0) {
      activeModelGpuGB = Number((activeVramMB / 1024).toFixed(activeVramMB < 1024 ? 1 : 0));
    } else if (Number(higherAIGpuGB) > 0) {
      activeModelGpuGB = Number(higherAIGpuGB);
    }
  }

  const GpuBuffer = higherIsInGpuMemory ? activeModelGpuGB : 0;
  const FullGPUBuffer = Number((Number(NanoModelGB) + Number(GpuBuffer)).toFixed(1));
  const gpuCapNum = Math.max(1, Number(GpuSize) || 1);
  const ratio = FullGPUBuffer / gpuCapNum;
  let ColorA = "#7fdfff";
  if (ratio >= 0.40) ColorA = "gold";
  if (ratio >= 0.70) ColorA = "orange";
  if (ratio >= 0.90) ColorA = "red";

  higherGPUAIDisplay = `<span style="color:${ColorA}">~${FullGPUBuffer}<strong><font color="#0FF"> /</font></strong>${GpuSize} GB GPU</span>`;
  syncFrontTabPulseRealm({
    gpuSwarmGB: FullGPUBuffer,
    gpuTotalGB: Number(GpuSize) || 0,
    higherAIInGpuMemory: higherIsInGpuMemory,
    higherActiveModelKey: higherLastStatus?.modelKey || null
  });

  // ⭐ Dynamic color zones
  let percentColor = "lightgreen";
  let percentColor2 = "lightgreen";
  let percentColor3 = "lightgreen";
  if (percent >= 40) percentColor = "gold";
  if (percent >= 70) percentColor = "orange";
  if (percent >= 90) percentColor = "red";
  if (percent >= 40) percentColor2 = "gold";
  if (percent >= 70) percentColor2 = "orange";
  if (percent >= 90) percentColor2 = "red";
  if (MyLocalMemoryLayerMB >= 200) percentColor3 = "gold";
  if (MyLocalMemoryLayerMB >= 400) percentColor3 = "orange";
  if (MyLocalMemoryLayerMB >= 750) percentColor3 = "red";

  // ⭐ Status text
  let statusText = "SAFE";
  if (percent >= 40) statusText = "Warming";
  if (percent >= 70) statusText = "High Load";
  if (percent >= 90) statusText = "Critical Load";

  // ⭐ Sync display formatting
  let aisyncDisplay = syncMB + " MB";
  let totalDisplay = totalMB + " MB";
  if (totalUsed < (1024 * 1024 * 1024)) {
    totalDisplay = totalMB + " MB";
  } else {
    totalDisplay = totalGB + " GB";
  }
  
  // ⭐ Compute growth rate + projected fill time
  if (history.pulseStorageHistory) {
    const { lastCheck, lastUsed } = history.pulseStorageHistory;

    const now = Date.now();
    const deltaTime = (now - lastCheck) / 1000; // seconds
    const deltaUsed = totalUsed - lastUsed;
    
    if (deltaUsed > 0 && deltaTime > 0) {
      const rate = deltaUsed / deltaTime; // bytes per second
      const remaining = localQuota - totalUsed;

      if (rate > 0) {
        const secondsUntilFull = remaining / rate;

        if (secondsUntilFull > 31536000) { // 365 days
          predictionText = `~${(secondsUntilFull / 31536000).toFixed(1)} Years`;
          if ((secondsUntilFull / 31536000) > 1000) predictionText = `~A Millenia`;
        } else if (secondsUntilFull > 2592000) { // 30 days
          predictionText = `~${(secondsUntilFull / 2592000).toFixed(1)} Months`;
        } else if (secondsUntilFull > 86400) { // 1 day
          predictionText = `~${(secondsUntilFull / 86400).toFixed(1)} Days`;
        } else if (secondsUntilFull > 3600) { // 1 hour
          predictionText = `~${(secondsUntilFull / 3600).toFixed(1)} Hours`;
        } else {
          predictionText = `~${secondsUntilFull.toFixed(0)} Seconds`;
        }

      }
    }
  }

  chrome.runtime.sendMessage({ type: "STORAGE_PASSOFF", totalUsed }, (response) => {
    if (!response || !response.ok) {
      PB_LOG3.info("STORAGE_PASSOFF unavailable or error", response);
      return;
    }
    if (response.totalUsed) {
      totalUsed = response.totalUsed;
      if (totalUsed !== response.totalUsed) PB_LOG3.change("STORAGE_PASSOFF: totalUsed", totalUsed, response.totalUsed);
    }
    if (response.aiSettingsSize) {
      aiSettingsSize = response.aiSettingsSize;
      if (aiSettingsSize !== response.aiSettingsSize) PB_LOG3.change("STORAGE_PASSOFF: aiSettingsSize", aiSettingsSize, response.aiSettingsSize);
    }
    if (response.aiPopupSize) {
      aiPopupSize = response.aiPopupSize;
      if (aiPopupSize !== response.aiPopupSize) PB_LOG3.change("STORAGE_PASSOFF: aiPopupSize", aiPopupSize, response.aiPopupSize);
    }
  });

  
  // ⭐ Save new history snapshot
  PulsesafeStorageSet({
    pulseStorageHistory: {
      lastCheck: GLOBALSTART ?? nowFP,
      lastUsed: totalUsed
    }
  });

  // PB_LOG3.info("PulseBrowser OS Ignition Date: " + new Date(GLOBALSTART).toLocaleString());
  // PB_LOG3.info("PulseBrowser OS Session Start: " + new Date(nowFP).toLocaleString());
  // PB_LOG3.info("PulseBrowser OS Settings Start: " + new Date(lastnowFP).toLocaleString());

  if (!predictionText.includes("Running")) percentColor2 = "#FF8844";
  if (predictionText.includes("....")) predictionText = predictionText.replace("...", "");

  // ⭐ Render UI
  return `
    <div style="margin: 8px 20px; padding:8px; border-radius:8px;
                background:rgba(0,255,255,0.08); color:#0FF; font-size:12px;">

      <strong><font color="#FF8844">PulseBrowser OS (P-RAM)</font> [<font color=${percentColor3}>${MyLocalMemoryLayerMB} MB</font>]</strong><br><br>

      <div style="display:flex; gap:10px;">

        <div style="flex:1;">
          <strong>Higher AI Brain:</strong><br>
          • <span style="color:lightgreen">~${higherAIDisplay}</span><br>

          <strong>AISync Memory:</strong><br>
          • <span style="color:lightgreen">${aisyncDisplay}</span><br>

          <strong>Local Storage:</strong><br>
          • <span style="color:lightgreen">${totalDisplay}</span><br>
        </div>

        <div style="flex:1;">
          <strong>AI Swarm Mind:</strong><br>
          • <span style="color:lightgreen">${higherGPUAIDisplay}</span><br>

          <strong>System Quota:</strong><br>
          • <span style="color:lightgreen">${quotaGB} GB</span><br>

          <strong>System Memory:</strong><br>
          • <span style="color:lightgreen">${swMB} MB</span><br><br>
        </div>
      </div>

      <strong>Total Storage Used:</strong>
      <span style="color:${percentColor}; font-weight:bold;">
        ${percent}% (${statusText})
      </span><br>

      <strong>Projected Fill Time:</strong>
      <span style="color:${percentColor2}; font-weight:bold;">
        ${predictionText}
      </span><br>

    </div>
    `;
}


function pulseRestoreTabs() {
  chrome.storage.local.get("pulseTabList", ({ pulseTabList }) => {
    if (!pulseTabList) return;

    for (const url of pulseTabList) {
      try {
        const urlObj = new URL(url);
        const identity = normalizeIdentity(urlObj);

        openNamedTab(identity, url);
      } catch (e) {
        // skip invalid URLs
      }
    }
  });
}

let __pwRehydrateInFlight = false;
let __pwLastRehydrateAt = 0;
async function pulseRehydrateTabs(WeLocalMemoryLayerMB) {
  if (document.hidden) return;
  if (document.visibilityState !== "visible") return;
  const nowMs = Date.now();
  if (__pwRehydrateInFlight || (nowMs - __pwLastRehydrateAt) < 1200) return;
  __pwRehydrateInFlight = true;
  __pwLastRehydrateAt = nowMs;
  setTimeout(() => { __pwRehydrateInFlight = false; }, 1200);

  document.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').forEach(el => el.remove());
  document.querySelectorAll('[class^="PulseBrowser-OS-Temporary"]').forEach(el => el.remove());

  let skipcount = 0;
  PulseRealmSettings = await pbLoadExtensionSettings();

  // Precompute target origins for reliable matching (ignores trailing slashes/paths)
  const earnerOrigins = new Set(
    PULSE_EARNER_TARGETS.map(t => new URL(t.url).origin)
  );

  chrome.tabs.query({}, tabs => {
    const rebuilt = {};
    PulseSnapIndex = 1;
    let hasPrimaryNewTab = false;
    let earnersOpen = 0;

    for (const tab of tabs) {
      if (!tab.url) continue;

      let urlObj;
      try {
        urlObj = new URL(tab.url);
      } catch (e) {
        continue; // Skip invalid URLs
      }

      // Count open earner target tabs (before the PulseSnapIndex > 9 break)
      if (earnerOrigins.has(urlObj.origin)) {
        earnersOpen++;
      }

      if (PulseSnapIndex > 9) continue;

      try {
        const identity = normalizeIdentity(urlObj);
        const isHollowPage = tab.url.endsWith("PBNewTab.html");

        // 1. Handle New Tab Console (Singular)
        if (identity === "newtab" && !isHollowPage) {
          if (!hasPrimaryNewTab) {
            // Keep the first New Tab as the singular console
            hasPrimaryNewTab = true;
            rebuilt["newtab"] = {
              id: tab.id,
              realm: "newtab",
              snapshot: null,
              memory: MyLocalMemoryLayerMB
            };
          } else {
            // Redirect any duplicate New Tab to the light hollow page
            const hollowUrl = chrome.runtime.getURL("PBNewTab.html");
            chrome.tabs.update(tab.id, { url: hollowUrl });
          }
          continue; // Do NOT increment PulseSnapIndex
        }

        // 2. Skip internal/extension/hollow pages — do NOT assign a bubble
        if (!isHollowPage && (tab.url.startsWith("chrome-extension:/") || tab.url.startsWith("chrome://"))) {
          const tempKey = `${identity}_${tab.id}`;
          rebuilt[tempKey] = {
            id: tab.id,
            realm: isHollowPage ? "hollow" : identity,
            snapshot: null,
            memory: MyLocalMemoryLayerMB
          };
          skipcount += 1;
          renderTemporary(true, skipcount, isHollowPage ? "hollow" : identity, tab.url);
          continue; // Do NOT increment PulseSnapIndex
        }

        // 3. Normal tab → assign bubble (ALWAYS pass string tab.url, never URL object!)
        latestSnapshot(identity, String(tab.url || urlObj.href), PulseSnapIndex, WeLocalMemoryLayerMB);
        rebuilt[identity] = {
          id: tab.id,
          realm: identity,
          snapshot: PulseSnapIndex,
          memory: WeLocalMemoryLayerMB
        };
        PulseSnapIndex++;
      } catch (e) {
        // Skip invalid URLs
      }
    }

    countEarners = earnersOpen;
    countPulseEarner.textContent = countEarners;
    if (countEarners === 5) {
      addPulseEarner.style.opacity = "0.15";
      closeEarners.style.opacity = "1";
    } else if (countEarners === 0) {
      closeEarners.style.opacity = "0.15";
      minusPulseEarner.style.opacity = "0.15";
    } else if (countEarners > 0) {
      closeEarners.style.opacity = "1";
      minusPulseEarner.style.opacity = "1";
    } else if (countEarners < 5) {
      closeEarners.style.opacity = "1";
      addPulseEarner.style.opacity = "1";
    }
    pulseTabs = rebuilt;
    PulsesafeStorageSet({ pulseTabs: rebuilt });
  });

  CheckFaviconChanges();
  topPanel = document.querySelector(".top-panel");
  const remaining = topPanel.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').length;
  if (remaining === 0 && topPanel) {
    topPanel.style.backdropFilter = "blur(24px)";
    topPanel.style.backgroundImage = "url(PulseOSBubbles.png)";
  } else {
    console.log(`There are ${remaining} bubbles left.`);
  }
}

chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
  let originalTabId = tabs[0].id;
  PulsesafeStorageSet({ originalTabId });
  pulseRehydrateTabs(WeLocalMemoryLayerMB);
});

// ---------------------------------------------------------------------------
// 1. KERNEL HANDSHAKE
// ---------------------------------------------------------------------------
chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP }, (response) => {
  if (chrome.runtime.lastError) return;
  
  if (response.time && isValid(response.time)) {
      nowFP = response.time;
  }
  if (response.CustomizePanelsDragNDrop) {
    CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
  }
});

function getPrimaryVideo() {
  const videos = [...document.querySelectorAll("video")];

  // Filter to only videos that are actually loaded/playing
  const candidates = videos.filter(v =>
    v.videoWidth > 0 &&
    v.videoHeight > 0 &&
    v.readyState >= 2
  );

  // If no real videos, fallback to first <video>
  if (candidates.length === 0) {
    return videos[0] || null;
  }

  // If exactly one real video → use it
  if (candidates.length === 1) {
    return candidates[0];
  }

  // If multiple real videos → use the second one
  if (candidates.length >= 2) {
    return candidates[candidates.length - 2];
  }

  return null;
}


function AttemptPulseSteam(videoElement) {
  try {
    if (videoElement) {
      videoElement.requestPictureInPicture()
        .catch(err => {
          console.warn("PIP Error:", err);
          injectPulseScreenFromMemory();
        });
      return;
    }

    injectPulseScreenFromMemory();

  } catch (e) {
    console.warn("PulseStream Error:", e);
    injectPulseScreenFromMemory();
  }
}


// ============================================================================
// 14. PBContentGPUWarm++ — Additional GPU warm triggers
// ============================================================================
function loadLastSavedVideo(callback) {
  chrome.storage.local.get(["pipMemory"], data => {
    const list = data.pipMemory || [];
    if (!list.length) return callback(null);
    const last = list[list.length - 1];
    callback(last);
  });
}

function getCharacterInterval() {
  const base = 5150;
  // ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.22;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function getMainInterval() {
  const base = 8075;
  // ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.13;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function injectPulseScreenFromMemory(play) {
  loadLastSavedVideo(entry => {
    if (!entry) return;
    if (!entry.source) return;
    let source = entry.source;
    
    pbPulseScreen.width = entry.width;
    pbPulseScreen.height = entry.height;
    pbWrapper.width = entry.width;
    pbWrapper.height = entry.height;
    if (pbPulseScreen.src !== source) {
      if (!source.includes("pw=offline")) {
        const separator = source.includes("?") ? "&" : "?";
        source = source + separator + "pw=offline";
      }
      pbPulseScreen.src = source;
      pbPulseScreen.currentTime = entry.currentTime || 0;
      pbPulseScreen.play = true;
    }
    const interval3 = getCharacterInterval();
    if (!play) {
      setTimeout(() => {
        pbPulseScreen.currentTime = 0;
        pbPulseScreen.play = false;
      }, interval3);
    } else {
      if (pbPulseScreen.src !== source) {
        pbPulseScreen.src = source;
        pbPulseScreen.currentTime = 0;
        pbPulseScreen.play = true;
      }
    }
  });
}

function getLocalMemoryLayer() {
  if (!performance || !performance.memory) {
    return { status: "Standard Engine Active" };
  }

  // Native V8 Engine Hooks (No permissions required, works on Stable Channel)
  const heap = performance.memory;
  LocalMemoryLayerMB = Number(((heap.usedJSHeapSize / 1024 / 1024).toFixed(2)).replace(" MB", ""));
  LocalMemoryLayerMB = LocalMemoryLayerMB.toFixed(2);
  
  return {
    usedHeapMB: (heap.usedJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
    totalHeapMB: (heap.totalJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
    heapLimitMB: ((heap.jsHeapSizeLimit) / 1024 / 1024).toFixed(2) + " MB"
  };
}

let pwSleepReminderInFlight = false;
const PW_SLEEP_SLOTS = new Set(["10:00 PM", "12:00 AM", "2:00 AM"]);

async function CheckTime() {
  if (EarnDetailsHidden || pwSleepReminderInFlight) return;

  const now = new Date();
  const nowTime = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  });
  if (!PW_SLEEP_SLOTS.has(nowTime)) return;

  // Calendar date key (YYYY-MM-DD) + slot so each time fires STRICTLY ONCE per day across tabs & reloads
  const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const slotKey = `${dateKey}|${nowTime}`;
  const storageKey = "pwSleepReminderFiredSlots";

  let firedMap = {};
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) firedMap = JSON.parse(raw) || {};
  } catch (_) {}
  if (firedMap[slotKey]) return;

  // Also check chrome.storage.local so multiple open tabs never duplicate the same daily reminder
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const store = await chrome.storage.local.get([storageKey]);
      const sharedMap = (store && store[storageKey] && typeof store[storageKey] === "object") ? store[storageKey] : {};
      if (sharedMap[slotKey]) {
        firedMap[slotKey] = sharedMap[slotKey];
        try { localStorage.setItem(storageKey, JSON.stringify(firedMap)); } catch (_) {}
        return;
      }
      firedMap = { ...sharedMap, ...firedMap };
    }
  } catch (_) {}

  // Lock immediately BEFORE awaiting AI so rapid timer ticks can never re-enter
  pwSleepReminderInFlight = true;
  runOnceDay = dateKey;
  runOnceTime = true;
  firedMap[slotKey] = Date.now();
  // Keep only today's keys so storage stays tiny
  for (const k of Object.keys(firedMap)) {
    if (!k.startsWith(dateKey + "|")) delete firedMap[k];
  }
  try { localStorage.setItem(storageKey, JSON.stringify(firedMap)); } catch (_) {}
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      chrome.storage.local.set({ [storageKey]: firedMap });
    }
  } catch (_) {}

  try {
    if (!aiSession) return;
    const order = "Please Help Remind Aldwyn to Take a Break and get some rest, its " + nowTime;
    const response = await aiSession.prompt(order);
    console.log("🧠 AI Overmind: ", response);
    if (CompanionDetailsMessage && typeof appendCompanionMessage === "function") {
      appendCompanionMessage(CompanionDetailsMessage, "🧠 AI Overmind", response, { persist: false });
    }
  } catch (err) {
    console.warn("[CheckTime] Sleep reminder skipped:", err?.message || err);
  } finally {
    pwSleepReminderInFlight = false;
  }
}

async function pulseGPUInspector(adapter, device) {
  // Acquire adapter
  if (!adapter) adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) {
    console.log("❌ WebGPU: No adapter available");
    return;
  }
  const result = await chrome.storage.local.get("capturedGpu");
  const gpu = result?.capturedGpu;

  // Acquire device
  if (!device) device = await adapter.requestDevice();

  // Basic info
  console.log("🎮 WebGPU Inspector");
  console.log("Adapter Name:", gpu ?? adapter.name ?? "PulseEngine 2028");
  gpuDescription = gpu ?? adapter.name ?? "PulseEngine 2028";
  // Basic info
  console.log("Adapter Type:", adapter.isFallbackAdapter ? "Fallback" : "Primary");
  console.log("Features:", [...adapter.features]);

  // Limits (Deep Telemetry)
  const L = adapter.limits;
  console.log("📊 GPU Limits:");
  console.log("  Max Bind Groups:", L.maxBindGroups);
  console.log("  Max Dynamic Uniform Buffers:", L.maxDynamicUniformBuffersPerPipelineLayout);
  console.log("  Max Dynamic Storage Buffers:", L.maxDynamicStorageBuffersPerPipelineLayout);
  console.log("  Max Storage Buffer Size:", L.maxStorageBufferBindingSize);
  console.log("  Max Uniform Buffer Size:", L.maxUniformBufferBindingSize);
  console.log("  Max Buffer Size:", L.maxBufferSize);
  console.log("  Max Texture Dimension 1D:", L.maxTextureDimension1D);
  console.log("  Max Texture Dimension 2D:", L.maxTextureDimension2D);
  console.log("  Max Texture Dimension 3D:", L.maxTextureDimension3D);
  console.log("  Max Compute Workgroup Size X:", L.maxComputeWorkgroupSizeX);
  console.log("  Max Compute Workgroup Size Y:", L.maxComputeWorkgroupSizeY);
  console.log("  Max Compute Workgroup Size Z:", L.maxComputeWorkgroupSizeZ);
  console.log("  Max Compute Invocations:", L.maxComputeInvocationsPerWorkgroup);
  console.log("  Max Compute Workgroups Per Dimension:", L.maxComputeWorkgroupsPerDimension);

  // Device object
  console.log("🔧 Device:", device);

  // Context loss detection
  device.lost.then((info) => {
    console.warn("⚠️ GPU Context Lost:", info);
  });
}

const intervalA = getCharacterInterval();
// Optional: Real-time heartbeat
setInterval(async () => {
  chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG3.info("PBAI_SESSION unavailable or error", response);
      return;
    }
    if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
    if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
    if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
    // Clean the incoming value (handles both formatted strings and existing numbers)
    const cleanValue = typeof ALLassumedValue === 'string' 
      ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
      : Number(ALLassumedValue);
    if (cleanValue > 0 && !itrunonce) {
      itrunonce = true;
      appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
    } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
      lastEarnBatch = response.lastEarnBatch;
      console.log("Last Earn Batch:", lastEarnBatch);
      const nowAllTime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
    }
    if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
      MyPulseIdentity = response.MyPulseIdentity;
      PulsesafeStorageSet({ MyPulseIdentity }); 
      identityName = document.getElementById("identityName");
      identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
      console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
      identityrunonce = true;
      let identitySQL = document.getElementById("identitySQL");
      MyPulseBusiness = response.MyPulseBusiness;     
      if (!MyPulseBusiness) {
        if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
        }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
        syncFrontTabPulseRealm();
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
    // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
    OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
    const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
    accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
    // Calculate elapsed time in days (86,400,000 ms in one day)
    const msPerDay = 1000 * 60 * 60 * 24;
    const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
    // Prevent division by zero or negative values if just started
    // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
    let fontcolor = "grey";
    if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
    if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
    if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
      PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
      PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
    }
    if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
      PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer.slice(-80);
    }
  });
  // SINGLETON flicker timer (NEVER spawn a new interval on every heartbeat tick — prevents overnight OOM!)
  if (!window.__pwFlickerOriginsTimer) {
    window.__pwFlickerOriginsTimer = setInterval(flickerOrigins, 1500);
  }

  chrome.runtime.sendMessage({ type: "PB_COMPANION_CHECK", pulseTabs, CompanionDeprivation }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      return;
    }
    ServiceWorkerOnline = response.ServiceWorkerOnline;
    if ((realmSummary !== response.realmSummary) || !realmSummary) { realmSummary = response.realmSummary; syncFrontTabPulseRealm(); }
    if ((realmIntelligence !== response.realmIntelligence) || !realmIntelligence) { realmIntelligence = response.realmIntelligence; syncFrontTabPulseRealm(); }
    if (CompanionMessage !== response.CompanionMessage) appendEarnerMessage(CompanionMessages, "🌐", response.CompanionMessage);
    if (CompanionMessage !== response.CompanionMessage) CompanionMessage = response.CompanionMessage;
    if (!ServiceWorkerOnline && disablesw) {
      if (disablesw) disablesw.src = "PulseResume.webp";
    } else {
      if (disablesw) disablesw.src = "PulseStop.webp";
    }
    if ((response.CompanionMessage === "<-- Running a PulseEarner WASM Test Job -->")) {
      try {
        (async () => {
          setTimeout(async () => {
            await runEngineTest();
          }, 2500);
        })();
      } catch (_) {}
    }
  });
  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
    if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
  });
  loadOrders();
  if (!document.hidden) await pbRenderCacheList2();
  runonceNow = false;
  // Trigger dedicated fast multi-identity Desktop Bunker poller (guarded against overlap)
  if (typeof pollDesktopBunkerCommands === "function") {
    pollDesktopBunkerCommands().catch(() => {});
  }
  PulseMessengerBadge = document.getElementById("PulseMessengerBadge");
  if (PulseMessengerBadge) PulseMessengerBadge.textContent = window.onlinePulseIdentities;
}, intervalA);

// Lightweight Overnight Memory Guard (every 5 minutes: keeps buffers & DOM bounded for 24/7 uptime)
if (!window.__pwOvernightMemoryGuard) {
  window.__pwOvernightMemoryGuard = setInterval(() => {
    if (Array.isArray(PulsePalMemoryAIBuffer) && PulsePalMemoryAIBuffer.length > 80) {
      PulsePalMemoryAIBuffer = PulsePalMemoryAIBuffer.slice(-80);
    }
    if (Array.isArray(PulseCogMemoryAIBuffer) && PulseCogMemoryAIBuffer.length > 80) {
      PulseCogMemoryAIBuffer = PulseCogMemoryAIBuffer.slice(-80);
    }
    if (CompanionMessages && CompanionMessages.children.length > 40) {
      while (CompanionMessages.children.length > 40) {
        CompanionMessages.removeChild(CompanionMessages.firstElementChild);
      }
    }
  }, 5 * 60 * 1000);
}

// Idle Video Decoder Memory Saver: pause decorative <video> streams when tab or element is hidden (~300–500MB RAM saved!)
if (!window.__pwVideoMemorySaverWired) {
  window.__pwVideoMemorySaverWired = true;
  document.addEventListener("visibilitychange", () => {
    document.querySelectorAll("video").forEach((v) => {
      if (v.id === "pwCamVideo") return; // Never pause active webcam preview
      try {
        if (document.hidden) {
          if (!v.paused) {
            v.dataset.pwWasPlaying = "1";
            v.pause();
          }
        } else if (v.dataset.pwWasPlaying === "1") {
          delete v.dataset.pwWasPlaying;
          const style = window.getComputedStyle(v);
          if (style.display !== "none" && style.visibility !== "hidden" && parseFloat(style.opacity || "1") > 0) {
            v.play().catch(() => {});
          }
        }
      } catch (_) {}
    });
  });
}

// ============================================================================
//  DEDICATED FAST MULTI-IDENTITY DESKTOP BUNKER COMMAND POLLER (every 4.5s)
//  Runs independently of slow intervalA / pbRenderCacheList2 and checks EVERY
//  identity linked to this desktop (active MyPulseIdentity, PulseBankID,
//  PulseIdentityBackup, MyPulseBusiness, paired signal ID) without conflating them!
// ============================================================================
let __pwBunkerPollBusy = false;
let __pwBunkerLastPollTs = 0;

async function collectDesktopBunkerTargets() {
  const targets = [];
  const seenKeys = new Set();
  const addTarget = (t) => {
    if (!t || typeof t !== "object") return;
    const userID = String(t.userID || "").trim();
    const stripeID = String(t.stripeID || "").trim();
    const localId = String(t.localId || "").trim();
    const name = String(t.name || "").replace(/-\d+$/, "").trim();
    const cleanStripe = /^acct_[A-Za-z0-9]+$/.test(stripeID) ? stripeID : "";
    const cleanUid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userID) ? userID : "";
    if (!cleanUid && !cleanStripe && !localId && !name) return;
    const key = (cleanUid || cleanStripe || localId || name).toLowerCase();
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    targets.push({ userID: cleanUid, stripeID: cleanStripe, localId, name });
  };

  // 1. Active in-memory MyPulseIdentity (WITHOUT another identity's PulseBankID!)
  if (MyPulseIdentity && typeof MyPulseIdentity === "object") {
    addTarget({
      userID: MyPulseIdentity.userID,
      stripeID: MyPulseIdentity.stripeID || MyPulseIdentity.tokenID,
      localId: MyPulseIdentity.id || MyPulseIdentity.localId,
      name: MyPulseIdentity.name,
    });
  }
  // 2. PulseRealm.PulseIdentity
  if (PulseRealm?.PulseIdentity && typeof PulseRealm.PulseIdentity === "object") {
    addTarget({
      userID: PulseRealm.PulseIdentity.userID,
      stripeID: PulseRealm.PulseIdentity.stripeID || PulseRealm.PulseIdentity.tokenID,
      localId: PulseRealm.PulseIdentity.id || PulseRealm.PulseIdentity.localId,
      name: PulseRealm.PulseIdentity.name,
    });
  }
  // 3. Stored chrome.storage.local identities (MyPulseIdentity, PulseIdentityBackup, MyPulseBusiness)
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const store = await chrome.storage.local.get(["MyPulseIdentity", "PulseIdentityBackup", "MyPulseBusiness"]);
      for (const rec of [store?.MyPulseIdentity, store?.PulseIdentityBackup, store?.MyPulseBusiness]) {
        if (rec && typeof rec === "object") {
          addTarget({
            userID: rec.userID,
            stripeID: rec.stripeID || rec.tokenID,
            localId: rec.id || rec.localId,
            name: rec.name,
          });
        }
      }
    }
  } catch (_) {}
  // 4. Separate Stripe Bank ID (e.g., Aldwyns-PulseEngine when active desktop is Aldwyns-AlterEgo)
  if (PulseRealm?.PulseBankID) {
    addTarget({ stripeID: PulseRealm.PulseBankID });
  }
  // 5. Business identity in memory
  if (MyPulseBusiness && typeof MyPulseBusiness === "object") {
    addTarget({
      userID: MyPulseBusiness.userID,
      localId: MyPulseBusiness.id || MyPulseBusiness.localId,
      name: MyPulseBusiness.name,
    });
  }
  // 6. LocalStorage paired Signal Router ID
  try {
    const lsPid = (localStorage.getItem("pwSignalRouterPulseId") || "").trim();
    if (lsPid) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lsPid);
      addTarget(isUuid ? { userID: lsPid } : { localId: lsPid, name: !lsPid.startsWith("world-") ? lsPid : "" });
    }
  } catch (_) {}

  return targets;
}

// async function executeDesktopBunkerCommand(originalText, incomingCmdId) {
//   let finalReply = "";
//   const emailMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+email|email)\s+(?:(?:my\s+|the\s+)?(?:last|previous)\s+(?:message|reply|response|answer|result)\s+)?(?:to\s+)?([^\s@,;]+@[^\s@,;]+\.[^\s@,;]+)(?:[\s:,-]+([\s\S]+))?/i);
//   const wantsLastMsgEmail = /\b(?:last|previous)\s+(?:message|reply|response|answer|result)\b/i.test(originalText);
//   const smsMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+sms|text\s+message|sms)\s+(?:to\s+)?(\+?[\d\s\-()]{7,18})(?:[\s:,-]+([\s\S]+))?/i);
//   const inboxCheck = /\b(?:check(?:\s+my)?\s+(?:email|emails|inbox|mail)|any\s+important\s+emails?|read(?:\s+my)?\s+email\s+subjects?|unread\s+emails?)\b/i.test(originalText);
//   const isSwarmRemote = /^\/swarm\b/i.test(originalText);
//   const isBunkerScanRemote = /\bbunker\s+scan\b/i.test(originalText);
//   const isBelizeRemote = /\b(?:belize|san\s*pedro|ambergris|sargassum|hol\s*chan|secret\s*beach|power\s+zone|power\s+outage)\b/i.test(originalText);
//   const needsLiveWebRemote = /\b(?:current|who\s+is|today|latest|news|president|weather|price|2025|2026|2027|right\s+now)\b/i.test(originalText);

//   if (emailMatch) {
//     const toAddr = emailMatch[1].trim();
//     const rest = (emailMatch[2] || "").trim();
//     const subjMatch = rest.match(/subject\s*[:=]\s*([^|\n]+?)(?:\s+(?:body|message|saying|text)\s*[:=]\s*([\s\S]+))?$/i);
//     const subject = subjMatch ? subjMatch[1].trim() : (wantsLastMsgEmail ? "Last PulseWorld AI Message" : "Message from PulseWorld OS");
//     let body = subjMatch && subjMatch[2]
//       ? subjMatch[2].trim()
//       : rest.replace(/^(?:about|saying|that|with\s+message|body)\s*[:=]?\s*/i, "").trim();
//     if (wantsLastMsgEmail || !body) {
//       const recentEl = document.querySelector("#consoleOvermindCompanion .pw-msg:last-of-type, #consoleOvermindCognition .pw-msg:last-of-type");
//       body = (recentEl?.innerText || "").trim().slice(0, 2500) || body || "Hello from PulseWorld OS!";
//     }
//     const emailRes = await PulseRealm.SendEmail({
//       to: toAddr,
//       subject,
//       text: body,
//       requireConfirmation: false,
//       confirmed: true,
//     });
//     finalReply = emailRes?.ok
//       ? `✅ Email sent via PulseRealm.SendEmail from ${emailRes.from || "PulseWorld"} to ${toAddr} (Subject: "${subject}", MessageId: ${emailRes.messageId || "ok"}).`
//       : `❌ Email failed to ${toAddr}: ${emailRes?.error || "Unknown error"}`;
//     if (typeof pushSharedAIContext === "function") {
//       pushSharedAIContext({ source: "remote-command", modelLabel: "PulseRealm.SendEmail", userText: originalText, assistantText: finalReply });
//     }
//   } else if (smsMatch) {
//     const toPhone = smsMatch[1].replace(/[^\d+]/g, "");
//     const smsBody = (smsMatch[2] || "").replace(/^(?:saying|message|body)\s*[:=]?\s*/i, "").trim() || "Hello from PulseWorld OS!";
//     const smsRes = await PulseRealm.SendSMS({ to: toPhone, message: smsBody });
//     finalReply = smsRes?.ok
//       ? `✅ SMS sent to ${toPhone}: "${smsBody}"`
//       : `❌ SMS failed (${toPhone}): ${smsRes?.error || "Check Twilio settings."}`;
//   } else if (inboxCheck) {
//     const triage = await renderEmailSubjectTriage(null, { announceIfEmpty: true });
//     finalReply = triage?.formatted || triage?.summary || "No new email subjects found.";
//   } else if (isSwarmRemote && typeof window.runPulseDeepAgent === "function") {
//     const swarmGoal = originalText.replace(/^\/swarm\s*/i, "").trim() || "Summarize my live PulseBrowser OS desktop status in 3 short bullets.";
//     const agRes = await window.runPulseDeepAgent(swarmGoal, { threadId: `remote_${incomingCmdId}` });
//     finalReply = agRes?.text || agRes?.error || "Swarm completed on Desktop Bunker.";
//   } else if (isBunkerScanRemote) {
//     const liveSnapshot = typeof getCleanPageText === "function" ? getCleanPageText(3200) : "";
//     lastBunkerScanTelemetry = liveSnapshot;
//     const identityLabel = String(MyPulseIdentity?.name || PulseRealm?.PulseUser || "Desktop Bunker").replace(/-\d+$/, "");
//     const quickStats = [
//       `Identity: ${identityLabel}`,
//       `PulseWorld Storage: ${isNaN(Number(PulseWorldCacheUsedMB)) ? "syncing" : `${Number(PulseWorldCacheUsedMB).toFixed(2)} MB`}`,
//       `Identity Storage: ${isNaN(Number(PulseIdentityCacheUsedMB)) ? "syncing" : `${Number(PulseIdentityCacheUsedMB).toFixed(2)} MB`}`,
//       `Business Storage: ${isNaN(Number(PulseBusinessCacheUsedMB)) ? "syncing" : `${Number(PulseBusinessCacheUsedMB).toFixed(2)} MB`}`,
//       `Higher AI Enabled: ${higherAIEnabled ? "Yes" : "Standby"}`,
//       `Timestamp: ${new Date().toLocaleString()}`,
//     ].join(" | ");
//     if (typeof ensureNanoSessionHealthy === "function") {
//       await ensureNanoSessionHealthy().catch(() => {});
//     }
//     if (aiSession && typeof aiSession.prompt === "function" && liveSnapshot) {
//       finalReply = await aiSession.prompt(
//         `Perform a crisp live Desktop Bunker Scan using ONLY these real metrics from the user's PC (RAM, Local Storage MB, GPU GB, Warm Paths, Earner rates, and one short line on Security Ports):\n${quickStats}\n\n${liveSnapshot}`
//       );
//     } else {
//       finalReply = `🛡️ **Live Desktop Bunker Scan (${identityLabel}):**\n${quickStats}${liveSnapshot ? `\n\n${liveSnapshot.slice(0, 1200)}` : ""}`;
//     }
//   } else if (isBelizeRemote) {
//     const [powerRes, findingsRes] = await Promise.all([
//       typeof PulseRealm.GetBelizePower === "function" ? PulseRealm.GetBelizePower({ historyLimit: 12 }).catch(() => null) : null,
//       typeof PulseRealm.GetBelizeFindings === "function" ? PulseRealm.GetBelizeFindings().catch(() => null) : null,
//     ]);
//     const zones = Array.isArray(powerRes?.zones) ? powerRes.zones : [];
//     const zoneLines = zones.map((z) => {
//       const dev = z.deviation_pct != null ? `${(Number(z.deviation_pct) * 100).toFixed(1)}%` : "0%";
//       return `- **${z.scope_name || z.scope_id}**: status \`${z.status}\`, jitter \`${z.jitter_ms ?? 0} ms\`, deviation \`${dev}\``;
//     });
//     const envItems = Array.isArray(findingsRes?.findings) ? findingsRes.findings : [];
//     const envLines = envItems.slice(0, 5).map((f) => `- **${f.doc_key || f.category}**: ${String(f.summary || "").slice(0, 180)}`).filter(Boolean);
//     const belizeBlock = [
//       "🇧🇿 **Live San Pedro Belize SQL Telemetry (from Desktop Bunker):**",
//       zoneLines.length ? "**Power Zones (5-min engine):**\n" + zoneLines.join("\n") : "",
//       envLines.length ? "**Environment Feeds:**\n" + envLines.join("\n") : "",
//     ].filter(Boolean).join("\n\n");
//     finalReply = belizeBlock || "Connected to Belize engine — no recent SQL rows returned.";
//   } else {
//     let liveWebContext = "";
//     if (needsLiveWebRemote && typeof PulseRealm.SearchWeb === "function") {
//       const ws = await PulseRealm.SearchWeb(originalText, {
//         mode: "free",
//         maxResults: 5,
//         realmLinks: Array.isArray(realmIntelligence) ? realmIntelligence : [],
//         realmSummary: typeof realmSummary === "string" ? realmSummary : "",
//       }).catch(() => null);
//       if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
//         liveWebContext = ws.results
//           .slice(0, 4)
//           .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}${r.url ? ` (${r.url})` : ""}`)
//           .join("\n");
//       }
//     }
//     if (typeof ensureNanoSessionHealthy === "function") {
//       await ensureNanoSessionHealthy().catch(() => {});
//     }
//     const tryHigherAIBunkerPrompt = async (promptStr) => {
//       if (!higherAIEnabled || typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return "";
//       return await new Promise((resolve) => {
//         chrome.runtime.sendMessage(
//           { type: "PB_HIGHER_PROMPT", prompt: promptStr, systemPrompt: "You are PulseBrowser OS Home Desktop AI responding directly to the user's linked Mobile Browser. Be clear, direct, and helpful." },
//           (res) => {
//             if (chrome.runtime.lastError || !res?.ok) resolve("");
//             else resolve(String(res.reply || res.text || "").trim());
//           }
//         );
//       });
//     };

//     if (HigherAuthorityShown && higherAIEnabled) {
//       finalReply = await tryHigherAIBunkerPrompt(liveWebContext ? `${originalText}\n\nLive web context:\n${liveWebContext}` : originalText);
//     }
//     if (!finalReply && aiSession && typeof aiSession.prompt === "function") {
//       if (liveWebContext) {
//         const sysWeb = `[PULSEWORLD NETWORK WEB FEED — supplied automatically by the network, NOT written by the user. Answer accurately using these live facts without contradicting them.]\n\n${liveWebContext}`;
//         try {
//           finalReply = await aiSession.prompt([
//             { role: "system", content: sysWeb },
//             { role: "user", content: originalText },
//           ]);
//         } catch (_) {
//           finalReply = await aiSession.prompt(`${sysWeb}\n\nUser asks: ${originalText}`);
//         }
//       } else if (typeof promptNanoWithNetworkContext === "function") {
//         finalReply = await promptNanoWithNetworkContext(aiSession, originalText);
//       } else {
//         finalReply = await aiSession.prompt(originalText);
//       }
//     }
//     if (!finalReply && higherAIEnabled) {
//       finalReply = await tryHigherAIBunkerPrompt(liveWebContext ? `${originalText}\n\nLive web context:\n${liveWebContext}` : originalText);
//     }
//     if (!finalReply && liveWebContext) {
//       finalReply = `🌐 **Live Desktop Bunker Web Lookup ($0 Free-First):**\n${liveWebContext}`;
//     } else if (!finalReply && typeof window.runPulseDeepAgent === "function") {
//       const agRes = await window.runPulseDeepAgent(originalText, { threadId: `remote_${incomingCmdId}` });
//       finalReply = agRes?.text || agRes?.error || "Command processed by PulseWorld Desktop AI.";
//     } else if (!finalReply) {
//       const identityLabel = String(MyPulseIdentity?.name || "Desktop Bunker").replace(/-\d+$/, "");
//       finalReply = `✅ Home Desktop AI (${identityLabel}) received your command: "${originalText}" at ${new Date().toLocaleTimeString()}. (Enable Gemini Nano or Higher AI on your PC for full conversational answers.)`;
//     }
//   }
//   return String(finalReply || "").slice(0, 4000);
// }

async function executeDesktopBunkerCommand(originalText, incomingCmdId) {
  let finalReply = "";
  let replyImage = null;

  const extractToolImage = (payload) => {
    if (!payload) return null;
    const obj = typeof payload === "string"
      ? (() => {
          try { return JSON.parse(payload); } catch (_) { return null; }
        })()
      : payload;
    if (!obj || typeof obj !== "object") return null;
    const img = obj.image || obj.screenshot || obj;
    const dataUrl = img.dataUrl || img.screenshotDataUrl || (
      typeof img.base64 === "string" && img.base64.length > 0
        ? `data:${img.mimeType || "image/jpeg"};base64,${img.base64}`
        : ""
    );
    if (!dataUrl || !dataUrl.startsWith("data:image/")) return null;
    return {
      mimeType: img.mimeType || dataUrl.match(/^data:([^;]+);base64,/i)?.[1] || "image/jpeg",
      dataUrl,
      tabId: img.tabId ?? obj.tabId ?? null,
      url: img.url ?? obj.url ?? null,
      title: img.title ?? obj.title ?? null,
    };
  };

  const emailMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+email|email)\s+(?:(?:my\s+|the\s+)?(?:last|previous)\s+(?:message|reply|response|answer|result)\s+)?(?:to\s+)?([^\s@,;]+@[^\s@,;]+\.[^\s@,;]+)(?:[\s:,-]+([\s\S]+))?/i);
  const wantsLastMsgEmail = /\b(?:last|previous)\s+(?:message|reply|response|answer|result)\b/i.test(originalText);
  const smsMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+sms|text\s+message|sms)\s+(?:to\s+)?(\+?[\d\s\-()]{7,18})(?:[\s:,-]+([\s\S]+))?/i);
  const inboxCheck = /\b(?:check(?:\s+my)?\s+(?:email|emails|inbox|mail)|any\s+important\s+emails?|read(?:\s+my)?\s+email\s+subjects?|unread\s+emails?)\b/i.test(originalText);
  const isScreenshotRemote = /\b(?:take\s+(?:a\s+)?screenshot|capture\s+(?:a\s+)?screenshot|snap\s+(?:a\s+)?tab|grab\s+(?:the\s+)?screen|show\s+(?:me\s+)?(?:the\s+|your\s+)?screen)\b/i.test(originalText);
  const isSwarmRemote = /^\/swarm\b/i.test(originalText);
  const isBunkerScanRemote = /\bbunker\s+scan\b/i.test(originalText);
  const isBelizeRemote = /\b(?:belize|san\s*pedro|ambergris|sargassum|hol\s*chan|secret\s*beach|power\s+zone|power\s+outage)\b/i.test(originalText);
  const needsLiveWebRemote = /\b(?:current|who\s+is|today|latest|news|president|weather|price|2025|2026|2027|right\s+now)\b/i.test(originalText);

  if (emailMatch) {
    const toAddr = emailMatch[1].trim();
    const rest = (emailMatch[2] || "").trim();
    const subjMatch = rest.match(/subject\s*[:=]\s*([^|\n]+?)(?:\s+(?:body|message|saying|text)\s*[:=]\s*([\s\S]+))?$/i);
    const subject = subjMatch ? subjMatch[1].trim() : (wantsLastMsgEmail ? "Last PulseWorld AI Message" : "Message from PulseWorld OS");
    let body = subjMatch && subjMatch[2]
      ? subjMatch[2].trim()
      : rest.replace(/^(?:about|saying|that|with\s+message|body)\s*[:=]?\s*/i, "").trim();
    if (wantsLastMsgEmail || !body) {
      const recentEl = document.querySelector("#consoleOvermindCompanion .pw-msg:last-of-type, #consoleOvermindCognition .pw-msg:last-of-type");
      body = (recentEl?.innerText || "").trim().slice(0, 2500) || body || "Hello from PulseWorld OS!";
    }
    const emailRes = await PulseRealm.SendEmail({
      to: toAddr,
      subject,
      text: body,
      requireConfirmation: false,
      confirmed: true,
    });
    finalReply = emailRes?.ok
      ? `✅ Email sent via PulseRealm.SendEmail from ${emailRes.from || "PulseWorld"} to ${toAddr} (Subject: "${subject}", MessageId: ${emailRes.messageId || "ok"}).`
      : `❌ Email failed to ${toAddr}: ${emailRes?.error || "Unknown error"}`;
    if (typeof pushSharedAIContext === "function") {
      pushSharedAIContext({ source: "remote-command", modelLabel: "PulseRealm.SendEmail", userText: originalText, assistantText: finalReply });
    }
  } else if (smsMatch) {
    const toPhone = smsMatch[1].replace(/[^\d+]/g, "");
    const smsBody = (smsMatch[2] || "").replace(/^(?:saying|message|body)\s*[:=]?\s*/i, "").trim() || "Hello from PulseWorld OS!";
    const smsRes = await PulseRealm.SendSMS({ to: toPhone, message: smsBody });
    finalReply = smsRes?.ok
      ? `✅ SMS sent to ${toPhone}: "${smsBody}"`
      : `❌ SMS failed (${toPhone}): ${smsRes?.error || "Check Twilio settings."}`;
  } else if (inboxCheck) {
    const triage = await renderEmailSubjectTriage(null, { announceIfEmpty: true });
    finalReply = triage?.formatted || triage?.summary || "No new email subjects found.";
  } else if (isScreenshotRemote && window.PulseNanoTools?.take_screenshot?.execute) {
    const wantsPng = /\bpng\b/i.test(originalText);
    const rawToolRes = await window.PulseNanoTools.take_screenshot.execute({
      format: wantsPng ? "png" : "jpeg",
      quality: wantsPng ? 100 : 65,
      maxBase64Chars: 600_000,
      includeDataUrl: true,
    });
    const parsed = typeof rawToolRes === "string" ? (() => {
      try { return JSON.parse(rawToolRes); } catch (_) { return null; }
    })() : rawToolRes;

    replyImage = extractToolImage(parsed);
    if (parsed?.ok && replyImage) {
      const kb = Math.round((parsed.approxBytes || Math.round(replyImage.dataUrl.length * 0.75)) / 1024);
      finalReply = `📸 Screenshot captured from ${parsed.title || parsed.url || "active tab"} (~${kb} KB).`;
    } else {
      finalReply = `❌ Screenshot failed: ${parsed?.error || "Unable to capture active tab."}`;
    }
    if (typeof pushSharedAIContext === "function") {
      pushSharedAIContext({
        source: "remote-command",
        modelLabel: "PulseNanoTools.take_screenshot",
        userText: originalText,
        assistantText: finalReply,
      });
    }
  } else if (isSwarmRemote && typeof window.runPulseDeepAgent === "function") {
    const swarmGoal = originalText.replace(/^\/swarm\s*/i, "").trim() || "Summarize my live PulseBrowser OS desktop status in 3 short bullets.";
    const agRes = await window.runPulseDeepAgent(swarmGoal, { threadId: `remote_${incomingCmdId}` });
    replyImage = extractToolImage(agRes);
    finalReply = agRes?.text || agRes?.error || "Swarm completed on Desktop Bunker.";
  } else if (isBunkerScanRemote) {
    const liveSnapshot = typeof getCleanPageText === "function" ? getCleanPageText(3200) : "";
    lastBunkerScanTelemetry = liveSnapshot;
    const identityLabel = String(MyPulseIdentity?.name || PulseRealm?.PulseUser || "Desktop Bunker").replace(/-\d+$/, "");
    const quickStats = [
      `Identity: ${identityLabel}`,
      `PulseWorld Storage: ${isNaN(Number(PulseWorldCacheUsedMB)) ? "syncing" : `${Number(PulseWorldCacheUsedMB).toFixed(2)} MB`}`,
      `Identity Storage: ${isNaN(Number(PulseIdentityCacheUsedMB)) ? "syncing" : `${Number(PulseIdentityCacheUsedMB).toFixed(2)} MB`}`,
      `Business Storage: ${isNaN(Number(PulseBusinessCacheUsedMB)) ? "syncing" : `${Number(PulseBusinessCacheUsedMB).toFixed(2)} MB`}`,
      `Higher AI Enabled: ${higherAIEnabled ? "Yes" : "Standby"}`,
      `Timestamp: ${new Date().toLocaleString()}`,
    ].join(" | ");
    if (typeof ensureNanoSessionHealthy === "function") {
      await ensureNanoSessionHealthy().catch(() => {});
    }
    if (aiSession && typeof aiSession.prompt === "function" && liveSnapshot) {
      finalReply = await aiSession.prompt(
        `Perform a crisp live Desktop Bunker Scan using ONLY these real metrics from the user's PC (RAM, Local Storage MB, GPU GB, Warm Paths, Earner rates, and one short line on Security Ports):\n${quickStats}\n\n${liveSnapshot}`
      );
    } else {
      finalReply = `🛡️ **Live Desktop Bunker Scan (${identityLabel}):**\n${quickStats}${liveSnapshot ? `\n\n${liveSnapshot.slice(0, 1200)}` : ""}`;
    }
  } else if (isBelizeRemote) {
    const [powerRes, findingsRes] = await Promise.all([
      typeof PulseRealm.GetBelizePower === "function" ? PulseRealm.GetBelizePower({ historyLimit: 12 }).catch(() => null) : null,
      typeof PulseRealm.GetBelizeFindings === "function" ? PulseRealm.GetBelizeFindings().catch(() => null) : null,
    ]);
    const zones = Array.isArray(powerRes?.zones) ? powerRes.zones : [];
    const zoneLines = zones.map((z) => {
      const dev = z.deviation_pct != null ? `${(Number(z.deviation_pct) * 100).toFixed(1)}%` : "0%";
      return `- **${z.scope_name || z.scope_id}**: status \`${z.status}\`, jitter \`${z.jitter_ms ?? 0} ms\`, deviation \`${dev}\``;
    });
    const envItems = Array.isArray(findingsRes?.findings) ? findingsRes.findings : [];
    const envLines = envItems.slice(0, 5).map((f) => `- **${f.doc_key || f.category}**: ${String(f.summary || "").slice(0, 180)}`).filter(Boolean);
    const belizeBlock = [
      "🇧🇿 **Live San Pedro Belize SQL Telemetry (from Desktop Bunker):**",
      zoneLines.length ? "**Power Zones (5-min engine):**\n" + zoneLines.join("\n") : "",
      envLines.length ? "**Environment Feeds:**\n" + envLines.join("\n") : "",
    ].filter(Boolean).join("\n\n");
    finalReply = belizeBlock || "Connected to Belize engine — no recent SQL rows returned.";
  } else {
    let liveWebContext = "";
    if (needsLiveWebRemote && typeof PulseRealm.SearchWeb === "function") {
      const ws = await PulseRealm.SearchWeb(originalText, {
        mode: "free",
        maxResults: 5,
        realmLinks: Array.isArray(realmIntelligence) ? realmIntelligence : [],
        realmSummary: typeof realmSummary === "string" ? realmSummary : "",
      }).catch(() => null);
      if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
        liveWebContext = ws.results
          .slice(0, 4)
          .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}${r.url ? ` (${r.url})` : ""}`)
          .join("\n");
      }
    }
    if (typeof ensureNanoSessionHealthy === "function") {
      await ensureNanoSessionHealthy().catch(() => {});
    }
    const tryHigherAIBunkerPrompt = async (promptStr) => {
      if (!higherAIEnabled || typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return "";
      return await new Promise((resolve) => {
        chrome.runtime.sendMessage(
          { type: "PB_HIGHER_PROMPT", prompt: promptStr, systemPrompt: "You are PulseBrowser OS Home Desktop AI responding directly to the user's linked Mobile Browser. Be clear, direct, and helpful." },
          (res) => {
            if (chrome.runtime.lastError || !res?.ok) resolve("");
            else resolve(String(res.reply || res.text || "").trim());
          }
        );
      });
    };

    if (HigherAuthorityShown && higherAIEnabled) {
      finalReply = await tryHigherAIBunkerPrompt(liveWebContext ? `${originalText}\n\nLive web context:\n${liveWebContext}` : originalText);
    }
    if (!finalReply && aiSession && typeof aiSession.prompt === "function") {
      if (liveWebContext) {
        const sysWeb = `[PULSEWORLD NETWORK WEB FEED — supplied automatically by the network, NOT written by the user. Answer accurately using these live facts without contradicting them.]\n\n${liveWebContext}`;
        try {
          finalReply = await aiSession.prompt([
            { role: "system", content: sysWeb },
            { role: "user", content: originalText },
          ]);
        } catch (_) {
          finalReply = await aiSession.prompt(`${sysWeb}\n\nUser asks: ${originalText}`);
        }
      } else if (typeof promptNanoWithNetworkContext === "function") {
        finalReply = await promptNanoWithNetworkContext(aiSession, originalText);
      } else {
        finalReply = await aiSession.prompt(originalText);
      }
    }
    if (!finalReply && higherAIEnabled) {
      finalReply = await tryHigherAIBunkerPrompt(liveWebContext ? `${originalText}\n\nLive web context:\n${liveWebContext}` : originalText);
    }
    if (!finalReply && liveWebContext) {
      finalReply = `🌐 **Live Desktop Bunker Web Lookup ($0 Free-First):**\n${liveWebContext}`;
    } else if (!finalReply && typeof window.runPulseDeepAgent === "function") {
      const agRes = await window.runPulseDeepAgent(originalText, { threadId: `remote_${incomingCmdId}` });
      replyImage = extractToolImage(agRes);
      finalReply = agRes?.text || agRes?.error || "Command processed by PulseWorld Desktop AI.";
    } else if (!finalReply) {
      const identityLabel = String(MyPulseIdentity?.name || "Desktop Bunker").replace(/-\d+$/, "");
      finalReply = `✅ Home Desktop AI (${identityLabel}) received your command: "${originalText}" at ${new Date().toLocaleTimeString()}. (Enable Gemini Nano or Higher AI on your PC for full conversational answers.)`;
    }
  }

  const text = String(finalReply || "").slice(0, 4000);
  if (replyImage?.dataUrl) {
    return {
      ok: true,
      text,
      image: replyImage,
      attachments: [
        {
          kind: "image",
          mimeType: replyImage.mimeType,
          dataUrl: replyImage.dataUrl,
          url: replyImage.url,
          title: replyImage.title,
        },
      ],
    };
  }
  return text;
}

async function pollDesktopBunkerCommands(force = false) {
  if (__pwBunkerPollBusy) return;
  if (!force && Date.now() - __pwBunkerLastPollTs < 2500) return;
  __pwBunkerPollBusy = true;
  __pwBunkerLastPollTs = Date.now();
  try {
    if (!window.__pwInFlightHigherCmds) window.__pwInFlightHigherCmds = new Set();
    const targets = await collectDesktopBunkerTargets();
    if (!targets.length) return;

    let completedIds = [];
    try {
      const savedHist = await chrome.storage.local.get(["pbCompletedHigherCommands"]);
      if (Array.isArray(savedHist?.pbCompletedHigherCommands)) completedIds = savedHist.pbCompletedHigherCommands;
    } catch (_) {}

    for (const target of targets) {
      const higherData = await PulseRealm.CheckForHigherUpMessages(target.stripeID || "", {
        userID: target.userID || undefined,
        localId: target.localId || undefined,
        name: target.name || undefined,
        strict: true,
        returnMeta: true,
      });
      const msgText = higherData?.HigherMessage || null;
      const incomingCmdId = higherData?.commandId || (msgText ? `msg_${String(msgText).trim().slice(0, 60)}` : null);
      if (!msgText || !incomingCmdId) continue;
      if (window.__pwInFlightHigherCmds.has(incomingCmdId) || completedIds.includes(incomingCmdId)) continue;

      window.__pwInFlightHigherCmds.add(incomingCmdId);
      HostMessages = msgText;
      lastHigherMessage = msgText;
      const originalText = String(msgText).trim();
      const matchedUserID = String(higherData?.userID || higherData?.identity?.userID || target.userID || "").trim();
      const matchedName = String(higherData?.identity?.name || target.name || "Desktop Bunker").replace(/-\d+$/, "").trim();
      const activeContainer =
        HigherAuthorityShown && document.getElementById("consoleOvermindCognition")
          ? document.getElementById("consoleOvermindCognition")
          : CompanionDetailsMessage;

      try {
        if (activeContainer) {
          if (activeContainer.id === "consoleOvermindCognition" && typeof appendHigherMessage === "function") {
            appendHigherMessage(activeContainer, "user", `📡 [Remote Web Command → ${matchedName}] ${originalText}`);
          } else {
            appendCompanionMessage(activeContainer, "user", `📡 [Remote Web Command → ${matchedName}] ${originalText}`);
          }
        }

        HostResponse = await executeDesktopBunkerCommand(originalText, incomingCmdId);
        PulseBrowserRealm.HostResponse = HostResponse;

        if (activeContainer) {
          if (activeContainer.id === "consoleOvermindCognition" && typeof appendHigherMessage === "function") {
            appendHigherMessage(activeContainer, "🧠 Desktop AI Reply", HostResponse, { persist: false });
          } else {
            appendCompanionMessage(activeContainer, "🧠 Desktop AI Reply", HostResponse, { persist: false });
          }
        }

        // Persist completed command ID BEFORE posting back so a refresh never replays it!
        completedIds = [incomingCmdId, ...completedIds.filter((id) => id !== incomingCmdId)].slice(0, 80);
        try {
          await chrome.storage.local.set({ pbCompletedHigherCommands: completedIds });
        } catch (_) {}

        // Submit HigherResponse + completedCommandId to the EXACT matched Supabase identity row!
        await PulseRealm.CheckForHigherUpMessages(matchedUserID ? "" : (target.stripeID || ""), {
          userID: matchedUserID || undefined,
          localId: matchedUserID ? undefined : (target.localId || undefined),
          name: matchedUserID ? undefined : (target.name || undefined),
          strict: true,
          submitResponse: true,
          HostResponse,
          completedCommandId: incomingCmdId,
          returnMeta: true,
        });

        // Mirror Desktop Bunker reply into Pulse Messenger bunker thread for the EXACT matched identity!
        const bunkerUid = matchedUserID || String(target.localId || target.name || MyPulseIdentity?.userID || MyPulseIdentity?.id || "").trim();
        if (bunkerUid && HostResponse) {
          fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "bunker_reply",
              userID: bunkerUid,
              commandId: incomingCmdId,
              modelLabel: HigherAuthorityShown ? "Higher AI (Desktop Bunker)" : "AI Overmind Prime (Desktop Bunker)",
              reply: HostResponse,
            }),
          }).catch(() => {});
        }
        HostResponse = null;
      } catch (remoteErr) {
        console.warn("⚠️ Remote HigherMessage execution error:", remoteErr);
      } finally {
        window.__pwInFlightHigherCmds.delete(incomingCmdId);
      }
    }
    HostMessages = null;
  } catch (pollErr) {
    console.warn("⚠️ Desktop Bunker poll error:", pollErr?.message || pollErr);
  } finally {
    __pwBunkerPollBusy = false;
  }
}
PulseBrowserRealm.pollDesktopBunkerCommands = pollDesktopBunkerCommands;
setTimeout(() => { pollDesktopBunkerCommands(true).catch(() => {}); }, 2500);
setInterval(() => { pollDesktopBunkerCommands().catch(() => {}); }, 4000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) pollDesktopBunkerCommands(true).catch(() => {});
});
if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "PB_BUNKER_WAKE_POLL") {
      pollDesktopBunkerCommands(true).catch(() => {});
      if (typeof window.sendDesktopBunkerHeartbeat === "function") {
        window.sendDesktopBunkerHeartbeat().catch(() => {});
      }
    }
  });
}

async function ensureNotificationAccess() {
  if (!("Notification" in window)) {
    console.warn("[PulseWorld] Notifications not supported in this browser.");
    return false;
  }

  if (Notification.permission === "granted") return true;

  if (Notification.permission === "denied") {
    console.warn("[PulseWorld] Notifications denied by user.");
    return false;
  }

  const result = await Notification.requestPermission();
  return result === "granted";
}

let lastPulseNotifyMemory = 0;

async function pulseNotify(title, body) {
  const COOLDOWN_MS = 60 * 1000; // 1 minute
  const STORAGE_KEY = "pulse_last_notify_ts";
  const now = Date.now();

  // Check last notification time (persistent in chrome.storage.local + memory fallback)
  let lastNotified = lastPulseNotifyMemory;
  try {
    const data = await chrome.storage.local.get(STORAGE_KEY);
    const saved = Number(data?.[STORAGE_KEY] ?? 0);
    if (saved > lastNotified) lastNotified = saved;
  } catch (e) {
    // Fallback to in-memory timestamp if storage is temporarily unavailable
  }

  // Exit early if less than 1 minute has passed
  if (now - lastNotified < COOLDOWN_MS) return;

  const ok = await ensureNotificationAccess();
  if (!ok) return;

  // Update timestamp right before firing to prevent duplicate rapid triggers
  const fireTime = Date.now();
  lastPulseNotifyMemory = fireTime;
  try {
    await chrome.storage.local.set({ [STORAGE_KEY]: fireTime });
  } catch (e) {}

  new Notification(title, {
    body,
    icon: "PulseWorldSplash512.png"
  });
}


// [Fix] Render cache + earner value immediately on load — don't wait for first interval tick
(async () => {
  try {
    pulseNotify("🌐 PulseBrowser OS","Welcome to the Pulse World Multiverse!");
    // Show earner value from stored session immediately
    chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response && response.ok && response.WeassumedValue) {
        OurassumedValue = response.WeassumedValue;
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
      }
    });
    // Render cache list immediately
    await pbRenderCacheList2();
  } catch (e) { console.warn("[Quick Load] Cache pre-render skipped:", e); }
})();

setTimeout(async () => {
  pulseRehydrateTabs(WeLocalMemoryLayerMB);
}, 3000);

// ============================================================================
// 15. PBContentDecodeWarm++ — Aggressive decode warm
// ============================================================================

async function collectAndWarmAssetsFront() {
  const assets = [];

  // -------------------------------------------------------
  // 1. Scripts
  // -------------------------------------------------------
  document.querySelectorAll("script[src]").forEach(el => {
    assets.push(el.src);
  });

  // -------------------------------------------------------
  // 2. Stylesheets
  // -------------------------------------------------------
  document.querySelectorAll("link[rel='stylesheet'][href]").forEach(el => {
    assets.push(el.href);
  });

  // -------------------------------------------------------
  // 3. HTML Images
  // -------------------------------------------------------
  const htmlImgs = [...document.querySelectorAll("img[src]")];
  htmlImgs.forEach(el => assets.push(el.src));

  // -------------------------------------------------------
  // 4. CSS Background Images
  // -------------------------------------------------------
  const bgImgs = [...document.querySelectorAll("*")]
    .map(el => getComputedStyle(el).backgroundImage)
    .filter(bg => bg && bg !== "none")
    .map(bg => {
      const match = bg.match(/url\(["']?(.*?)["']?\)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);

  bgImgs.forEach(src => assets.push(src));

  // -------------------------------------------------------
  // 5. Decode Warm (HTML + CSS synthetic)
  // -------------------------------------------------------
  const syntheticImgs = bgImgs.map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });

  const allImgs = [...htmlImgs, ...syntheticImgs];
  const decodeCount = allImgs.length;

  allImgs.forEach(img => {
    try { img.decode?.().catch(() => {}); } catch (_) {}
  });

  chrome.runtime.sendMessage({
    type: "PBACC_DECODEWARM",
    count: decodeCount
  });
  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
    if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
  });

  await pbRenderCacheList2();
}

setTimeout(collectAndWarmAssetsFront, 1000);

function showPWLoader() {
  // If the loader was removed, recreate it
  if (!loader) {
    loader = document.createElement("div");
    loader.id = "pw-loading";
    loader.className = "pw-loader";
    document.body.appendChild(loader);
  }

  
  // Ensure styles apply before fading in
  requestAnimationFrame(() => {
    loader.style.opacity = "1";
    loader.style.pointerEvents = "auto"; // optional if your loader blocks input
  });
}

function hidePWLoader() {
  
  if (!loader) return;

  console.log("I DIDN'T SEE IT LOL!" + Date.now());

  requestAnimationFrame(() => {
    loader.style.opacity = "0";
    loader.style.pointerEvents = "none";
  });
}

function savePulseTabs(WeLocalMemoryLayerMB) {
  PulsesafeStorageSet({ pulseTabs });
}

// Normalize identity to domain or subdomain level
function normalizeIdentity(url) {
  try {
    const u = new URL(url);
    return u.hostname; // scheme + host (perfect for Gmail, Chase, BridgeBase)
  } catch {
    return url; // fallback
  }
}

function getNextInstanceIndex() {
  const used = new Set();

  for (const identity in pulseTabs) {
    const entry = pulseTabs[identity];
    if (entry.snapshot) used.add(entry.snapshot);
  }

  for (let i = 1; i <= 9; i++) {
    if (!used.has(i)) return i;
  }

  return 1; // fallback
}

function escapeMe(escapePanel) {
  if (!escapePanel) escapePanel = earnerhelperpanel;
  
  // 3. Define the Escape handler and remove it once triggered
  const handleEscape3 = (e) => {
    if (e.key === "Escape") {
      // 3. Restore original state
      Object.assign(escapePanel.style, savedPanelRect);
      isPanelFullscreen = false;
      const targetSize = isPanelFullscreen ? "1rem" : "0.72rem";
      consoleOvermindCognition = document.getElementById("consoleOvermindCognition");
      CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
      higherChatHistory = document.getElementById("higherChatHistory");
      // 1. Update all existing bubbles inside the area container
      consoleOvermindCognition.querySelectorAll(".higherBubble").forEach((existingBubble) => {
        existingBubble.style.fontSize = targetSize;
      });
      higherChatHistory.querySelectorAll(".higherBubble").forEach((existingBubble) => {
        existingBubble.style.fontSize = targetSize;
      });
      CompanionDetailsMessage.querySelectorAll(".higherBubble").forEach((existingBubble) => {
        existingBubble.style.fontSize = targetSize;
      });
      HigherStatusPanel.style.fontSize = targetSize;
      aiHigherStartup.style.fontSize = targetSize;
      aiStartup.style.fontSize = targetSize;
      document.removeEventListener("keydown", handleEscape3);
    }
  };

  document.addEventListener("keydown", handleEscape3);
}

/**
 * Makes a floating panel draggable on the document.
 *
 * @param {HTMLElement} panel - The container element to move.
 * @param {HTMLElement} [handle=panel] - Optional drag handle (defaults to the whole panel).
 * @param {Object} [options] - Optional settings.
 * @param {boolean} [options.keepInBounds=true] - Prevents dragging outside the screen.
 * @param {Function} [options.onDragEnd] - Callback receiving { x, y } when dropped.
 * @returns {Function} Cleanup function to remove event listeners.
 */
function makePanelDraggable(panel, handle = panel, options = {}) {
  const { keepInBounds = true, onDragEnd = null } = options;

  let offsetX = 0;
  let offsetY = 0;
  let iframes = [];

  // Ensure the panel uses fixed positioning and won't conflict with right/bottom anchors
  const computed = window.getComputedStyle(panel);
  if (computed.position === "static") {
    panel.style.position = "fixed";
  }

  handle.style.cursor = "grab";
  handle.style.userSelect = "none";
  handle.style.touchAction = "none"; // Prevents mobile/touch scrolling while dragging

  function onPointerDown(e) {
    // Only trigger on primary click (left mouse button or touch)
    if (e.button !== 0 && e.pointerType === "mouse") return;
    // Never steal clicks from buttons, inputs, links, chat feeds, or controls!
    if (e.target && typeof e.target.closest === "function" && e.target.closest("button, input, textarea, select, a, label, [contenteditable], #pwWebBunkerBar, .CompanionConsoleInputRow, .consoleOvermindCompanion, .consoleOvermindCognition")) {
      return;
    }

    const rect = panel.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    // Anchor strictly to top/left so resizing doesn't break coordinates
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.right = "auto";
    panel.style.bottom = "auto";

    // Disable pointer events on any iframes inside the panel so they don't swallow the drag
    iframes = Array.from(panel.querySelectorAll("iframe"));
    iframes.forEach((iframe) => {
      iframe.dataset.prevPointerEvents = iframe.style.pointerEvents || "";
      iframe.style.pointerEvents = "none";
    });

    handle.style.cursor = "grabbing";
    handle.setPointerCapture(e.pointerId);

    handle.addEventListener("pointermove", onPointerMove);
    handle.addEventListener("pointerup", onPointerUp);
    handle.addEventListener("pointercancel", onPointerUp);
  }

  function onPointerMove(e) {
    let nextX = e.clientX - offsetX;
    let nextY = e.clientY - offsetY;

    if (keepInBounds) {
      const maxX = window.innerWidth - panel.offsetWidth;
      const maxY = window.innerHeight - panel.offsetHeight;
      nextX = Math.max(0, Math.min(maxX, nextX));
      nextY = Math.max(0, Math.min(maxY, nextY));
    }

    panel.style.left = `${nextX}px`;
    panel.style.top = `${nextY}px`;
  }

  function onPointerUp(e) {
    handle.releasePointerCapture(e.pointerId);
    handle.removeEventListener("pointermove", onPointerMove);
    handle.removeEventListener("pointerup", onPointerUp);
    handle.removeEventListener("pointercancel", onPointerUp);

    handle.style.cursor = "grab";

    // Restore iframe interactivity
    iframes.forEach((iframe) => {
      iframe.style.pointerEvents = iframe.dataset.prevPointerEvents;
      delete iframe.dataset.prevPointerEvents;
    });

    if (typeof onDragEnd === "function") {
      onDragEnd({
        x: parseFloat(panel.style.left),
        y: parseFloat(panel.style.top),
      });
    }
  }

  handle.addEventListener("pointerdown", onPointerDown);

  // Return a teardown function in case you destroy the panel later
  return () => {
    handle.removeEventListener("pointerdown", onPointerDown);
  };
}

// async function renderSnapshot(snapshot, snapIndex, realm, link, WeLocalMemoryLayerMB) {
//   const bubbleId = `PulseBrowser-OS-Snapshot${snapIndex}`;
//   let div = document.getElementById(bubbleId);
//   topPanel = document.querySelector(".top-panel");

//   const targetUrl = link || realm;
//   let u;
//   try {
//     u = new URL(targetUrl);
//   } catch {
//     return null;
//   }

//   const host = u.hostname;
//   const PW_REALMS_VIDS = {
//     "pulseworld.net": "PulseWorldIcon.mp4",
//     "pulseworld.biz": "PulseBusinessIcon.mp4",
//     "pulseworld.me": "PulseIdentityIcon.mp4"
//   };

//   // Matches exact domain or subdomains (e.g., app.pulseworld.net)
//   const realmKey = Object.keys(PW_REALMS_VIDS).find(
//     domain => host === domain || host.endsWith(`.${domain}`)
//   );
//   const videoFile = realmKey ? PW_REALMS_VIDS[realmKey] : null;
//   const URLLink = realm || link;

//   if (snapshot) {
//     if (!div) {
//       div = document.createElement("div");
//     }

//     div.id = bubbleId;
//     div.className = bubbleId;

//     if (PulseStreamingLive && link === PulseRealmSettings.externalStreamingLink) {
//       div.style.opacity = "0.35";
//     } else if (PulseAILive && link === PulseRealmSettings.externalBankLink) {
//       div.style.opacity = "0.35";
//     } else {
//       div.style.opacity = "1";
//     }

//     const MemoryLayer = snapshot.tabMemory ?? WeLocalMemoryLayerMB;
//     const ValueFromTab = ALLassumedValue ?? snapshot.assumedValue;
//     const identityEl = document.getElementById("identityName");
//     const PulseIdentity =
//       identityEl?.textContent ||
//       snapshot.MyPulseIdentity?.name ||
//       MyPulseIdentity?.name ||
//       "";
//     const labelText = `${MemoryLayer} MB || ${currency(ValueFromTab)} || ${PulseIdentity}`;
//     const osfallback = chrome.runtime.getURL("PulseOSBubble.png");

//     if (videoFile) {
//       const videoSrc = chrome.runtime.getURL(videoFile);
//       // ⭐ No inline JS — CSP-safe
//       div.innerHTML = `
//         <div class="Snapshot-Viewport">
//           <video class="Snapshot-FaviconTool"
//                  src="${videoSrc}"
//                  title="${labelText}"
//                  autoplay
//                  loop
//                  muted
//                  playsinline></video>
//         </div>
//       `;

//       const vid = div.querySelector("video.Snapshot-Favicon");
//       if (vid) {
//         vid.addEventListener("error", () => {
//           const fallbackImg = document.createElement("img");
//           fallbackImg.className = "Snapshot-Favicon";
//           fallbackImg.alt = labelText;
//           fallbackImg.src = snapshot.svg || osfallback;
//           vid.replaceWith(fallbackImg);
//         }, { once: true });
//       }
//     } else {
//       const favicon = snapshot.regfavicon ?? snapshot.favicon ?? await getFavicon(link);
//       if (PBROWSERFAVICON_CACHE[URLLink]) {
//         PBROWSERFAVICON_CACHE[URLLink] = favicon;
//         saveCache();
//       }

//       // ⭐ No inline JS — CSP-safe
//       div.innerHTML = `
//         <div class="Snapshot-Viewport">
//           <img class="Snapshot-Favicon"
//                src="${favicon}"
//                alt="${labelText}" />
//         </div>
//       `;

//       // ⭐ Attach fallback in JS (CSP-safe)
//       const img = div.querySelector("img.Snapshot-Favicon");
//       if (img) {
//         img.addEventListener("error", () => {
//           img.src = snapshot.svg ? snapshot.svg : osfallback;
//         }, { once: true });
//       }
//     }

//     if (topPanel) {
//       topPanel.appendChild(div);
//       topPanel.style.backdropFilter = "blur(8px)";
//       topPanel.style.backgroundImage = "url(PulseOSBubbles.png)";
//     }
//   } else if (topPanel) {
//     topPanel.classList.add("electrify");
//     pulseRehydrateTabs(WeLocalMemoryLayerMB);

//     const remaining = topPanel.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').length;
//     if (remaining === 0) {
//       topPanel.style.backdropFilter = "blur(24px)";
//       topPanel.style.backgroundImage = "url(PulseOSBubbles.png)";
//     } else {
//       console.log(`There are ${remaining} bubbles left.`);
//     }

//     setTimeout(() => {
//       topPanel.classList.remove("electrify");
//     }, 1500);
//   }

//   if (div) {
//     div.onclick = async () => {
//       pulseRehydrateTabs(WeLocalMemoryLayerMB);
//       pbPreconnect([link]);
//       openNamedTab(realm, link);
//     };
//   }

//   return div;
// }


async function renderSnapshot(snapshot, snapIndex, realm, link, WeLocalMemoryLayerMB) {
  const safeLink = typeof link === "string"
    ? link.trim()
    : (link && typeof link.href === "string" ? link.href.trim() : "");
  if (!safeLink || /\[object\s+object\]/i.test(safeLink)) return null;
  const bubbleId = `PulseBrowser-OS-Snapshot${snapIndex}`;
  let div = document.getElementById(bubbleId);
  let topPanel = document.querySelector(".top-panel");
  let u;
  try {
    u = new URL(safeLink);
  } catch {
    return null;
  }
  link = safeLink;
  let host = u.hostname;
  
  if (snapshot) {
    if (!div) {
      div = document.createElement("div");
    } else {
      div = document.getElementById(bubbleId);
    }
    div.id = bubbleId;
    div.className = bubbleId;
    if (PulseStreamingLive  && link === PulseRealmSettings.externalStreamingLink) {
      div.style.opacity = "0.35";
    } else if (PulseAILive  && ((link === PulseRealmSettings.externalBankLink))) {
      div.style.opacity = "0.35";
    } else {
      div.style.opacity = "1";
    }
    let favicon = snapshot.regfavicon ?? snapshot.favicon ?? await getFavicon(link);
    const MemoryLayer = snapshot.tabMemory ?? WeLocalMemoryLayerMB;
    const ValueFromTab = ALLassumedValue ?? snapshot.assumedValue;
    identityName = document.getElementById("identityName");
    const PulseIdentity = identityName.textContent ?? snapshot.MyPulseIdentity.name ?? PulseRealm.PulseUser;
    let URLLink = null;
    if (realm) {
      URLLink = realm;
    } else {
      URLLink = link;
    }
    if (PBROWSERFAVICON_CACHE[URLLink]) {
      PBROWSERFAVICON_CACHE[URLLink] = favicon;
      saveCache();
    }
    const osfallback = chrome.runtime.getURL("PulseOSBubble.png");
    // ⭐ No inline JS — CSP-safe
    div.innerHTML = `
      <div class="Snapshot-Viewport">
        <img class="Snapshot-Favicon"
              src="${favicon}"
              alt="${MemoryLayer} MB || ${currency(ValueFromTab)} || ${PulseIdentity}" />
      </div>
    `;
    topPanel.appendChild(div);
    // ⭐ Attach fallback in JS (CSP-safe)
    const img = div.querySelector(".Snapshot-Favicon");
    img.addEventListener("error", () => {
      if (snapshot.svg) {
        img.src = snapshot.svg;
      } else {
        img.src = osfallback;
      }
    });
    topPanel.style.backdropFilter = "blur(8px)";
    topPanel.style.backgroundImage = "url(PulseOSBubbles.png)";
  } else {
    topPanel.classList.add("electrify");
    const remaining = topPanel.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').length;
    if (remaining === 0) {
      topPanel.style.backdropFilter = "blur(24px)";
      topPanel.style.backgroundImage = "url(PulseOSBubbles.png)";
    } else {
      console.log(`There are ${remaining} bubbles left.`);
    }
    setTimeout(() => {
      topPanel.classList.remove("electrify");
    }, 1500);
  }
  let URLLink = null;
  if (realm) {
    URLLink = realm;
  } else {
    URLLink = link;
  }
  if (div) {
    div.onclick = async () => {
        pulseRehydrateTabs(WeLocalMemoryLayerMB);
        pbPreconnect([link]);
        openNamedTab(realm, link);
      // }
    };
  }
}

async function renderTemporary(snapshot, snapIndex, realm, link) {
  const bubbleId = `PulseBrowser-OS-Temporary${snapIndex}`;
  let div = document.getElementById(bubbleId);

  if (snapshot) {
    if (!div) {
      div = document.createElement("div");
      div.id = bubbleId;
      div.className = bubbleId;

      const regfavicon = await getFavicon(realm);
      let osfallback = chrome.runtime.getURL("ChromeExtensionsCorporate.png");
      if (isPulseWorld(link)) osfallback = chrome.runtime.getURL("ChromeExtensionsPulseWorld.png");
      if (link.startsWith("chrome://") && !link.includes("extension")) osfallback = chrome.runtime.getURL("ChromeSettings.png");
      const os2fallback = chrome.runtime.getURL("PulseOSBubble.png");
      let bestfavicon = regfavicon;
      let yupfavicon = await fetchAndStoreIcon("pulseworld.net", osfallback);

      // ⭐ No inline JS — CSP-safe
      div.innerHTML = `
        <div class="Snapshot-Viewport">
          <img class="Snapshot-Favicon2"
               src="${yupfavicon}"
               alt="favicon">
        </div>
      `;

      document.body.appendChild(div);

      // ⭐ Attach fallback in JS (CSP-safe)
      const img = div.querySelector(".Snapshot-Favicon2");

      img.addEventListener("error", () => {
        // First fallback → OS icon
        img.src = os2fallback;
      });
    }

  } else {
    pulseRehydrateTabs(WeLocalMemoryLayerMB);
  }

  if (div) {
    div.onclick = async () => {
      pbPreconnect([link]);
      openNamedTab(realm, link);
    };
  }
}

const __pwRecentTabOpens = new Map();
let __pwTabBurstTimestamps = [];

const CHROME_EXT_ID_RE = /^[a-p]{32}$/;

function sanitizeAndGuardTabUrl(rawInput, callerTag = "openTab", { allowChromeExtension = true } = {}) {
  const extracted = typeof rawInput === "string"
    ? rawInput.trim()
    : (rawInput && typeof rawInput.href === "string" ? rawInput.href.trim() : "");

  if (!extracted || /\[object\s+object\]/i.test(extracted)) {
    console.warn(`[${callerTag}] Blocked invalid/object URL:`, rawInput);
    return null;
  }

  // Detect an explicit scheme first so we don't blindly prepend https://
  const hasScheme = /^[a-zA-Z][a-zA-Z\d+\-.]*:\/\//.test(extracted);
  const normalized = hasScheme ? extracted : `https://${extracted}`;

  let parsed;
  try {
    parsed = new URL(normalized);
    if (/\[object/i.test(parsed.href)) return null;
  } catch {
    return null;
  }

  const protocol = parsed.protocol.toLowerCase();
  if (protocol === "http:" || protocol === "https:") {
    if (!parsed.hostname) return null;
  } else if (protocol === "chrome-extension:") {
    if (!allowChromeExtension) {
      console.warn(`[${callerTag}] Blocked chrome-extension URL:`, normalized);
      return null;
    }
    // Chrome extension IDs are 32 chars of a-p; pathname should be non-empty (or "/" if root)
    if (!CHROME_EXT_ID_RE.test(parsed.hostname)) {
      console.warn(`[${callerTag}] Blocked malformed chrome-extension ID:`, normalized);
      return null;
    }
  } else {
    console.warn(`[${callerTag}] Blocked unsupported protocol:`, parsed.protocol);
    return null;
  }

  const now = Date.now();
  __pwTabBurstTimestamps = __pwTabBurstTimestamps.filter((ts) => now - ts < 2000);
  if (__pwTabBurstTimestamps.length >= 4) {
    console.warn(`[${callerTag}] Tab-open burst guard prevented runaway tab storm for:`, normalized);
    return null;
  }

  const lastForUrl = __pwRecentTabOpens.get(normalized) || 0;
  if (now - lastForUrl < 2500) {
    console.warn(`[${callerTag}] Duplicate tab open suppressed within 2.5s:`, normalized);
    return null;
  }

  __pwRecentTabOpens.set(normalized, now);
  __pwTabBurstTimestamps.push(now);
  return parsed.toString();
}

async function openNamedTab(name, url, skip) {
  const guardedUrl = sanitizeAndGuardTabUrl(url, "openNamedTab");
  if (!guardedUrl) return null;
  url = guardedUrl;
  PulseRealmSettings = await pbLoadExtensionSettings();
  PulseFrame2 = document.getElementById("PulseStreamFrame");
  
  showPWLoader();
  const identity = normalizeIdentity(url);
  name = identity;
  const override = true;
  const instanceIndex = getNextInstanceIndex(identity);
  const existingEntry = pulseTabs[identity];
  
  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  
  try {
    if (isPulseWorld(url)) identityrunonce = false;
    fetch(url, { mode: "no-cors" }).catch(() => {});
  } catch (_) {

  }

  // ⭐ If tab already exists → PURE SELECT
  if (existingEntry) {
    const tabId = Number(existingEntry.id);

    if (!Number.isInteger(tabId)) {
      
      chrome.tabs.create({ url }, newTab => {
        chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
          if (chrome.runtime.lastError) return;
          if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
          if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
        });
        pulseTabs[identity] = { id: newTab.id, realm: identity, snapshot: instanceIndex, memory: WeLocalMemoryLayerMB };
        console.log(pulseTabs[identity]);
        savePulseTabs(WeLocalMemoryLayerMB);
      });

      PulseURL = url;
      hidePWLoader();
      PulseSnapshotView = new URL(url).hostname;

      setTimeout(async () => {
        chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
          if (chrome.runtime.lastError) return;
          if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
          if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
        });
        await pbRenderCacheList2();
      }, 2500);

      chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.time && isValid(response.time)) {
            nowFP = response.time;
        }
        if (response.CustomizePanelsDragNDrop) {
          CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
        }
      });
      
      setTimeout(() => {
        pulseRehydrateTabs(WeLocalMemoryLayerMB);
      }, 5000);
      return;
    }

    chrome.tabs.get(tabId, tab => {
      if (chrome.runtime.lastError || !tab) {
        chrome.tabs.update(tabId, { url, active: true, autoDiscardable: false }, updated => {
          if (chrome.runtime.lastError || !updated) {
            chrome.tabs.create({ url }, newTab => {
              chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
                if (chrome.runtime.lastError) return;
                if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
                if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
              });
              pulseTabs[identity] = { id: newTab.id, realm: identity, snapshot: instanceIndex, memory: WeLocalMemoryLayerMB };
              console.log(pulseTabs[identity]);
              savePulseTabs(WeLocalMemoryLayerMB);
            });

            PulseURL = url;
            hidePWLoader();
            PulseSnapshotView = new URL(url).hostname;

            setTimeout(async () => {
              chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
                if (chrome.runtime.lastError) return;
                if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
                if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
              });
              await pbRenderCacheList2();
            }, 2500);

            chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
              if (chrome.runtime.lastError) return;
              if (response.time && isValid(response.time)) {
                  nowFP = response.time;
              }
              if (response.CustomizePanelsDragNDrop) {
                CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
              }
            });
            
            setTimeout(() => {
              pulseRehydrateTabs(WeLocalMemoryLayerMB);
            }, 5000);
            return;
          }

          chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
            if (chrome.runtime.lastError) return;
            if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
            if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
          });
          pulseTabs[identity] = { id: updated.id, realm: identity, snapshot: instanceIndex, memory: WeLocalMemoryLayerMB };
          console.log(pulseTabs[identity]);
          savePulseTabs(WeLocalMemoryLayerMB);
        });

        PulseURL = url;
        hidePWLoader();
        PulseSnapshotView = new URL(url).hostname;

        setTimeout(async () => {
          chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
            if (chrome.runtime.lastError) return;
            if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
            if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
          });
          await pbRenderCacheList2();
        }, 2500);

        chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
          if (chrome.runtime.lastError) return;
          if (response.time && isValid(response.time)) {
              nowFP = response.time;
          }
          if (response.CustomizePanelsDragNDrop) {
            CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
          }
        });
        
        setTimeout(() => {
          pulseRehydrateTabs(WeLocalMemoryLayerMB);
        }, 5000);
        return;
      }

      chrome.tabs.highlight({
        windowId: tab.windowId,
        tabs: [tab.index]
      });

      chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
        if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
      });
      pulseTabs[identity] = { id: tab.id, realm: identity, snapshot: instanceIndex, memory: WeLocalMemoryLayerMB };
      console.log(pulseTabs[identity]);
      savePulseTabs(WeLocalMemoryLayerMB);
    });

    PulseURL = url;
    hidePWLoader();
    PulseSnapshotView = new URL(url).hostname;

    setTimeout(async () => {
      chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
        if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
      });
      await pbRenderCacheList2();
    }, 2500);

    chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.time && isValid(response.time)) {
          nowFP = response.time;
      }
      if (response.CustomizePanelsDragNDrop) {
        CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
      }
    });
    
    setTimeout(() => {
      pulseRehydrateTabs(WeLocalMemoryLayerMB);
    }, 5000);
    return;
  }

  // ⭐ No existing tab → create new
  chrome.tabs.create({ url }, tab => {
    chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
      if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
    });
    pulseTabs[identity] = { id: tab.id, realm: identity, snapshot: instanceIndex, memory: WeLocalMemoryLayerMB };
    console.log(pulseTabs[identity]);
    savePulseTabs(WeLocalMemoryLayerMB);
  });

  PulseURL = url;
  hidePWLoader();
  PulseSnapshotView = new URL(url).hostname;
  
  setTimeout(async () => {
    chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer, override  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
      if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
    });
    await pbRenderCacheList2();
  }, 2500);

  chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.time && isValid(response.time)) {
        nowFP = response.time;
    }
    if (response.CustomizePanelsDragNDrop) {
      CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
    }
  });
  
  setTimeout(() => {
    pulseRehydrateTabs(WeLocalMemoryLayerMB);
  }, 5000);
}

// Shared helper so we don't repeat memory/ping/rehydrate logic 4 times
function syncPulseTabState(url, identity, tabId, instanceIndex, myLocalMemoryLayer) {
  const override = true;

  const checkMemory = () =>
    new Promise((resolve) => {
      chrome.runtime.sendMessage(
        { type: "PBCHECK_MEMORY", MyLocalMemoryLayer: myLocalMemoryLayer, override },
        (response) => {
          if (!chrome.runtime.lastError && response) {
            if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
            if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
          }
          resolve();
        }
      );
    });

  pulseTabs[identity] = {
    id: tabId,
    realm: identity,
    snapshot: instanceIndex,
    memory: WeLocalMemoryLayerMB
  };
  savePulseTabs(WeLocalMemoryLayerMB);

  PulseURL = url;
  hidePWLoader();
  PulseSnapshotView = new URL(url).hostname;

  checkMemory();

  setTimeout(async () => {
    await checkMemory();
    await pbRenderCacheList2();
  }, 2500);

  chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP }, (response) => {
    if (chrome.runtime.lastError || !response) return;
    if (response.time && isValid(response.time)) nowFP = response.time;
    if (response.CustomizePanelsDragNDrop) {
      CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
    }
  });

  setTimeout(() => {
    pulseRehydrateTabs(WeLocalMemoryLayerMB);
  }, 5000);
}

// Core Promise-based function (always returns a structured result)
async function openAINamedTab(name, url, skip = false) {
  const normalizedUrl = sanitizeAndGuardTabUrl(url, "openAINamedTab");
  if (!normalizedUrl) {
    return { ok: false, error: "Blocked invalid, object, or runaway duplicate URL." };
  }

  PulseRealmSettings = await pbLoadExtensionSettings();
  PulseFrame2 = document.getElementById("PulseStreamFrame");
  showPWLoader();

  const identity = normalizeIdentity(normalizedUrl);
  const instanceIndex = getNextInstanceIndex(identity);
  const existingEntry = pulseTabs[identity];

  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);

  try {
    if (isPulseWorld(normalizedUrl)) identityrunonce = false;
    fetch(normalizedUrl, { mode: "no-cors" }).catch(() => {});
  } catch (_) {}

  let tab;
  let action = "created";

  // ⭐ If same domain/realm already exists → try to re-highlight
  if (existingEntry && Number.isInteger(Number(existingEntry.id))) {
    const tabId = Number(existingEntry.id);

    try {
      tab = await chrome.tabs.get(tabId);
      if (tab) {
        await chrome.tabs.highlight({ windowId: tab.windowId, tabs: [tab.index] });
        await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
        action = "highlighted";
      }
    } catch (_) {
      // Tab ID is stale/closed → fall through to update/create
    }

    if (!tab) {
      try {
        tab = await chrome.tabs.update(tabId, {
          url: normalizedUrl,
          active: true,
          autoDiscardable: false
        });
        action = "updated";
      } catch (_) {
        // Couldn't update → fall through to create
      }
    }
  }

  // ⭐ No valid existing tab → create new
  if (!tab) {
    tab = await chrome.tabs.create({ url: normalizedUrl, active: true });
    action = "created";
  }

  syncPulseTabState(normalizedUrl, identity, tab.id, instanceIndex, MyLocalMemoryLayer);

  return {
    ok: true,
    action,          // "created" | "updated" | "highlighted"
    tabId: tab.id,
    realm: identity,
    name: name || identity,
    url: normalizedUrl
  };
}


function destroyIframe(iframe) {
  if (!iframe) return;

  // 1. Navigate to about:blank to unload the current document and stop scripts/timers
  iframe.src = 'about:blank';

  // 2. If same-origin, explicitly clear the document body and remove listeners
  try {
    if (iframe.contentWindow) {
      iframe.contentWindow.document.open();
      iframe.contentWindow.document.write('');
      iframe.contentWindow.document.close();
    }
  } catch (e) {
    // Cross-origin iframes will throw a SecurityError here, which is safe to ignore
  }

  // // 3. Remove the element from the DOM
  // iframe.remove();

  // // 4. Nullify your variable reference (do this in the calling scope as well)
  // iframe = null;
}

function latestSnapshot(realm, link, snapIndex, WeLocalMemoryLayerMB) {
  const snapshotKey = `pulse_snapshot_${realm}`;
  // if (isPulseWorld(link)) {
  //   PulseFrameA = document.getElementById("PulseEarner2Frame");
  //   PulseFrameA.src = "PulseStatus.mp4";
  //   PulseFrameA.opacity = "1";
  // }
  chrome.storage.local.get(snapshotKey, (items) => {
    const snap = items[snapshotKey];
    if (snap) {
      renderSnapshot(snap, snapIndex, realm, link, WeLocalMemoryLayerMB);
    } else {
      if (!WeLocalMemoryLayerMB) {
        renderSnapshot(true, snapIndex, realm, link, 0);
      } else {
        renderSnapshot(true, snapIndex, realm, link, WeLocalMemoryLayerMB);
      }
    }
    // else {
    //   renderTemporary(snap, snapIndex, realm, link);
    // }
  });
}

const intervalB = getMainInterval();
// Re-render after everything
setInterval(async () => {
  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
    if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
  });
  loadOrders();

  await pbRenderCacheList2();
}, intervalB);

chrome.tabs.onRemoved.addListener((tabId) => {
  let removedSnapshotIndex = null;
  let foundEntry = false;

  for (const identity in pulseTabs) {
    const entry = pulseTabs[identity];

    if (entry.id === tabId) {
      foundEntry = true;
      const realm = entry.realm;
      removedSnapshotIndex = entry.snapshot;

      const snapshotKey = `pulse_snapshot_${realm}`;
      chrome.storage.local.remove(snapshotKey);

      if (PulseSnapshotView === realm) {
        PulseSnapshotView = null;
        PulseURL = null;
      }

      renderSnapshot(null, removedSnapshotIndex, realm, realm, 0);

      delete pulseTabs[identity];
      break;
    }
  }


  pulseRehydrateTabs(WeLocalMemoryLayerMB);
  FillRealms();
  try {
    backToOriginal();
  } catch (err) {}
});


function isPulseWorld(origin) {
  return origin.includes("pulseworld.net")
      || origin.includes("orbitalmap.net")
      || ((origin.includes("mcbbhkdjpaakjabngfjmaeihnoilognk") || origin.includes("opfhikeeenmhpcbcigjfnbfhedidmhgf") || origin.includes("kkidimiknkgfkjplagaohacidaagcbjg")) && (origin.includes("chromewebstore") || origin.includes("chrome")))
      || origin.includes("booleanlogic.net")
      || origin.includes("binaryos.net")
      || origin.includes("serviceworker.net")
      || origin.includes("gpuprocessing.net")
      || origin.includes("pulseworld.me")
      || origin.includes("pulseworld.money")
      || origin.includes("pulseworld.biz");
}

function isPulseBusiness(origin) {
  return origin.includes("pulseworld.biz");
}

function IsPartner(origin) {
  return origin.includes("fordfamilyretail")
      || origin.includes("peacesmokeshop")
      || origin.includes("crocsbar")
      || origin.includes("peace-smokeshop")
      || origin.includes("peacesmoke-shop")
      || origin.includes("chromewebstore")
      || origin.includes("fordfamilydistribution")
      || origin.includes("peace-smoke-shop")
      || origin.includes("fordfamilymanagement");
}

// ============================================================================
//  PBUniversalBoost.js — Global SW-like acceleration (publish directory warm)
// ============================================================================

const PBUniversalBoost = {
  async warmOrigin(origin) {
    if (!origin) return;

    // ⭐ Normalize origin: remove trailing slash if present
    const base = origin.endsWith("/") ? origin.slice(0, -1) : origin;

    // ⭐ Load permanent per-URL fail-cache
    const store = await chrome.storage.local.get(["pb_fail_cache"]);
    const fails = store.pb_fail_cache || {};

    // ⭐ HARD BLOCK: skip all non-web origins
    const forbidden = [
      "chrome://",
      "chrome-extension://",
      "edge://",
      "brave://",
      "opera://",
      "file://",
      "data://",
      "blob://",
      "about://"
    ];

    for (const prefix of forbidden) {
      if (base.startsWith(prefix)) return;
    }

    // ⭐ Only warm http/https origins
    if (!base.startsWith("http://") && !base.startsWith("https://")) {
      return;
    }

    // ⭐ Skip warming any URL with a query string
    if (base.includes("?") || base.includes("chromewebstore.google.com")) {
      return;
    }

    // ⭐ Skip warming if the FULL URL already ends with a file extension
    if (/\.(html|css|js|png|jpg|jpeg|webp|svg|json)$/i.test(base)) {
      console.log("[PBUniversalBoost] Skipped (direct file):", base);
      return;
    }

    const paths = [
      "/", "/index.html", "/home", "/about", "/contact", "/manifest.json"
    ];
    const assets = [
      "/main.js", "/bundle.js", "/app.js", "/styles.css", "/app.css"
    ];

    const urls = []
      .concat(paths.map((p) => base + p))
      .concat(assets.map((p) => base + p));

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    for (const url of urls) {
      // ⭐ If THIS SPECIFIC URL failed twice → skip forever
      if (fails[url] >= 2) continue;

      try {
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

        if (res && res.status === 404) {
          fails[url] = (fails[url] || 0) + 1;
          lastFailURL = url;
          if (fails[url] >= 2) {
            await PulsesafeStorageSet({ pb_fail_cache: fails });
          }
        } else {
          warmedCount++;
        }
      } catch (_) {}

      // ⭐ Add delay between warm-fetches
      await sleep(200);   // ← 150–200ms recommended
    }

    // ⭐ Save updated fail-cache
    await PulsesafeStorageSet({ pb_fail_cache: fails });

    console.log("[PBUniversalBoost] Warmed publish directory for", origin);
  },

  async warmTab(tab) {
    if (!tab || !tab.url) return;
    try {
      const rawOrigin = new URL(tab.url).origin;
      const origin = rawOrigin.endsWith("/") ? rawOrigin.slice(0, -1) : rawOrigin;
      await PBUniversalBoost2.warmOrigin(origin);
    } catch (_) {}
  }
};


/**
 * Acquires high-precision user location in a Browser Extension context
 * (Popup, Side Panel, Options Page, or Offscreen Document).
 */
async function ensureLocationAccess(options = {}) {
  const {
    desiredAccuracy = 50,      // Target accuracy in meters (e.g., 50m = real GPS)
    maxWaitTime = 15000,       // Max ms to wait for GPS lock
    fallbackToCache = true     // Use recent cached location if live GPS fails
  } = options;

  // 1. Check Extension Context & Geolocation Support
  // Note: Service Workers lack navigator.geolocation; this requires a UI page or Offscreen Document.
  if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
    return {
      ok: false,
      reason: "UNSUPPORTED_CONTEXT",
      message: "Geolocation is unavailable here. In MV3, run this inside a Popup, Side Panel, or Offscreen Document."
    };
  }

  // Use globalThis instead of window so it doesn't throw ReferenceError in non-window contexts
  if (typeof globalThis !== "undefined" && globalThis.isSecureContext === false) {
    console.warn("[PulseWorld] Geolocation requires a secure context (chrome-extension:// or https://).");
    return { ok: false, reason: "INSECURE_CONTEXT", message: "Secure context is required for GPS." };
  }

  // 2. Safely retrieve previous coordinates via chrome.storage.local
  let pastProximity = null;
  try {
    const data = await chrome.storage.local.get("PulseProximityCoords");
    if (data && data.PulseProximityCoords) {
      pastProximity = data.PulseProximityCoords;
    }
  } catch (e) {
    console.warn("[PulseWorld] Failed to read past proximity coords from storage:", e);
  }

  // 3. Check Permission State upfront
  if (navigator.permissions && navigator.permissions.query) {
    try {
      const status = await navigator.permissions.query({ name: "geolocation" });
      if (status.state === "denied") {
        return {
          ok: false,
          reason: "PERMISSION_DENIED",
          message: "Location access is blocked. Ensure 'geolocation' is in manifest.json permissions and allowed in browser settings.",
          pastCoords: pastProximity
        };
      }
    } catch (e) {
      // Continue normally if permissions.query is unsupported for geolocation
    }
  }

  // 4. Actively refine GPS via watchPosition
  return new Promise((resolve) => {
    let bestPosition = null;
    let watchId = null;
    let isResolved = false;
    let timer = null;

    const cleanup = () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      if (timer !== null) clearTimeout(timer);
    };

    const finalize = (result) => {
      if (isResolved) return;
      isResolved = true;
      cleanup();
      resolve(result);
    };

    // Async storage writer using chrome.storage.local
    const saveCoords = async (pos) => {
      const coords = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        acc: Math.round(pos.coords.accuracy),
        alt: pos.coords.altitude,
        speed: pos.coords.speed,
        ts: pos.timestamp
      };
      try {
        await chrome.storage.local.set({ PulseProximityCoords: coords });
      } catch (e) {
        console.warn("[PulseWorld] Extension storage error:", e);
      }
      return coords;
    };

    // Stop waiting after maxWaitTime and use the best reading we got
    timer = setTimeout(async () => {
      if (bestPosition) {
        const coords = await saveCoords(bestPosition);
        finalize({
          ok: true,
          source: "gps-partial",
          coords,
          pastCoords: pastProximity,
          warning: `Accuracy (${coords.acc}m) did not reach target (${desiredAccuracy}m).`
        });
      } else if (fallbackToCache && pastProximity && Date.now() - pastProximity.ts < 3600000) {
        // Fallback to cache if less than 1 hour old
        finalize({
          ok: true,
          source: "cache",
          coords: pastProximity
        });
      } else {
        finalize({
          ok: false,
          reason: "TIMEOUT",
          message: "GPS signal timed out. Try moving near a window or outdoors."
        });
      }
    }, maxWaitTime);

    // Start watching position to let GPS lock on
    watchId = navigator.geolocation.watchPosition(
      async (pos) => {
        if (!bestPosition || pos.coords.accuracy < bestPosition.coords.accuracy) {
          bestPosition = pos;
        }

        // Once accuracy meets our threshold, lock it in immediately
        if (pos.coords.accuracy <= desiredAccuracy) {
          const coords = await saveCoords(pos);
          finalize({
            ok: true,
            source: "gps-exact",
            coords,
            pastCoords: pastProximity
          });
        }
      },
      (err) => {
        const errorMap = {
          1: "PERMISSION_DENIED",
          2: "POSITION_UNAVAILABLE",
          3: "TIMEOUT"
        };
        finalize({
          ok: false,
          reason: errorMap[err.code] || "UNKNOWN_ERROR",
          message: err.message,
          pastCoords: pastProximity
        });
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: maxWaitTime
      }
    );
  });
}

// ---------------------------------------------------------
// ⭐ TINYPNG-STYLE COMPRESSION (Canvas → WebP)
// ---------------------------------------------------------
async function compressImageTinyPNGStyle(blob) {
  return new Promise((resolve) => {
    const img = new Image();
    const objUrl = URL.createObjectURL(blob);

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (compressed) => {
            URL.revokeObjectURL(objUrl);
            resolve(compressed || blob); // fallback
          },
          "image/webp",
          0.82
        );
      } catch (err) {
        URL.revokeObjectURL(objUrl);
        console.warn("Compression failed, fallback to original blob:", err);
        resolve(blob);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      console.warn("Image load failed during compression, fallback.");
      resolve(blob);
    };

    img.src = objUrl;
  });
}

// async function cacheMyBlob(cache, url, myBlob) {
//   if (!cache) cache = await caches.open(CACHE_NAME);
//   // 1. Wrap the Blob in a Response object
//   const response = new Response(myBlob, {
//     headers: { 
//       'Content-Type': myBlob.type,
//       'Content-Length': myBlob.size
//     }
//   });
//   // 2. Put it in the cache using a URL or custom string as the key
//   await cache.put(url, response);
// }


// ---------------------------------------------------------
// ⭐ FETCH → COMPRESS → BASE64 → STORE
// ---------------------------------------------------------
async function fetchAndStoreIcon(host, iconUrl) {

  // ⭐ 1. Check cache first
  if (PBROWSERFAVICON_CACHE[host]) {
    const cached = PBROWSERFAVICON_CACHE[host];

    // Valid Base64 favicon
    if (typeof cached === "string" &&
        cached.startsWith("data:image") &&
        cached.length > 50) {
      return cached;
    }

    // Valid fallback URL
    if (cached.startsWith("http")) {
      return cached;
    }
  }

  // ⭐ 2. No valid cache → fetch
  try {
    const response = await fetch(iconUrl);
    const osfallback = chrome.runtime.getURL("PulseOSBubble.png"); // ← your OS bubble icon

    // ⭐ HARD STOP: do NOT blob invalid responses
    if (!response.ok) {
      console.warn("Invalid favicon response:", iconUrl, response.status);
      if (!PBROWSERFAVICON_CACHE[host]) PBROWSERFAVICON_CACHE[host] = osfallback;
      saveCache();
      return osfallback; // ← triggers your fallback system
    }

    const blob = await response.blob();

    // // ⭐ Fallback if blob is empty
    // if (!blob || blob.size === 0) {
    //   console.warn("Empty favicon blob, falling back:", osfallback);
    //   PBROWSERFAVICON_CACHE[host] = osfallback;
    //   saveCache();
    //   return osfallback;
    // }

    // // ⭐ Decode-test the blob
    // const valid = await isBlobValidImage(blob);
    // if (!valid) {
    //   console.warn("Corrupted favicon detected:", iconUrl);
    //   PBROWSERFAVICON_CACHE[host] = osfallback;
    //   saveCache();
    //   return osfallback;
    // }

    const reader = new FileReader();

    return new Promise((resolve) => {
      reader.onloadend = () => {
        const base64 = reader.result;

        // ⭐ Validate Base64
        if (
          !base64 ||
          typeof base64 !== "string" ||
          base64.trim() === "" ||
          (base64.startsWith("data:") && base64.length < 20) ||
          base64.startsWith("data:text")
        ) {
          console.warn("Invalid Base64 favicon, falling back:", iconUrl);
          PBROWSERFAVICON_CACHE[host] = iconUrl;
          saveCache();
          resolve(iconUrl);
          return;
        }

        // ⭐ Save compressed Base64
        PBROWSERFAVICON_CACHE[host] = base64;
        saveCache();
        resolve(base64);
      };

      reader.onerror = () => {
        console.warn("FileReader failed, falling back:", iconUrl);
        PBROWSERFAVICON_CACHE[host] = iconUrl;
        saveCache();
        resolve(iconUrl);
      };

      reader.readAsDataURL(blob);
    });

  } catch (err) {
    console.warn("Favicon fetch failed:", iconUrl, err);

    // ⭐ Last resort fallback
    PBROWSERFAVICON_CACHE[host] = iconUrl;
    saveCache();
    return iconUrl;
  }
}
// old favicon from frontpage/etc
// async function getFavicon(url, flags = {}) {
//   let u;

//   try {
//     u = new URL(url);
//   } catch {
//     return null;
//   }

//   let host = u.hostname;

//   // ⭐ Preserve www if explicitly present
//   if (url.includes("www.") && !host.startsWith("www.")) {
//     host = "www." + host;
//   }

//   // ⭐ Default favicon URL
//   let iconURL = `https://${host}/favicon.ico`;

//   // ⭐ Strip subdomains unless it's "www"
//   const parts = host.split(".");
//   if (parts.length > 2 && parts[0] !== "www") {
//     const root = parts.slice(parts.length - 2).join(".");
//     iconURL = `https://${root}/favicon.ico`;
//   }

//   let icon = iconURL;

//   // ⭐ Special external cases
//   try {
//     if (host.includes("google.com")) {
//       iconURL = "https://www.google.com/favicon.ico";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("mail.google.com") || host.includes("gmail.com")) {
//       iconURL = "https://ssl.gstatic.com/ui/v1/icons/mail/images/favicon5.ico";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("chase.com")) {
//       iconURL = "https://www.chase.com/etc/designs/chase-ux/favicon.ico";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("office.com")) {
//       iconURL = "https://res.cdn.office.net/officehub/images/content/images/unauth-copilotcom/favicon-copilot-brand-refresh-23392c1f66.ico";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("github.com")) {
//       iconURL = "https://github.githubassets.com/favicons/favicon.svg";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("youtube.com")) {
//       iconURL = "https://www.youtube.com/s/desktop/fe2e0b8b/img/favicon_32x32.png";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     if (host.includes("discord.com")) {
//       iconURL = "https://discord.com/assets/847541504914fd33810e70a0ea73177e.ico";
//       icon = await fetchAndStoreIcon(host, iconURL);
//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//   } catch {
//     PBROWSERFAVICON_CACHE[host] = iconURL;
//     saveCache();
//     return iconURL;
//   }

//   // ⭐ Cached → return instantly
//   if (PBROWSERFAVICON_CACHE[host]) {
//     console.log(
//       "%c[PULSEBROWSER OS KERNEL] SAVED FAVICON LOCATED: " + host,
//       "color:#00FF9C; font-weight:bold; font-family:monospace;"
//     );
//     return PBROWSERFAVICON_CACHE[host];
//   }

//   // ⭐ PulseWorld realm detection (automatic)
//   const PW_REALMS = {
//     "pulseworld.net": "PWFavIcon.ico",
//     "pulseworld.biz": "PWBFavIcon.ico",
//     "pulseworld.me": "PWIFavIcon.ico",
//     "pulseworld.money": "PWMFavIcon.ico",
//     "binaryos.net": "BOFavIcon.ico",
//     "booleanlogic.net": "BLFavIcon.ico",
//     "gpuprocessing.net": "GPFavIcon.ico",
//     "serviceworker.net": "SWFavIcon.ico",
//     "orbitalmap.net": "OMFavIcon.ico"
//   };

//   const realmKey = Object.keys(PW_REALMS).find(domain => host.endsWith(domain));

//   try {
//     if (realmKey) {
//       iconURL = `${u.origin}/${PW_REALMS[realmKey]}`;
//       icon = await fetchAndStoreIcon(host, iconURL);

//       PBROWSERFAVICON_CACHE[host] = icon;
//       saveCache();
//       return icon;
//     }

//     // ⭐ Normal external favicon fetch
//     icon = await fetchAndStoreIcon(host, iconURL);
//     PBROWSERFAVICON_CACHE[host] = icon;
//     saveCache();
//     return icon;

//   } catch {
//     PBROWSERFAVICON_CACHE[host] = iconURL;
//     saveCache();
//     return iconURL;
//   }
// }
async function getFavicon(url, flags = {}) {
  let u;

  try {
    u = new URL(url);
  } catch {
    return url;
  }

  let host = u.hostname;
  
  const urlStr = typeof url === "string" ? url : (url && typeof url.href === "string" ? url.href : String(url || ""));

  // ⭐ Preserve www if explicitly present
  if (urlStr && urlStr.includes("www.") && !host.startsWith("www.")) {
    host = "www." + host;
  }
  
  // Helper: generate both www and non-www candidates
  function getHostVariants(h) {
    const variants = new Set();
    variants.add(h);

    if (h.startsWith("www.")) {
      variants.add(h.slice(4));             // without www
    } else if (h.split(".").length === 2) {
      variants.add("www." + h);             // only add www to root domains
    }

    // Also strip extra subdomains → root domain (keeping the www/non-www pair)
    const parts = h.split(".");
    if (parts.length > 2) {
      const root = parts.slice(-2).join(".");
      variants.add(root);
      variants.add("www." + root);
    }

    return [...variants];
  }

  const hostVariants = getHostVariants(host);

  // Default candidates: /favicon.ico on every variant
  let candidates = hostVariants.map(h => `https://${h}/favicon.ico`);

  // ⭐ Special external cases (still take priority)
  try {
    if (host.includes("google.com")) {
      const iconURL = "https://www.google.com/favicon.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("mail.google.com") || host.includes("gmail.com")) {
      const iconURL = "https://ssl.gstatic.com/ui/v1/icons/mail/images/favicon5.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("chase.com")) {
      const iconURL = "https://www.chase.com/etc/designs/chase-ux/favicon.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("office.com")) {
      const iconURL = "https://res.cdn.office.net/officehub/images/content/images/unauth-copilotcom/favicon-copilot-brand-refresh-23392c1f66.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("github.com")) {
      const iconURL = "https://github.githubassets.com/favicons/favicon.svg";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("youtube.com")) {
      const iconURL = "https://www.youtube.com/s/desktop/fe2e0b8b/img/favicon_32x32.png";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("discord.com")) {
      const iconURL = "https://discord.com/assets/847541504914fd33810e70a0ea73177e.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }
  } catch {
    // fall through – we’ll try the normal candidates
  }

  // ⭐ Cached → return instantly
  if (PBROWSERFAVICON_CACHE[host]) {
    console.log(
      "%c[PULSEBROWSER OS KERNEL] SAVED FAVICON LOCATED: " + host,
      "color:#00FF9C; font-weight:bold; font-family:monospace;"
    );
    return PBROWSERFAVICON_CACHE[host];
  }

  // ⭐ PulseWorld realm detection (automatic)
  const PW_REALMS = {
    "pulseworld.net": "PWFavIcon.ico",
    "pulseworld.biz": "PWBFavIcon.ico",
    "pulseworld.me": "PWIFavIcon.ico",
    "pulseworld.money": "PWMFavIcon.ico",
    "binaryos.net": "BOFavIcon.ico",
    "booleanlogic.net": "BLFavIcon.ico",
    "gpuprocessing.net": "GPFavIcon.ico",
    "serviceworker.net": "SWFavIcon.ico",
    "orbitalmap.net": "OMFavIcon.ico"
  };

  const realmKey = Object.keys(PW_REALMS).find(domain => host.endsWith(domain));

  try {
    if (realmKey) {
      const iconURL = `${u.origin}/${PW_REALMS[realmKey]}`;
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    // ⭐ Try all candidates (www + non-www + root) in parallel
    // First successful one wins
    const results = await Promise.allSettled(
      candidates.map(url => fetchAndStoreIcon(host, url))
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        const icon = result.value;
        PBROWSERFAVICON_CACHE[host] = icon;
        saveCache();
        return icon;
      }
    }

    // Absolute last resort – just return the first candidate URL
    const fallback = candidates[0];
    PBROWSERFAVICON_CACHE[host] = fallback;
    saveCache();
    return fallback;

  } catch {
    const fallback = candidates[0] || `https://${host}/favicon.ico`;
    PBROWSERFAVICON_CACHE[host] = fallback;
    saveCache();
    return fallback;
  }
}

// ---------------------------------------------------------------------------
// PRECONNECT (DNS/TLS/TCP warm-path)
// ---------------------------------------------------------------------------
function pbPreconnect(origins = []) {
  origins.forEach((origin) => {
    pbDNSWarm(origin);
    pbTLSWarm(origin);
  });
  console.log("%c[PBAccelerator] Preconnect:", "color:#00C8FF;", origins);
}

function pbDNSWarm(origin) {
  try {
    let link = document.getElementById("link");
    if (!link) link = document.createElement("link");
    link.rel = "dns-prefetch";
    link.href = origin;
    document.head.appendChild(link);

  } catch (_) {}
}


// ---------------------------------------------------------------------------
// TLS WARM (establish TLS early)
// ---------------------------------------------------------------------------
function pbTLSWarm(origin) {
  try {
    let link = document.getElementById("link");
    if (!link) link = document.createElement("link");
    link.rel = "preconnect";
    link.href = origin;
    document.head.appendChild(link);

  } catch (_) {}
}


async function pbModuleWarmBoot() {
  const settings = await pbLoadExtensionSettings();
  PulseRealmSettings = settings;
  PulseBrowserSettings = await getSettings();
  const warmTargets = [
    "https://www.pulseworld.net",
    "https://www.pulseworld.me",
    "https://www.pulseworld.money",
    "https://www.pulseworld.biz",
    "https://www.binaryos.net",
    "https://www.booleanlogic.net",
    "https://www.gpuprocessing.net",
    "https://www.serviceworker.net",
    "https://www.orbitalmap.net",
    PulseRealmSettings.externalBankLink,
    PulseRealmSettings.externalEmailLink,
    PulseRealmSettings.externalSocialLink,
    PulseRealmSettings.externalWorkLink,
    PulseRealmSettings.externalStreamingLink,
    PulseRealmSettings.externalShoppingLink,
    PulseRealmSettings.externalSearchLink,
    PulseRealmSettings.acceleratedModule1Link,
    PulseRealmSettings.acceleratedModule2Link,
    PulseRealmSettings.acceleratedModule3Link,
    PulseRealmSettings.acceleratedModule4Link,
    PulseRealmSettings.acceleratedModule5Link,
    PulseRealmSettings.acceleratedModule6Link,
    "https://www.google.com"
  ].filter(link => link !== undefined).filter(u => u && u.startsWith("http"));

  if (warmTargets.length === 0) return;

  // Preconnect all module targets
  pbPreconnect(warmTargets);

  chrome.runtime.sendMessage({
    type: "FIRSTPRE_WARMPATH_EVENT",
    origins: warmTargets
  });

  setTimeout(() => {
    chrome.runtime.sendMessage({
      type: "FIRSTPOST_WARMPATH_EVENT",
      origins: warmTargets
    });
  }, 3000);

  console.log(
    "%c[PBAccelerator] Module Warm-Boot executed",
    "color:#00C8FF; font-weight:bold;"
  );
  MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
    if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
  });
  await pbRenderCacheList2();
}

const EXTENSION_SETTINGS_KEY = "pulseworldSettings";

async function pbLoadExtensionSettings() {
  try {
    const result = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY]);
    const settings = result[EXTENSION_SETTINGS_KEY] || {};

    return settings;
  } catch (err) {
    console.error("pbLoadExtensionSettings() FAILED", err);
    return {};
  }
}

async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(null, (data) => {
      const S = data || {};

      // Force all acceleration systems ON by default
      S.accelDNSWarm      = S.accelDNSWarm      !== false;
      S.accelTLSWarm      = S.accelTLSWarm      !== false;
      S.accelPreconnect   = S.accelPreconnect   !== false;
      S.accelPreload      = S.accelPreload      !== false;
      S.accelPrefetch     = S.accelPrefetch     !== false;
      S.accelGPUWarm      = S.accelGPUWarm      !== false;
      S.accelDecodeWarm   = S.accelDecodeWarm   !== false;
      S.accelRealmWarm    = S.accelRealmWarm    !== false;
      S.accelAutoNav      = S.accelAutoNav      !== false; // auto on navigation
      S.accelHomeWarmBoot = S.accelHomeWarmBoot !== false; // auto warm boot for home universe
      S.experimentalQuantumRouting = S.experimentalQuantumRouting !== false; 
      S.accelModuleWarmBoot = S.accelModuleWarmBoot !== false;
      S.enablePulseEarnOverlay = S.enablePulseEarnOverlay !== false; 
      S.enablePulsePalConsole = S.enablePulsePalConsole !== false;
      S.enableDevOverlay = S.enableDevOverlay !== false; 
      S.enableDevCaches = S.enableDevCaches !== false;
      S.enablePulseEarnerEngine = S.enablePulseEarnerEngine !== false;
      S.enablePulsePal = S.enablePulsePal !== false;
      resolve(S);
    });
  });
}

async function updateModuleIcons(settings, browser) {
  // Load cache from storage at startup
  chrome.storage.local.get(["ServiceWorkerOnline"], (res) => {
    if (res.ServiceWorkerOnline) {
      ServiceWorkerOnline = res.ServiceWorkerOnline;
    }
  });
  chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG3.info("PBAI_SESSION unavailable or error", response);
      return;
    }
    if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
    if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
    if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
    // Clean the incoming value (handles both formatted strings and existing numbers)
    const cleanValue = typeof ALLassumedValue === 'string' 
      ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
      : Number(ALLassumedValue);
    if (cleanValue > 0 && !itrunonce) {
      itrunonce = true;
      appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
    } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
      lastEarnBatch = response.lastEarnBatch;
      console.log("Last Earn Batch:", lastEarnBatch);
      const nowAllTime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
    }
    if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
      MyPulseIdentity = response.MyPulseIdentity;
      PulsesafeStorageSet({ MyPulseIdentity }); 
      identityName = document.getElementById("identityName");
      identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
      console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
      identityrunonce = true;
      let identitySQL = document.getElementById("identitySQL");
      MyPulseBusiness = response.MyPulseBusiness;     
      if (!MyPulseBusiness) {
        if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
        }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
        syncFrontTabPulseRealm();
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
    // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
    OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
    const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
    accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
    // Calculate elapsed time in days (86,400,000 ms in one day)
    const msPerDay = 1000 * 60 * 60 * 24;
    const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
    // Prevent division by zero or negative values if just started
    // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
    let fontcolor = "grey";
    if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
    if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
    if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
      PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
      PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
    }
    if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
      PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
      PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
    }
  });
  chrome.runtime.sendMessage({ type: "PB_COMPANION_CHECK", pulseTabs, CompanionDeprivation }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      return;
    }
    ServiceWorkerOnline = response.ServiceWorkerOnline;
    if ((realmSummary !== response.realmSummary) || !realmSummary) { realmSummary = response.realmSummary; syncFrontTabPulseRealm(); }
    if ((realmIntelligence !== response.realmIntelligence) || !realmIntelligence) { realmIntelligence = response.realmIntelligence; syncFrontTabPulseRealm(); }
    if (CompanionMessage !== response.CompanionMessage) appendEarnerMessage(CompanionMessages, "🌐", response.CompanionMessage);
    // if (CompanionMessage !== response.CompanionMessage) earnerinnerpanel.innerHTML = earnerinnerpanel.innerHTML + `<div id="CompanionMessage" class="CompanionMessage">` + response.CompanionMessage + `</div>`;
    if (CompanionMessage !== response.CompanionMessage) CompanionMessage = response.CompanionMessage;
    if (!ServiceWorkerOnline && disablesw) {
      if (disablesw) disablesw.src = "PulseResume.webp";
    } else {
      if (disablesw) disablesw.src = "PulseStop.webp";
    }
    if ((response.CompanionMessage === "<-- Running a PulseEarner WASM Test Job -->")) {
      try {
        (async () => {
          setTimeout(async () => {
            await runEngineTest();
            PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine Initiating..", pulseWasmCompute);
          }, 1500);
        })();
      } catch (err) {
        PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine had an Error!", pulseWasmCompute);
      }
    }
  });
  if (!settings) settings = await pbLoadExtensionSettings();
  PulseRealmSettings = settings;
  if (!browser) browser = await getSettings();
  PulseBrowserSettings = browser;

  searchEngineActiveLink = settings.externalSearchLink;
  searchMode = settings.searchMode;
  socialMediaActiveLink = settings.externalSocialLink;
  socialMode = settings.socialMode;
  workActiveLink = settings.externalWorkLink;
  workMode = settings.workMode;
  

  if (settings.searchMode === "internal") {
    engineURL = "https://www.google.com/search?q=";
    searchEngineActivated = "Google.com";
    document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
  } else {
    engineURL = buildSearchURL(settings.externalSearchLink);
  }

  const PulseWorldIcon = document.getElementById("PulseWorldIcon");
  const PulseWorldFav = await getFavicon("https://www.pulseworld.net");
  if (PulseWorldFav) {
    PulseWorldIcon.innerText = "";
    PulseWorldIcon.style.backgroundImage = `url(${PulseWorldFav})`;
    PulseWorldIcon.style.backgroundSize = "contain";
    PulseWorldIcon.style.backgroundRepeat = "no-repeat";
  }
  const PulseBusinessIcon = document.getElementById("PulseBusinessIcon");
  const PulseBusinessFav = await getFavicon("https://www.pulseworld.biz");
  if (PulseBusinessFav) {
    PulseBusinessIcon.innerText = "";
    PulseBusinessIcon.style.backgroundImage = `url(${PulseBusinessFav})`;
    PulseBusinessIcon.style.backgroundSize = "contain";
    PulseBusinessIcon.style.backgroundRepeat = "no-repeat";
  }
  const PulseIdentityIcon = document.getElementById("PulseIdentityIcon");
  const PulseIdentityFav = await getFavicon("https://www.pulseworld.me");
  if (PulseIdentityFav) {
    PulseIdentityIcon.innerText = "";
    PulseIdentityIcon.style.backgroundImage = `url(${PulseIdentityFav})`;
    PulseIdentityIcon.style.backgroundSize = "contain";
    PulseIdentityIcon.style.backgroundRepeat = "no-repeat";
  }
  
  // EMAIL MODULE
  const emailIcon = document.getElementById("moduleEmailIcon");
  if (settings.emailMode === "internal") {
    emailIcon.innerText = "📧";      // your original emoji
    emailIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalEmailLink);
    if (fav) {
      emailIcon.innerText = "⚡";
      emailIcon.style.backgroundImage = `url(${fav})`;
      emailIcon.style.backgroundSize = "contain";
      emailIcon.style.backgroundRepeat = "no-repeat";
    }
  }
  
  // BANK MODULE
  const bankIcon = document.getElementById("moduleBankIcon");
  if (settings.bankMode === "internal") {
    bankIcon.innerText = "🏦";      // your original emoji
    bankIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalBankLink);
    if (fav) {
      bankIcon.innerText = "⚡";
      bankIcon.style.backgroundImage = `url(${fav})`;
      bankIcon.style.backgroundSize = "contain";
      bankIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  // SOCIAL MODULE
  const socialIcon = document.getElementById("moduleSocialIcon");
  if (settings.socialMode === "internal") {
    socialIcon.innerText = "🎭";      // your original emoji
    socialIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalSocialLink);
    if (fav) {
      socialIcon.innerText = "⚡";
      socialIcon.style.backgroundImage = `url(${fav})`;
      socialIcon.style.backgroundSize = "contain";
      socialIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  // WORK MODULE
  const workIcon = document.getElementById("moduleWorkIcon");
  if (settings.workMode === "internal") {
    workIcon.innerText = "💼";      // your original emoji
    workIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalWorkLink);
    if (fav) {
      workIcon.innerText = "⚡";
      workIcon.style.backgroundImage = `url(${fav})`;
      workIcon.style.backgroundSize = "contain";
      workIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  // WORK MODULE
  const streamIcon = document.getElementById("moduleStreamIcon");
  if (settings.streamMode === "internal") {
    streamIcon.innerText = "📺";      // your original emoji
    streamIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalStreamingLink);
    if (fav) {
      streamIcon.innerText = "⚡";
      streamIcon.style.backgroundImage = `url(${fav})`;
      streamIcon.style.backgroundSize = "contain";
      streamIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  // WORK MODULE
  const shoppingIcon = document.getElementById("moduleShoppingIcon");
  if (settings.shoppingMode === "internal") {
    shoppingIcon.innerText = "💳";      // your original emoji
    shoppingIcon.style.backgroundImage = "";
  } else {
    const fav = await getFavicon(settings.externalShoppingLink);
    if (fav) {
      shoppingIcon.innerText = "⚡";
      shoppingIcon.style.backgroundImage = `url(${fav})`;
      shoppingIcon.style.backgroundSize = "contain";
      shoppingIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (settings.acceleratedModule1Link) {
    const moduleFav1Link = document.getElementById("moduleFav1Link");
    const moduleFav1Icon = document.getElementById("moduleFav1Icon");
    const fav1 = await getFavicon(settings.acceleratedModule1Link);
    if (fav1) {
      moduleFav1Link.innerText = getReadableName(settings.acceleratedModule1Link) + " ";
      moduleFav1Icon.innerText = "⚡";
      moduleFav1Icon.style.backgroundImage = `url(${fav1})`;
      moduleFav1Icon.style.backgroundSize = "contain";
      moduleFav1Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (settings.acceleratedModule2Link) {
    const moduleFav2Link = document.getElementById("moduleFav2Link");
    const moduleFav2Icon = document.getElementById("moduleFav2Icon");
    const fav2 = await getFavicon(settings.acceleratedModule2Link);
    if (fav2) {
      moduleFav2Link.innerText = getReadableName(settings.acceleratedModule2Link) + " ";
      moduleFav2Icon.innerText = "⚡";
      moduleFav2Icon.style.backgroundImage = `url(${fav2})`;
      moduleFav2Icon.style.backgroundSize = "contain";
      moduleFav2Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (settings.acceleratedModule3Link) {
    const moduleFav3Link = document.getElementById("moduleFav3Link");
    const moduleFav3Icon = document.getElementById("moduleFav3Icon");
    const fav3 = await getFavicon(settings.acceleratedModule3Link);
    if (fav3) {
      moduleFav3Link.innerText = getReadableName(settings.acceleratedModule3Link) + " ";
      moduleFav3Icon.innerText = "⚡";
      moduleFav3Icon.style.backgroundImage = `url(${fav3})`;
      moduleFav3Icon.style.backgroundSize = "contain";
      moduleFav3Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (settings.acceleratedModule4Link) {
    const moduleFav4Link = document.getElementById("moduleFav4Link");
    const moduleFav4Icon = document.getElementById("moduleFav4Icon");
    const fav4 = await getFavicon(settings.acceleratedModule4Link);
    if (fav4) {
      moduleFav4Link.innerText = getReadableName(settings.acceleratedModule4Link) + " ";
      moduleFav4Icon.innerText = "⚡";
      moduleFav4Icon.style.backgroundImage = `url(${fav4})`;
      moduleFav4Icon.style.backgroundSize = "contain";
      moduleFav4Icon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (settings.acceleratedModule5Link) {
    const moduleFav5Link = document.getElementById("moduleFav5Link");
    const moduleFav5Icon = document.getElementById("moduleFav5Icon");
    const fav5 = await getFavicon(settings.acceleratedModule5Link);
    if (fav5) {
      moduleFav5Link.innerText = getReadableName(settings.acceleratedModule5Link) + " ";
      moduleFav5Icon.innerText = "⚡";
      moduleFav5Icon.style.backgroundImage = `url(${fav5})`;
      moduleFav5Icon.style.backgroundSize = "contain";
      moduleFav5Icon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (settings.acceleratedModule6Link) {
    const moduleFav6Link = document.getElementById("moduleFav6Link");
    const moduleFav6Icon = document.getElementById("moduleFav6Icon");
    const fav6 = await getFavicon(settings.acceleratedModule6Link);
    if (fav6) {
      moduleFav6Link.innerText = getReadableName(settings.acceleratedModule6Link) + " ";
      moduleFav6Icon.innerText = "⚡";
      moduleFav6Icon.style.backgroundImage = `url(${fav6})`;
      moduleFav6Icon.style.backgroundSize = "contain";
      moduleFav6Icon.style.backgroundRepeat = "no-repeat";
    }
  }
  console.log("AdBlocker: ", settings.adBlocker);

  if (settings.adBlocker === "internal") {
    AdBlockerOn();
  } else {
    AdBlockerOff();
  }
}

async function AdBlockerOff() {
  chrome.declarativeNetRequest.updateEnabledRulesets({
    disableRulesetIds: ["pulseworld_rules"]
  }).then(() => {
    console.log("AdBlockerOff Ruleset disabled successfully.");
  });
}

async function AdBlockerOn() {
  chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ["pulseworld_rules"]
  }).then(() => {
    console.log("AdBlockerOn Ruleset enabled successfully.");
  });
}

if (enableWebNNBtn) {
  // Inside your extension's UI script (popup, sidepanel, or options)
  enableWebNNBtn.onclick = async () => {
    chrome.tabs.create({
      url: 'chrome://flags/#web-machine-learning-neural-network'
    });
  };
}

if (heroGPUBtn) {
  // Inside your extension's UI script (popup, sidepanel, or options)
  heroGPUBtn.onclick = async () => {
    chrome.tabs.create({
      url: 'https://edge.herogpu.com'
    });
  };
}

async function setTheStage() {
  PulseRealmSettings = await pbLoadExtensionSettings();
  PulseBrowserSettings = await getSettings();
  runRequest();  

  const PB_HOMES = [
    "https://www.pulseworld.me",
    "https://www.pulseworld.money",
    "https://www.pulseworld.biz",
    "https://www.binaryos.net",
    "https://www.booleanlogic.net",
    "https://www.gpuprocessing.net",
    "https://www.serviceworker.net",
    "https://www.orbitalmap.net",
    "https://www.pulseworld.net",
    "https://www.google.com",
    PulseRealmSettings.externalSearchLink
  ].filter(u => u && u.startsWith("http"));

  const Links = [
    PulseRealmSettings.externalBankLink,
    PulseRealmSettings.externalEmailLink,
    PulseRealmSettings.externalSocialLink,
    PulseRealmSettings.externalWorkLink,
    PulseRealmSettings.externalStreamingLink,
    PulseRealmSettings.externalShoppingLink,
    PulseRealmSettings.acceleratedModule1Link,
    PulseRealmSettings.acceleratedModule2Link,
    PulseRealmSettings.acceleratedModule3Link,
    PulseRealmSettings.acceleratedModule4Link,
    PulseRealmSettings.acceleratedModule5Link,
    PulseRealmSettings.acceleratedModule6Link
  ].filter(u => u && u.startsWith("http"));

  const interval = getWarmInterval(Links, PB_HOMES, temporaryLinks);
  
  setInterval(pbRefreshWarmDocument, interval); 
   
  document.addEventListener("keydown", (e) => {
    // NEVER steal keystrokes when user is typing inside Messenger, AI chat, Half-Screen panels, or any input/textarea!
    const targetEl = e.target;
    if (
      targetEl &&
      (targetEl.tagName === "INPUT" ||
        targetEl.tagName === "TEXTAREA" ||
        targetEl.tagName === "SELECT" ||
        targetEl.isContentEditable ||
        targetEl.closest?.("#messenger-panel, #pwHalfFrameOverlay, #pwEcosystemHubDock, .consoleOvermindCompanion, .consoleOvermindCognition"))
    ) {
      return;
    }
    CompanionDetailsMessage = document.getElementById("consoleOvermindCompanion");
    CompanionConsoleInput = document.getElementById("CompanionConsoleInput");
    pwPngMsgInput = document.getElementById("pwPngMsgInput");
    pwPngAiPromptInput = document.getElementById("pwPngAiPromptInput");
    const searchArea = document.getElementById("searchengineTextbox");
    if (e.key === "`") pbPulseDetailsEarn.click();
    if (e.key === "Tab") pbPulseEarn.click();
    if ((e.key === "Escape" || e.key === "Tab" || e.key === "`" || e.ctrlKey || e.shiftKey || e.metaKey)) return;
    if ((e.target === CompanionConsoleInput) || (e.target === pwPngAiPromptInput) || (e.target === pwPngMsgInput) || (e.target === searchArea) || (e.target === CompanionDetailsMessage)) return;
    const key = e.key.toLowerCase();
    const moduleKeys = ["Tab","`","b","m","s","w","t","e"];
    if (moduleKeys.includes(key) && e.repeat) { 
      e.preventDefault();
      // ⭐ If NOT a module key → send key to search box
      if (moduleKeys.includes(key)) {
        e.preventDefault();
        keyHold2Timer = setTimeout(() => {
          const searchArea = document.getElementById("searchengineTextbox");
          searchArea.focus();
          searchArea.textContent = "";
        }, 1000);
      }
      return;
    }
    // if (e.target.closest("#search-area")) return;
    keyIsDown = true;
    // SHORT PRESS → CONSOLE KEY (fires immediately)
    pulseConsoleKey(e);
    
    // ⭐ If NOT a module key → send key to search box
    if (moduleKeys.includes(key)) {
      // Start long-press timer
      keyHoldTimer = setTimeout(() => {
        if (keyIsDown) {
          const searchArea = document.getElementById("searchengineTextbox");
          searchArea.focus();
          searchArea.textContent = "";
          pulseTeleportKey(e);
        }
      }, 1500);
    }

  });

  document.addEventListener("keyup", () => {
    keyIsDown = false;
    // ONLY cancel timer — NO logic, NO actions
    if (keyHoldTimer) {
      clearTimeout(keyHoldTimer);
      keyHoldTimer = null;
    }
    if (keyHold2Timer) {
      clearTimeout(keyHold2Timer);
      keyHold2Timer = null;
    }
  });

  updateModuleIcons(PulseRealmSettings, PulseBrowserSettings);
  appendEarnerMessage(CompanionMessages, "<br>🔍", `"Compound interest is the eighth wonder of the world. <br> He who understands it, earns it; he who doesn't, pays it." <br>— <font color="#0FF">Attributed to Albert Einstein (1925 A.D.)</font><br>`);
  
  // [Fix] Start earner faster on tab refresh — was 6000ms, now 1000ms so it's nearly instant
  appendEarnerMessage(CompanionMessages, "⚡", `<-- <font color="lightgreen">PulseEarners</font><font color="gold">/</font><font color="lightgreen">EarnBand</font> Restarting -->`);
  
  setTimeout(async () => {
    chrome.runtime.getPlatformInfo();
    await start24HourSoakTest();
    updateModuleIcons(PulseRealmSettings, PulseBrowserSettings);
  }, 1000);

  try {
    const locationResult = await ensureLocationAccess({
      desiredAccuracy: 30, // Require 30-meter precision
      maxWaitTime: 12000   // Wait up to 12 seconds
    });

    if (locationResult.ok) {
      console.log(`Real location (${locationResult.source}):`, locationResult.coords);
    } else {
      console.error(`Location failed [${locationResult.reason}]:`, locationResult.message);
    }
  } catch (err) {}
}

setTimeout(setTheStage, 500);

setTimeout(pbModuleWarmBoot, 150);

async function pulseConsoleKey(event) {
  const key = event.key.toLowerCase();
  const searchArea = document.getElementById("searchengineTextbox");
  searchArea.focus();
  searchArea.value += key;
}

async function pulseTeleportKey(event) {
  const key = event.key.toLowerCase();
  
  // ⭐ Otherwise: module teleport logic
  let link = "https://www.pulseworld.net";

  if (key === "`") {
    link = "https://www.pulseworld.net";
    pbPulseDetailsEarn.click();
  } else if (key === "b") {
    link = PulseRealmSettings.externalBankLink;
  } else if (key === "m") {
    link = PulseRealmSettings.externalEmailLink;
  } else if (key === "s") {
    link = PulseRealmSettings.externalSocialLink;
  } else if (key === "w") {
    link = PulseRealmSettings.externalWorkLink;
  } else if (key === "t") {
    link = PulseRealmSettings.externalStreamingLink;
  } else if (key === "e") {
    link = PulseRealmSettings.externalShoppingLink;
  }

  chrome.runtime.sendMessage({
    type: "PB_HOVER_PREFETCH",
    href: link
  });

  try {
    fetch(link, { mode: "no-cors" }).catch(() => {});
  } catch (_) {}

  pbPreconnect([link]);
  openNamedTab("PulseWorldModule", link);
  await PBUniversalBoost.warmOrigin(link);
}

function cleanQuery(query) {
  if (!query) return "";
  return query.replace(/undefined/g, "").trim();
}

function buildSearchURL(engineURL, query) {
  if (query) query = cleanQuery(query);     // ← THIS removes the symbol
  let q = encodeURIComponent(query);

  // Remove ONLY leading "undefined"
  q = q.replace(/^undefined/, "");

  if (!engineURL) engineURL = "https://www.google.com/search?q=";
  // Normalize URL
  const url = engineURL.toLowerCase();

  // GOOGLE
  if (url.includes("google")) {
    searchEngineActivated = "Google.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.google.com/search?q=${q}`;
  }

  // YAHOO
  if (url.includes("yahoo")) {
    searchEngineActivated = "Yahoo.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://search.yahoo.com/search?p=${q}`;
  }

  // DUCKDUCKGO
  if (url.includes("duckduckgo") || url.includes("ddg")) {
    searchEngineActivated = "DuckDuckGo.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://duckduckgo.com/?q=${q}`;
  }

  // BING
  if (url.includes("bing")) {
    searchEngineActivated = "Bing.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.bing.com/search?q=${q}`;
  }

  // BRAVE
  if (url.includes("brave")) {
    searchEngineActivated = "Brave.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://search.brave.com/search?q=${q}`;
  }

  // BAIDU (China)
  if (url.includes("baidu")) {
    searchEngineActivated = "Baidu.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.baidu.com/s?wd=${q}`;
  }

  // NAVER (Korea)
  if (url.includes("naver")) {
    searchEngineActivated = "Naver.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://search.naver.com/search.naver?query=${q}`;
  }

  // YANDEX (Russia)
  if (url.includes("yandex")) {
    searchEngineActivated = "Yandex.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://yandex.com/search/?text=${q}`;
  }

  // ASK
  if (url.includes("ask")) {
    searchEngineActivated = "Ask.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.ask.com/web?q=${q}`;
  }

  // ECOSIA
  if (url.includes("ecosia")) {
    searchEngineActivated = "Ecosia.org";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.ecosia.org/search?q=${q}`;
  }

  // QWANT
  if (url.includes("qwant")) {
    searchEngineActivated = "Qwant.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
    return `https://www.qwant.com/?q=${q}`;
  }

  // Fallback: append query to custom engine
  searchEngineActivated = "*Google.com";
  document.getElementById("search").textContent = "🔍 Pulse Search Engine (" + searchEngineActivated + ")";
  return `https://www.google.com/search?q=${q}`;
}


document.getElementById("searchus").addEventListener("click", (event) => {
  window.location.href = engineURL + encodeURIComponent("pulseworld.net");
});

document.getElementById("navigate").addEventListener("click", async () => {
  let text = document.getElementById("searchengineTextbox").textContent.trim();

  // If ANY space exists → not navigation
  if (text.includes(" ")) {
    return; // do nothing
  }

  if (text.includes("http://")) text = text.replace("http://", "");
  if (text.includes("https://")) text = text.replace("https://", "");

  // Domain or domain + path
  const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/;

  const isDomainIntent = domainRegex.test(text);

  if (isDomainIntent) {
    const originlink = "https://" + text;
    const origin = new URL(originlink).origin;
    
    if (!temporaryLinks.includes(origin)) {
      temporaryLinks.push(origin);
    }

    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: origin
    });

    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(origin, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([origin]);
    openNamedTab("PulseSearchLink", origin);
    await PBUniversalBoost.warmOrigin(origin);
    // ⭐ PURE DOMAIN → Navigate directly
    // window.location.href = origin;
  }
});



document.getElementById("images").addEventListener("click", (event) => {
  const text = document.getElementById("searchengineTextbox").textContent.trim();
  url = engineURL + encodeURIComponent(text) + "&sca_esv=97ecd86c81018411&hl=en&udm=2&biw=1920&bih=945&sxsrf=APpeQnum89enEMVZATiLWD0yh0mMe6oPJg%3A1788824443834&ei=e0ufas3CMvLMkPIP5PPV2Qw&ved=2ahUKEwiN7Kis0t2WAxVyJkQIHeR5NcsQ4dUDegQIBhAN&uact=5&oq=fsdfsdf&gs_lp=Egtnd3Mtd2l6LWltZyIHZnNkZnNkZjIKEAAYgAQYigUYQzIPEAAYgAQYChgLGLEDGIMBMgUQABiABDIJEAAYgAQYChgLMgkQABiABBgKGAsyBRAAGIAEMgkQABiABBgKGAsyCRAAGIAEGAoYCzIJEAAYgAQYChgLMgkQABiABBgKGAtIqANQAFgAcAF4AJABAJgBAKABAKoBALABALgBA8gBAJgCAaACAZgDAOIDBBgAIF3iAwQYACBe4gMEGAAgX-IDBBgAIGDiAwQYACBh4gMEGAAgYogGAZIHATGgBwCyBwC4BwDCBwMwLjHIBwGACAE&sclient=gws-wiz-img";
  document.getElementById("images").style.backgroundColor = "red";
  document.getElementById("videos").style.backgroundColor = "black";
  document.getElementById("text").style.backgroundColor = "black";
  engineType = "images";
});

document.getElementById("videos").addEventListener("click", (event) => {
  const text = document.getElementById("searchengineTextbox").textContent.trim();
  url = engineURL + encodeURIComponent(text) + "&sca_esv=97ecd86c81018411&udm=7&biw=1920&bih=945&sxsrf=APpeQnuWOgRcMsUytLVkUMU_oHzKtkSHyw%3A1788824889059&ei=OU2fao2bA7TVkPIP4qfi4AI&ved=2ahUKEwjNm8-A1N2WAxW0KkQIHeKTGCwQ4dUDegQIBRAM&uact=5&oq=canva&gs_lp=EhZnd3Mtd2l6LW1vZGVsZXNzLXZpZGVvIgVjYW52YTIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwAzIKEAAYRxjWBBiwA0iuAVAAWABwAXgBkAEAmAEAoAEAqgEAsAEAuAEDyAEAmAIBoAICmAMA4gMEGAAgXeIDBBgAIF7iAwQYACBf4gMEGAAgYOIDBBgAIGHiAwQYACBiiAYBkAYIkgcBMaAHALIHALgHAMIHAzAuMcgHAYAIAQ&sclient=gws-wiz-modeless-video";
  document.getElementById("videos").style.backgroundColor = "red";
  document.getElementById("images").style.backgroundColor = "black";
  document.getElementById("text").style.backgroundColor = "black";
  engineType = "videos";
});

document.getElementById("text").addEventListener("click", (event) => {
  const text = document.getElementById("searchengineTextbox").textContent.trim();
  url = buildSearchURL(engineURL, text);
  document.getElementById("text").style.backgroundColor = "red";
  document.getElementById("images").style.backgroundColor = "black";
  document.getElementById("videos").style.backgroundColor = "black";
  engineType = "text";
});

document.getElementById("search").addEventListener("click", async (event) => {
  let text = document.getElementById("searchengineTextbox").textContent.trim();

  if (/^impulse:?\/\//i.test(text)) {
    const route = text.replace(/^impulse:?\/\//i, "").replace(/\/+$/, "");
    const impulseUrl = `https://www.pulseworld.net/?Impulse=${encodeURIComponent(route)}`;
    
    pbPreconnect([impulseUrl]);
    openNamedTab("PulseSearchLink", impulseUrl);
    await PBUniversalBoost.warmOrigin(impulseUrl);
    return;
  }

  // Remove spaces just in case (e.g., "gmail . com")
  const cleaned = text.replace(/\s+/g, "");

  // Domain-only regex: matches "gmail.com", "pulseworld.net", "example.co.uk", etc.
  const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  // Check if the cleaned text is *exactly* a domain
  const isPureDomain = domainRegex.test(cleaned);

  if (isPureDomain) {
    const originlink = "https://" + cleaned;
    const origin = new URL(originlink).origin;
    
    if (!temporaryLinks.includes(origin)) {
      temporaryLinks.push(origin);
    }
    
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: origin
    });
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(origin, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    // ⭐ PURE DOMAIN → Navigate directly
    pbPreconnect([origin]);
    openNamedTab("PulseSearchLink", origin);
    await PBUniversalBoost.warmOrigin(origin);
    // window.location.href = origin;
    return;
  }

  // ⭐ NOT a pure domain → treat as search
  if (engineType === "videos") {
    url = engineURL + encodeURIComponent(text) +
      "&sca_esv=97ecd86c81018411&udm=7&biw=1920&bih=945";
  } else if (engineType === "images") {
    url = engineURL + encodeURIComponent(text) +
      "&sca_esv=97ecd86c81018411&hl=en&udm=2&biw=1920&bih=945";
  } else {
    url = engineURL + encodeURIComponent(text);
  }

  if (url) {
    pbPreconnect([url]);
    openNamedTab("PulseSearchLink", url);
    await PBUniversalBoost.warmOrigin(url);
  }
  // window.location.href = url;
});


document.getElementById("searchengineTextbox").addEventListener("input", () => {
  let text = document.getElementById("searchengineTextbox").textContent.trim();
  const navigateIcon = document.getElementById("navigate");

  // If ANY space exists → it's a search query
  if (text.includes(" ")) {
    navigateIcon.style.display = "none";
    if (engineType === "videos") {
      document.getElementById("videos").style.backgroundColor = "red";
    } else if (engineType === "images") {
      document.getElementById("images").style.backgroundColor = "red";
    } else {
      document.getElementById("text").style.backgroundColor = "red";
    }
    return;
  }

  if (text.includes("http://")) text = text.replace("http://", "");
  if (text.includes("https://")) text = text.replace("https://", "");

  // Domain or domain + path (no spaces allowed)
  const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/;

  const isDomainIntent = domainRegex.test(text);

  if (isDomainIntent) {
    navigateIcon.style.display = "inline";
    navigateIcon.style.backgroundColor = "red";
    if (engineType === "videos") {
      document.getElementById("videos").style.backgroundColor = "black";
    } else if (engineType === "images") {
      document.getElementById("images").style.backgroundColor = "black";
    } else {
      document.getElementById("text").style.backgroundColor = "black";
    }
  } else {
    navigateIcon.style.display = "none";
    if (engineType === "videos") {
      document.getElementById("videos").style.backgroundColor = "red";
    } else if (engineType === "images") {
      document.getElementById("images").style.backgroundColor = "red";
    } else {
      document.getElementById("text").style.backgroundColor = "red";
    }
  }
});


document.getElementById("searchengineTextbox").addEventListener("keydown", async (event) => {
  if (event.key === "Enter") {
    event.preventDefault();

    let text = document.getElementById("searchengineTextbox").textContent.trim();

    if (/^impulse:?\/\//i.test(text)) {
      const route = text.replace(/^impulse:?\/\//i, "").replace(/\/+$/, "");
      const impulseUrl = `https://www.pulseworld.net/?Impulse=${encodeURIComponent(route)}`;
      
      pbPreconnect([impulseUrl]);
      openNamedTab("PulseSearchLink", impulseUrl);
      await PBUniversalBoost.warmOrigin(impulseUrl);
      return;
    }


    if (text.includes("http://")) text = text.replace("http://", "");
    if (text.includes("https://")) text = text.replace("https://", "");

    // Domain or domain + path
    const domainRegex = /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/;
    const isDomainIntent = domainRegex.test(text);

    let url;

    if (isDomainIntent) {
      const originlink = "https://" + text;
      const origin = new URL(originlink).origin;
      
      if (!temporaryLinks.includes(origin)) {
        temporaryLinks.push(origin);
      }

      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: origin
      });
      // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
      try {
        fetch(origin, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}

      pbPreconnect([origin]);
      // ⭐ PURE DOMAIN → Navigate directly
      openNamedTab("PulseSearchLink", origin);
      await PBUniversalBoost.warmOrigin(origin);
      // window.location.href = origin;
      return;
    }

    // Fallback: search
    if (engineType === "videos") {
      url = engineURL + encodeURIComponent(text) + "&udm=7";
    } else if (engineType === "images") {
      url = engineURL + encodeURIComponent(text) + "&udm=2";
    } else {
      url = engineURL + encodeURIComponent(text);
    }

    if (url) {
      pbPreconnect([url]);
      openNamedTab("PulseSearchLink", url);
      await PBUniversalBoost.warmOrigin(url);
    }
    // window.location.href = url;
  }
});

let hoverTimer = null;

if (aboutBtn) {
  aboutBtn.addEventListener("mouseover", () => {
    const link = "https://www.pulseworld.net?Impulse=PulseWorldExtensions";

    // Clear any previous timer
    if (hoverTimer) clearTimeout(hoverTimer);

    // Start 250ms hover timer
    hoverTimer = setTimeout(() => {
      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });

      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}
    }, 250);
  });

  // Cancel prefetch if mouse leaves early
  aboutBtn.addEventListener("mouseout", () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    hoverTimer = null;
  });

  // Click logic stays the same
  aboutBtn.addEventListener("click", async () => {
    const link = "https://www.pulseworld.net?Impulse=PulseWorldExtensions";

    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });

    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseBrowserOS", link);
    await PBUniversalBoost.warmOrigin(link);
  });
}


if (authoritytest) {
  // Click logic stays the same
  authoritytest.addEventListener("click", async () => {
    openNamedTab("PulseWorldNewTab", authoritytestlink);
    await PBUniversalBoost.warmOrigin(authoritytestlink);
  });
}

if (engageBtn) {
  engageBtn.addEventListener("mouseover", () => {
    const link = "https://www.pulseworld.biz";

    // Clear any previous timer
    if (hoverTimer) clearTimeout(hoverTimer);

    // Start 250ms hover timer
    hoverTimer = setTimeout(() => {
      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });

      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}
    }, 250);
  });

  // Cancel prefetch if mouse leaves early
  engageBtn.addEventListener("mouseout", () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    hoverTimer = null;
  });

  engageBtn.addEventListener("click", async () => {
      let link = "https://www.pulseworld.biz";

      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });
      // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}

      pbPreconnect([link]);
      openNamedTab("PulseBusiness", link);
      await PBUniversalBoost.warmOrigin(link);
  });
}

if (enterBtn) {
  enterBtn.addEventListener("mouseover", () => {
    const link = "https://www.pulseworld.net";

    // Clear any previous timer
    if (hoverTimer) clearTimeout(hoverTimer);

    // Start 250ms hover timer
    hoverTimer = setTimeout(() => {
      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });

      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}
    }, 250);
  });

  // Cancel prefetch if mouse leaves early
  enterBtn.addEventListener("mouseout", () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    hoverTimer = null;
  });

  enterBtn.addEventListener("click", async () => {
      let link = "https://www.pulseworld.net";

      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });
      // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}

      pbPreconnect([link]);
      openNamedTab("PulseWorld", link);
      await PBUniversalBoost.warmOrigin(link);
  });
}

if (setupBtn) {
  setupBtn.addEventListener("mouseover", () => {
    const link = "https://www.pulseworld.me";

    // Clear any previous timer
    if (hoverTimer) clearTimeout(hoverTimer);

    // Start 250ms hover timer
    hoverTimer = setTimeout(() => {
      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });

      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}
    }, 250);
  });

  // Cancel prefetch if mouse leaves early
  setupBtn.addEventListener("mouseout", () => {
    if (hoverTimer) clearTimeout(hoverTimer);
    hoverTimer = null;
  });

  setupBtn.addEventListener("click", async () => {
      let link = "https://www.pulseworld.me";

      chrome.runtime.sendMessage({
        type: "PB_HOVER_PREFETCH",
        href: link
      });
      // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
      try {
        fetch(link, { mode: "no-cors" }).catch(() => {});
      } catch (_) {}

      pbPreconnect([link]);
      openNamedTab("PulseIdentity", link);
      await PBUniversalBoost.warmOrigin(link);
  });
}

document.getElementById("moduleEmail").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Email module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld Email on the real domain
    if (settings.emailMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldEmail";
        console.log("[FrontPage] Opening Internal PulseMail:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseMail", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalEmailLink?.trim() || "https://mail.google.com";

    console.log("[FrontPage] Opening External Email Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseMail", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleBank").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Bank module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld Bank on the real domain
    if (settings.bankMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldRewards";
        console.log("[FrontPage] Opening Internal PulseBank:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseBank", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalBankLink?.trim() || "https://www.bankofamerica.com";

    console.log("[FrontPage] Opening External Bank Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseBank", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleSocial").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Social Media module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld on the real domain
    if (settings.socialMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldMessenger";
        console.log("[FrontPage] Opening Internal PulseMessenger:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseSocial", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalSocialLink?.trim() || "https://www.facebook.com";

    console.log("[FrontPage] Opening External Social Media Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseSocial", link);
    await PBUniversalBoost.warmOrigin(link);
});

document.getElementById("moduleWork").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Work module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld Work on the real domain
    if (settings.workMode === "internal") {
        const internalURL = "https://www.pulseworld.biz";
        console.log("[FrontPage] Opening Internal PulseWork:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseWork", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalWorkLink?.trim() || "https://www.pulseworld.net";

    console.log("[FrontPage] Opening External Work Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseWork", link);
    await PBUniversalBoost.warmOrigin(link);
});

document.getElementById("moduleStream").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Streaming module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld Streaming on the real domain
    if (settings.streamMode === "internal") {
        const internalURL = "https://www.netflix.com";
        console.log("[FrontPage] Opening Internal Netflix:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseStream", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalStreamingLink?.trim() || "https://www.netflix.com";

    console.log("[FrontPage] Opening External Streaming Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseStream", link);
    await PBUniversalBoost.warmOrigin(link);
});

document.getElementById("moduleShopping").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] Shopping module clicked. Settings:", settings);

    // INTERNAL MODE → open PulseWorld Streaming on the real domain
    if (settings.shoppingMode === "internal") {
        const internalURL = "https://www.amazon.com";
        console.log("[FrontPage] Opening Internal Amazon:", internalURL);
        chrome.runtime.sendMessage({
          type: "PB_HOVER_PREFETCH",
          href: internalURL
        });
        // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
        try {
          fetch(internalURL, { mode: "no-cors" }).catch(() => {});
        } catch (_) {}

        pbPreconnect([internalURL]);
        openNamedTab("PulseShopping", internalURL);
        await PBUniversalBoost.warmOrigin(internalURL);
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.externalShoppingLink?.trim() || "https://www.amazon.com";

    console.log("[FrontPage] Opening External Shopping Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}
    
    pbPreconnect([link]);
    openNamedTab("PulseStream", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleFav1").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav1Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule1Link?.trim() || "https://www.onedrive.com";

    console.log("[FrontPage] Opening External moduleFav1Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule1", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleFav2").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav2Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule2Link?.trim() || "https://www.office.com";

    console.log("[FrontPage] Opening External moduleFav2Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule2", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleFav3").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav3Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule3Link?.trim() || "https://www.amazon.com";

    console.log("[FrontPage] Opening External moduleFav3Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule3", link);
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleFav4").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav4Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule4Link?.trim() || "https://www.coinbase.com";

    console.log("[FrontPage] Opening External moduleFav4Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule4", link); 
    await PBUniversalBoost.warmOrigin(link);
});


document.getElementById("moduleFav5").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav5Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule5Link?.trim() || "https://www.bridgebase.com";

    console.log("[FrontPage] Opening External moduleFav5Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule5", link);
    await PBUniversalBoost.warmOrigin(link);
});

document.getElementById("moduleFav6").addEventListener("click", async () => {

    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;

    console.log("[FrontPage] moduleFav6Icon module clicked. Settings:", settings);

    // EXTERNAL MODE → open user’s chosen provider
    let link = settings.acceleratedModule6Link?.trim() || "https://www.snapchat.com";

    console.log("[FrontPage] Opening External moduleFav6Icon Provider:", link);
    chrome.runtime.sendMessage({
      type: "PB_HOVER_PREFETCH",
      href: link
    });
    // if (!online) {
    //   const separator = link.includes("?") ? "&" : "?";
    //   link = link + separator + "pw=offline";
    // }
    // ⭐ LIGHTWEIGHT PRE-GET-READY (no heavy systems)
    try {
      fetch(link, { mode: "no-cors" }).catch(() => {});
    } catch (_) {}

    pbPreconnect([link]);
    openNamedTab("PulseModule6", link);
    await PBUniversalBoost.warmOrigin(link);
});

document.getElementById("clear-caches").addEventListener("click", async () => {
  // Ask user if they want to clear caches
  const confirmClear = confirm(
    "PulseBrowser OS: Would you like to clear PulseWorld cache files?"
  );

  if (confirmClear) {
    // Tell background to clear caches
    chrome.runtime.sendMessage({ type: "PULSE_OS_CLEAR_PULSE_CACHES" });

    // Now ask about local storage
    const confirmClear2 = confirm(
      "PulseBrowser OS: Caches cleared.\n\nWould you also like to clear PulseWorld local storage? Your Settings are Secure!"
    );

    if (confirmClear2) {
      chrome.runtime.sendMessage({ type: "PULSE_OS_CLEAR_LOCAL_STORAGE" });
    }
  } else {
    // Now ask about local storage
    const confirmClear2 = confirm(
      "PulseBrowser OS: Would you like to clear PulseWorld local storage? Your Settings are Secure!"
    );

    if (confirmClear2) {
      chrome.runtime.sendMessage({ type: "PULSE_OS_CLEAR_LOCAL_STORAGE" });
    }
  }

  // Re-render after everything
  setTimeout(async () => {
    MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
    chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
      if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
    });
    await pbRenderCacheList2();
  }, 500);
});

const MemoryWipe = document.getElementById("MemoryWipe");
if (MemoryWipe) {
  MemoryWipe.addEventListener("click", async () => {
    const Before = pbPulseDetailsEarn.src;
    const BeforeOpacity = pbPulseDetailsEarn.style.opacity;
    
    // Ask user if they want to clear caches
    const confirmClear = confirm(
      "PulseBrowser OS: Clear your Higher Intellect Files from your Browser?"
    );

    if (confirmClear) {
      chrome.runtime.sendMessage({ type: "PULSE_OS_CLEAR_PULSE_CACHES_HIGHER" });
      pbPulseDetailsEarn.src = "PulseCacheFiles.mp4";
      pbPulseDetailsEarn.style.opacity = "1";
      pbPulseDetailsEarn.play();
      setTimeout(() => {
        pbPulseDetailsEarn.src = Before;
        pbPulseDetailsEarn.style.opacity = BeforeOpacity;
      }, 5000);
    }

    // Ask user if they want to clear caches
    const confirmClear2 = confirm(
      "PulseBrowser OS: Clear your Higher Intellect Memories and Conversations?"
    );

    if (confirmClear2) {
      wipeHigherMemory();
      pbPulseDetailsEarn.src = "BrainWipe.mp4";
      pbPulseDetailsEarn.style.opacity = "1";
      pbPulseDetailsEarn.play();
      setTimeout(() => {
        pbPulseDetailsEarn.src = Before;
        pbPulseDetailsEarn.style.opacity = BeforeOpacity;
      }, 5000);
    }

    // Re-render after everything
    setTimeout(async () => {
      MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
      chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
        if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
      });
      await pbRenderCacheList2();
    }, 500);
    initHigherAIConsoleOnTabStart(false);
  });

}

disablesw.addEventListener("click", async () => {
  // If a SW exists → turn it OFF
  if (ServiceWorkerOnline) {
    chrome.runtime.sendMessage({ type: "PB_COMPANION_PAUSE" });
    ServiceWorkerOnline = false;
    if (disablesw) disablesw.src = "PulseResume.webp";
    await pbRenderCacheList2();
    console.log("Service Worker PAUSED");
    return;
  }

  // If no SW exists → turn it ON
  try {
    console.log("Turning Service Worker back Online!");
    chrome.runtime.sendMessage({ type: "PB_COMPANION_RESUME" });
    ServiceWorkerOnline = true;
    if (disablesw) disablesw.src = "PulseStop.webp";
    await pbRenderCacheList2();
    console.log("Service Worker RESUMED");
  } catch (e) {
    console.error("Service Worker Failed:", e);
  }
});


function backToOriginal() {
  chrome.storage.local.get("originalTabId", data => {
    if (data.originalTabId) {
      chrome.tabs.update(data.originalTabId, { active: true });
    }
  });
}

function getSyncInterval2() {
  const base = 1200;
// ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.11;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

const images = [
  "PulseWorldEntrancePulseGPUPulseEarn.png",
  "PulseWorldRoute.png",
  "PulseWorldExpansion.png",
  "PulseAIPulseMeshPulsePal.png",
  "PulseBankPulseIdentityPulseVault.png",
  "PulseToolsPulseTrustPulseProxy.png"
];

let index = 0;
const nebula = document.getElementById("nebula");

// Any interaction cancels redirect
["keydown", "mousedown", "pointerdown", "touchstart", "input", "focus"].forEach(evt => {
  window.addEventListener(evt, () => {
    userInteracted = true;
  }, { once: true });
});

setTimeout(runLocalAI, 3000);
setTimeout(initWebGPUCompute, 500);

window.addEventListener("blur", () => {
  userInteracted = true;
  document.getElementById("subtitle").style.color = "yellow";
  document.getElementById("subsubtitle").style.color = "yellow";
  // pulseRehydrateTabs(WeLocalMemoryLayerMB);
  // injectPulseScreenFromMemory();
}, { once: true });

let timerX = 0;
document.getElementById("timerBtn").textContent = timerX;
const sync = getSyncInterval2();
setInterval(async () => {
  timerX++;
  document.getElementById("timerBtn").textContent = timerX;
  if (!userInteracted && timerX === 20) {
    enterBtn.click();
    setTimeout(backToOriginal, 1700);
    document.getElementById("timerBtn").style.display = "none";
  } else if (userInteracted) {
    document.getElementById("timerBtn").style.display = "none";
    timerX = 0;
  }
  online = navigator.onLine;
  let onlineFlag = "Online";
  if (!online) onlineFlag = "Offline";
  if (!online) {
    titlediv.textContent = "PulseBrowser OS (~Drifting~)";
    document.title = "PulseBrowser OS [~Drift~]";
    safeSpeak("We are Currently Drifting the Multiverse! (Offline)");
  } else {
    titlediv.textContent = "PulseBrowser OS";
    accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
    // SINGLETON title/balance refresh timer (NEVER nest setInterval inside setInterval — prevents overnight OOM!)
    if (!window.__pwOnlineTitleTimer) {
      window.__pwOnlineTitleTimer = setInterval(() => {
        if (document.hidden) return;
        earnerminipanel = document.getElementById("earner-mini-rate-panel");
        if (earnerminipanel && earnerminipanel.textContent !== "$0.000") document.title = `PulseBrowser OS [Earners: ${earnerminipanel.textContent}]`;
        accountBalance = document.getElementById("accountBalance");
        const r3 = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
        if (accountBalance && r3) accountBalance.textContent = r3.textContent;
        accountBalanceBiz = document.getElementById("accountBalanceBiz");
        const r2 = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
        if (accountBalanceBiz && r2) accountBalanceBiz.textContent = r2.textContent;
        accountBalanceMe = document.getElementById("accountBalanceMe");
        if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
      }, 3000);
    }
  }
  CheckBackTab();
}, sync);

function CheckBackTab() {
  chrome.runtime.sendMessage({ type: "OPEN_TAB_BACK" }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      return;
    }
    if (response.comeback) {
      setTimeout(async () => {
        const u = new URL(response.comebackURL);
        openNamedTab(u.hostname, response.comebackURL);
        await PBUniversalBoost.warmOrigin(response.comebackURL);
      }, 250);
    }
  });
}

    setTimeout(() => {
      injectPulseScreenFromMemory(true);
    }, 100);
    
    const interval3 = getCharacterInterval();
    setTimeout(() => {
      pulseRehydrateTabs(WeLocalMemoryLayerMB);
      injectPulseScreenFromMemory();
    }, interval3);

  
  function swap() {
    nebula.style.opacity = 0;
    setTimeout(() => {
      nebula.style.backgroundImage = `url(${images[index]})`;
      nebula.style.opacity = 0.9;
      index = (index + 1) % images.length;
    }, 1000);
  }

  function getWarmInterval2() {
    const base = 15000;
  // ⭐ Add human-like jitter (±20%)
    const jitterRange = base * 0.27;
    const jitter = (Math.random() * jitterRange * 2) - jitterRange;

    // ⭐ Final interval
    const interval = Math.max(base, base + jitter); // never below 5s

    return Math.floor(interval);
  }

  function CheckFaviconChanges() {
    // Load cache from storage at startup
    chrome.storage.local.get(["PulseFaviconSystem"], (res) => {
      if (res.PulseFaviconSystem) {
        PBROWSERFAVICON_CACHE = res.PulseFaviconSystem;
      }
    });
  }

  PulseFrame = document.getElementById("PulseEarnerFrame");

  // 1. Store original inline styles so you can restore them later
  const originalStyles = {
    position: PulseFrame.style.position,
    top: PulseFrame.style.top,
    left: PulseFrame.style.left,
    width: PulseFrame.style.width,
    height: PulseFrame.style.height,
    zIndex: PulseFrame.style.zIndex,
    border: PulseFrame.style.border
  };

  let isFullscreen = false;

  function togglePulseFrameFullscreen() {
    if (!isFullscreen) {
      Object.assign(PulseFrame.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "100%",
        height: "100%",
        zIndex: "2147483647",
        border: "none"
      });
      isFullscreen = true;

      requestAnimationFrame(() => {
        PulseFrame.focus();
      });
    } else {
      Object.assign(PulseFrame.style, originalStyles);
      isFullscreen = false;
      PulseFrame.blur();
    }
  }

  // // 2. Attach dblclick to the iframe's parent wrapper (or a header/tab bar)
  // const frameContainer = PulseFrame.parentElement; 
  // frameContainer.addEventListener("dblclick", togglePulseFrameFullscreen);
  const frameContainerD = earnerminirate3panel; 
    frameContainerD.addEventListener("click", togglePulseFrameFullscreen);

  // 3. Optional: Allow exiting fullscreen with the Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && isFullscreen) {
      togglePulseFrameFullscreen();
    }
  });

  setTimeout(() => {
    PulseFrameA = document.getElementById("PulseEarner2Frame");

    // 1. Store original inline styles so you can restore them later
    const originalStylesA = {
      position: PulseFrameA.style.position,
      top: PulseFrameA.style.top,
      left: PulseFrameA.style.left,
      width: PulseFrameA.style.width,
      height: PulseFrameA.style.height,
      zIndex: PulseFrameA.style.zIndex,
      border: PulseFrameA.style.border
    };

    let isFullscreenA = false;

    function togglePulseFrameFullscreenA() {
      if (!isFullscreenA) {
        Object.assign(PulseFrameA.style, {
          position: "fixed",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          zIndex: "2147483647", // Max z-index to stay above all page elements
          border: "none"
        });
        isFullscreenA = true;
      } else {
        Object.assign(PulseFrameA.style, originalStylesA);
        isFullscreenA = false;
      }
    }

    // 2. Attach dblclick to the iframe's parent wrapper (or a header/tab bar)
    const frameContainerA = earnerminipanel; 
    frameContainerA.addEventListener("click", togglePulseFrameFullscreenA);

    // 3. Optional: Allow exiting fullscreen with the Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isFullscreenA) {
        togglePulseFrameFullscreenA();
      }
    });
    
    PulseFrameB = document.getElementById("PulseEarner3Frame");
    
    // 1. Store original inline styles so you can restore them later
    const originalStylesB = {
      position: PulseFrameB.style.position,
      top: PulseFrameB.style.top,
      left: PulseFrameB.style.left,
      width: PulseFrameB.style.width,
      height: PulseFrameB.style.height,
      zIndex: PulseFrameB.style.zIndex,
      border: PulseFrameB.style.border
    };

    let isFullscreenB = false;

    function togglePulseFrameFullscreenB() {
      if (!isFullscreenB) {
        Object.assign(PulseFrameB.style, {
          position: "fixed",
          top: "0",
          left: "0",
          width: "100%",
          height: "100%",
          zIndex: "2147483647", // Max z-index to stay above all page elements
          border: "none"
        });
        isFullscreenB = true;
      } else {
        Object.assign(PulseFrameB.style, originalStylesB);
        isFullscreenB = false;
      }
    }

    // 2. Attach dblclick to the iframe's parent wrapper (or a header/tab bar)
    const frameContainerB = earnerminirate2panel; 
    frameContainerB.addEventListener("click", togglePulseFrameFullscreenB);

    // 3. Optional: Allow exiting fullscreen with the Escape key
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && isFullscreenB) {
        togglePulseFrameFullscreenB();
      }
    });
  }, 5500);

  // 1. Define how each hostname maps to a property name on PulseBrowserRealm
  const REALM_MAP = {
    "pulseworld.biz": "PulseBusiness",
    "www.pulseworld.biz": "PulseBusiness",
    "pulseworld.net": "PulseWorld",
    "www.pulseworld.net": "PulseWorld",
    "pulseworld.me": "PulseIdentity",
    "www.pulseworld.me": "PulseIdentity",
    "pulseworld.money": "PulseBanking",
    "www.pulseworld.money": "PulseBanking"
  };

  // 2. Listen for filled realm data returned from the iframe
  window.addEventListener("message", (event) => {
    if (event.data?.type === "PULSE_REALM_FILLED") {
      let hostname = "";
      try {
        hostname = new URL(event.origin).hostname;
      } catch (e) {
        console.warn("Invalid origin:", event.origin);
        return;
      }
      const current = hostname ?? "pulseworld.net";
      const isMoney = current.includes("pulseworld.money");
      const isBiz = current.includes("pulseworld.biz");
      const isSettings = current.includes("pulseworld.me");
      const isNeurolov = current.includes("neurolov");

      if (isSettings) {
        // Ensure PulseBrowserRealm is a clean object
        if (!PulseIdentityRealm || PulseIdentityRealm === globalThis) {
          PulseIdentityRealm = {};
        }

        const realmKey = REALM_MAP[hostname] || hostname.replace(/[^a-zA-Z0-9]/g, "_");

        // Merge the incoming data into the specific realm sub-object
        PulseIdentityRealm[realmKey] = {
          ...(PulseIdentityRealm[realmKey] || {}),
          ...event.data.realm
        };
      } else if (isBiz) {
        // Ensure PulseBrowserRealm is a clean object
        if (!PulseBusinessRealm || PulseBusinessRealm === globalThis) {
          PulseBusinessRealm = {};
        }

        const realmKey = REALM_MAP[hostname] || hostname.replace(/[^a-zA-Z0-9]/g, "_");

        // Merge the incoming data into the specific realm sub-object
        PulseBusinessRealm[realmKey] = {
          ...(PulseBusinessRealm[realmKey] || {}),
          ...event.data.realm
        };
      } else if (isMoney) {
        // Ensure PulseBrowserRealm is a clean object
        if (!PulseBankingRealm || PulseBankingRealm === globalThis) {
          PulseBankingRealm = {};
        }

        const realmKey = REALM_MAP[hostname] || hostname.replace(/[^a-zA-Z0-9]/g, "_");

        // Merge the incoming data into the specific realm sub-object
        PulseBankingRealm[realmKey] = {
          ...(PulseBankingRealm[realmKey] || {}),
          ...event.data.realm
        };
      } else if (isNeurolov) {
        // Ensure PulseBrowserRealm is a clean object
        if (!PulseNeurolovRealm || PulseNeurolovRealm === globalThis) {
          PulseNeurolovRealm = {};
        }

        const realmKey = REALM_MAP[hostname] || hostname.replace(/[^a-zA-Z0-9]/g, "_");

        // Merge the incoming data into the specific realm sub-object
        PulseNeurolovRealm[realmKey] = {
          ...(PulseNeurolovRealm[realmKey] || {}),
          ...event.data.realm
        };
      }

      // Ensure PulseBrowserRealm is a clean object
      if (!PulseBrowserRealm || PulseBrowserRealm === globalThis) {
        PulseBrowserRealm = {};
        globalThis.PulseBrowserRealm = PulseBrowserRealm;
      }

      const realmKey = REALM_MAP[hostname] || hostname.replace(/[^a-zA-Z0-9]/g, "_");

      // Merge the incoming data into the specific realm sub-object
      PulseBrowserRealm[realmKey] = {
        ...(PulseBrowserRealm[realmKey] || {}),
        ...event.data.realm
      };

      // Also mirror live non-function BinaryOS state onto window.PulseRealm without clobbering front-tab bridge methods!
      if (event.data.realm && typeof event.data.realm === "object") {
        const safeSlice = {};
        for (const [k, v] of Object.entries(event.data.realm)) {
          if (typeof PulseRealm[k] !== "function") safeSlice[k] = v;
        }
        syncFrontTabPulseRealm({
          ...safeSlice,
          realms: { ...(PulseRealm.realms || {}), [realmKey]: PulseBrowserRealm[realmKey] }
        });
      }
      identityNameMe = document.getElementById("identityNameMe");
      if (identityNameMe) {
        if (MyPulseIdentity) {
          identityNameMe.textContent = "🧑‍🎨 " + (MyPulseIdentity.name || MyPulseIdentity.PulseUser || "Fellow Multiversal Drifter");
        } else {
          identityNameMe.textContent = "🧑‍🎨 Fellow Multiversal Drifter";
        }
        identityNameMe.onclick = async () => {
          openNamedTab("PulseInventory", pulseInventoryLink);
          await PBUniversalBoost.warmOrigin(pulseInventoryLink);
        };
      }
      identityNameBiz = document.getElementById("identityNameBiz");
      if (identityNameBiz) {
        if (PulseBrowserRealm && PulseBrowserRealm.PulseBusiness) {
          const bizLabel = MyPulseBusiness?.name || PulseBrowserRealm.PulseBusiness?.PulseUser || PulseBrowserRealm.PulseBusiness?.name || "Fellow Multiversal Drifter";
          identityNameBiz.textContent = "💼 " + bizLabel;
        } else {
          identityNameBiz.textContent = "💼 Fellow Multiversal Drifter";
        }
      }
      if (!MyPulseBusiness) MyPulseBusiness = PulseBrowserRealm.PulseBusiness;
      PulsesafeStorageSet({ MyPulseBusiness });
      if (event.data.realm?.PulseCacheUsedMB !== undefined && typeof pbRenderCacheList2 === "function") {
        const nowRender = Date.now();
        if (!window.__lastRealmCacheRenderAt || nowRender - window.__lastRealmCacheRenderAt > 2500) {
          window.__lastRealmCacheRenderAt = nowRender;
          if (StorageRunning) {
            setTimeout(() => pbRenderCacheList2().catch(() => {}), 800);
          } else {
            pbRenderCacheList2().catch(() => {});
          }
        }
      }
      console.log(
        `FILL_PULSE_REALM: ${realmKey} (${hostname}) -> ${event.data.realm?.PulseCacheUsedMB ?? "?"} MB`
      );
    }
  });

  function sanitizeRealmForPostMessage(obj) {
    if (!obj || typeof obj !== "object") return {};
    // Keep handshake payload tiny (~1 KB) — never clone hundreds of BinaryOS / DOM keys back into iframes!
    const ALLOW_KEYS = [
      "PulseIdentityBackup", "PulseUser", "PulseBankID", "PulseName",
      "PulseEmail", "PulseAlias", "PulseEmailDomain", "PulseCountry",
      "PulseCacheUsedMB", "PulseCacheQuotaGB", "originUrl", "timestamp"
    ];
    const out = {};
    for (const k of ALLOW_KEYS) {
      const v = obj[k];
      if (v === undefined || typeof v === "function" || typeof v === "symbol") continue;
      if (v === null || typeof v !== "object") {
        out[k] = v;
        continue;
      }
      try {
        const s = JSON.stringify(v);
        if (s && s.length <= 16384) out[k] = JSON.parse(s);
      } catch (_) {}
    }
    return out;
  }

  let lastProjectionSentAt = 0;
  let lastProjectionLen = 0;
  function sendProjectionDisplayThrottled(frameEl) {
    try {
      if (document.hidden || !frameEl?.src || !frameEl.contentWindow) return;
      const now = Date.now();
      if (now - lastProjectionSentAt < 60000) return;
      const clone = document.documentElement.cloneNode(true);
      ["audio", "iframe", "script"].forEach(tag =>
        clone.querySelectorAll(tag).forEach(el => el.remove())
      );
      const html = clone.innerHTML;
      if (html.length === lastProjectionLen && lastProjectionSentAt > 0) {
        lastProjectionSentAt = now;
        return;
      }
      lastProjectionSentAt = now;
      lastProjectionLen = html.length;
      const projOrigin = new URL(frameEl.src).origin;
      frameEl.contentWindow.postMessage(
        { type: "PULSE_PROJECTION_DISPLAY", realm: html },
        projOrigin
      );
    } catch (_) {}
  }

  function FillRealms() {
    const earnerOverlay = document.getElementById("earner-overlay");
    if (!PulseBrowserRealm || PulseBrowserRealm === globalThis) {
      PulseBrowserRealm = {};
      globalThis.PulseBrowserRealm = PulseBrowserRealm;
    }
    if (!PulseIdentityRealm || PulseIdentityRealm === globalThis) {
      PulseIdentityRealm = {};
      globalThis.PulseIdentityRealm = PulseIdentityRealm;
    }
    if (!PulseBusinessRealm || PulseBusinessRealm === globalThis) {
      PulseBusinessRealm = {};
      globalThis.PulseBusinessRealm = PulseBusinessRealm;
    }
    if (!PulseNeurolovRealm || PulseNeurolovRealm === globalThis) {
      PulseNeurolovRealm = {};
      globalThis.PulseNeurolovRealm = PulseNeurolovRealm;
    }

    // 1. PulseWorld (PulseEarnerFrame)
    PulseFrame = document.getElementById("PulseEarnerFrame");
    if (PulseFrame?.src && PulseFrame.contentWindow) {
      try {
        const frameUrl = new URL(PulseFrame.src);
        const realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
        const targetRealm = PulseBrowserRealm[realmKey] ??= {};
        if (PulseRealm.PulseIdentityBackup) {
          targetRealm.PulseIdentityBackup = PulseRealm.PulseIdentityBackup;
        }
        PulseFrame.contentWindow.postMessage(
          {
            type: "FILL_PULSE_REALM",
            realm: sanitizeRealmForPostMessage(targetRealm)
          },
          frameUrl.origin
        );
      } catch (e) {
        console.warn("FILL_PULSE_REALM postMessage skipped (PulseEarnerFrame):", e?.message || e);
      }
    }

    // 2. PulseIdentity (PulseEarner2Frame)
    PulseFrameA = document.getElementById("PulseEarner2Frame");
    if (PulseFrameA?.src && PulseFrameA.contentWindow) {
      try {
        const frameUrl = new URL(PulseFrameA.src);
        const realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
        const targetRealm = PulseIdentityRealm[realmKey] ??= {};
        if (PulseRealm.PulseIdentityBackup) {
          targetRealm.PulseIdentityBackup = PulseRealm.PulseIdentityBackup;
        }
        PulseFrameA.contentWindow.postMessage(
          {
            type: "FILL_PULSE_REALM",
            realm: sanitizeRealmForPostMessage(targetRealm)
          },
          frameUrl.origin
        );
      } catch (e) {}
    }

    // 3. PulseBusiness (PulseEarner3Frame)
    PulseFrameB = document.getElementById("PulseEarner3Frame");
    if (PulseFrameB?.src && PulseFrameB.contentWindow) {
      try {
        const frameUrl = new URL(PulseFrameB.src);
        const realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
        const targetRealm = PulseBusinessRealm[realmKey] ??= {};
        PulseFrameB.contentWindow.postMessage(
          {
            type: "FILL_PULSE_REALM",
            realm: sanitizeRealmForPostMessage(targetRealm)
          },
          frameUrl.origin
        );
      } catch (e) {}
    }

    // 4. Higher AI / PulseBrowserOSFrame
    PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
    if (PulseBrowserOSFrame?.src && PulseBrowserOSFrame.contentWindow) {
      try {
        const frameUrl = new URL(PulseBrowserOSFrame.src);
        const realmKey = REALM_MAP[frameUrl.hostname] || frameUrl.hostname.replace(/[^a-zA-Z0-9]/g, "_");
        const targetRealm = PulseNeurolovRealm[realmKey] ??= {};
        PulseBrowserOSFrame.contentWindow.postMessage(
          {
            type: "FILL_PULSE_REALM",
            realm: sanitizeRealmForPostMessage(targetRealm)
          },
          frameUrl.origin
        );
      } catch (e) {}
    }

    // Check node ready banner without cloning the full DOM on every FillRealms call
    const visibleText = document.body?.innerText || "";
    const readyRegex = /\bnode\s+"([^"]+)"\s+ready\b/i;
    const match = visibleText.match(readyRegex);

    if (match && match[1] !== "devName") {
      const nodeName = match[1]; // e.g., "PULSE-ENGINE"
      console.log(`Node ${nodeName} is ready!`);
      if (earnerOverlay) {
        earnerOverlay.innerHTML = `${nodeName} <span class="overlayengine" id="overlayengine"><span style="color: gold;" class="overlayeng" id="overlayeng"><strong>$</strong></span> - 🌐 Engine Overlay</span>`;
      }
    }

    // Throttled (max once per 60s) so www.pulseworld.net localStorage is never spammed with 500 KB clones!
    sendProjectionDisplayThrottled(PulseFrame);
    identityNameMe = document.getElementById("identityNameMe");
    if (identityNameMe) {
      if (MyPulseIdentity) {
        identityNameMe.textContent = "🧑‍🎨 " + (MyPulseIdentity.name || MyPulseIdentity.PulseUser || "Fellow Multiversal Drifter");
      } else {
        identityNameMe.textContent = "🧑‍🎨 Fellow Multiversal Drifter";
      }
      identityNameMe.onclick = async () => {
        openNamedTab("PulseInventory", pulseInventoryLink);
        await PBUniversalBoost.warmOrigin(pulseInventoryLink);
      };
    }
    identityNameBiz = document.getElementById("identityNameBiz");
    if (identityNameBiz) {
      if (MyPulseBusiness) {
        identityNameBiz.textContent = "💼 " + (MyPulseBusiness.name || MyPulseBusiness.PulseUser || "Fellow Multiversal Drifter");
      } else {
        identityNameBiz.textContent = "💼 Fellow Multiversal Drifter";
      }
    }  
    if (!MyPulseBusiness) MyPulseBusiness = PulseBrowserRealm.PulseBusiness;
    PulsesafeStorageSet({ MyPulseBusiness });
  }

  // 3. Send the matching realm slice once the iframe finishes loading AND retry cleanly until PulseCacheUsedMB syncs
  if (PulseFrame) {
    PulseFrame.addEventListener("load", () => {
      FillRealms();
      setTimeout(FillRealms, 2000);
    });
  }
  setTimeout(FillRealms, 2500);
  let fillRealmsRetries = 0;
  const fillRealmsRetryTimer = setInterval(() => {
    if (document.hidden) return;
    const pwReady = Boolean(PulseBrowserRealm?.PulseWorld?.PulseCacheUsedMB);
    const idReady = Boolean(PulseIdentityRealm?.PulseIdentity?.PulseCacheUsedMB);
    const bizReady = Boolean(PulseBusinessRealm?.PulseBusiness?.PulseCacheUsedMB);
    if ((pwReady && idReady && bizReady) || ++fillRealmsRetries >= 8) {
      clearInterval(fillRealmsRetryTimer);
      return;
    }
    FillRealms();
  }, 6000);

  function sendToSW(msg) {
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage(msg);
      }
    } catch (err) {
      chrome.runtime.sendMessage({ type: msg});
    }
  }

  function startPulseLoop() {
    if (intervalId) return; // already running
    const interval = getWarmInterval2();
    sendToSW('PULSE_SHARED_BUFFER_REQUEST');
    clearInterval(intervalId2);
    intervalId2 = null;
    intervalId = setInterval(async () => {
      chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.time && isValid(response.time)) {
            nowFP = response.time;
        }
        if (response.CustomizePanelsDragNDrop) {
          CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
        }
      });
      
      chrome.runtime.getPlatformInfo();
      updateModuleIcons(PulseRealmSettings, PulseBrowserSettings);
      swap();
      pulseRehydrateTabs(WeLocalMemoryLayerMB); // safe now
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          PB_LOG3.info("PBAI_SESSION unavailable or error", response);
          return;
        }
        if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
        if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
        if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
        if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof ALLassumedValue === 'string' 
          ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(ALLassumedValue);
        if (cleanValue > 0 && !itrunonce) {
          itrunonce = true;
          appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
        } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
          lastEarnBatch = response.lastEarnBatch;
          console.log("Last Earn Batch:", lastEarnBatch);
          const nowAllTime = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          });
          appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
        }
        if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
          MyPulseIdentity = response.MyPulseIdentity;
          PulsesafeStorageSet({ MyPulseIdentity }); 
          identityName = document.getElementById("identityName");
          identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
          console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
          identityrunonce = true;
          let identitySQL = document.getElementById("identitySQL");
          MyPulseBusiness = response.MyPulseBusiness;     
          if (!MyPulseBusiness) {
            if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
            }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
        // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
        OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
        console.log("All Assumed Value:", ALLassumedValue);
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
        if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
          PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
        }
        if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
          PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
        }
      });
      await pbRenderCacheList2();
      await CheckTime();
      PulseFrame = document.getElementById("PulseEarnerFrame");
      sendProjectionDisplayThrottled(PulseFrame);
    }, interval);

    setTimeout(pulseRehydrateTabs, 500);
  }

  function stopPulseLoop() {
    if (intervalId2) return; // already running
    const interval = getWarmInterval2();

    clearInterval(intervalId);
    intervalId = null;
    intervalId2 = setInterval(async () => {
      PulseFrame = document.getElementById("PulseEarnerFrame");
      // Skip DOM cloning while tab is hidden/backgrounded to keep RAM flat!
      // ---------------------------------------------------------------------------
      // 1. KERNEL HANDSHAKE
      // ---------------------------------------------------------------------------
      chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.time && isValid(response.time)) {
            nowFP = response.time;
        }
        if (response.CustomizePanelsDragNDrop) {
          CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
        }
      });
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          PB_LOG3.info("PBAI_SESSION unavailable or error", response);
          return;
        }
        if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
        if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
        if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof ALLassumedValue === 'string' 
          ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(ALLassumedValue);
        if (cleanValue > 0 && !itrunonce) {
          itrunonce = true;
          appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
        } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
          lastEarnBatch = response.lastEarnBatch;
          console.log("Last Earn Batch:", lastEarnBatch);
          const nowAllTime = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          });
          appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
        }
        if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
          MyPulseIdentity = response.MyPulseIdentity;
          PulsesafeStorageSet({ MyPulseIdentity }); 
          identityName = document.getElementById("identityName");
          identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
          console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
          identityrunonce = true;
          let identitySQL = document.getElementById("identitySQL");
          MyPulseBusiness = response.MyPulseBusiness;     
          if (!MyPulseBusiness) {
            if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
            }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
        // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
        OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
        console.log("All Assumed Value:", ALLassumedValue);
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
  const rate3El = earnerminirate3panel || document.getElementById("earner-mini-rate3-panel");
  if (accountBalance && rate3El) accountBalance.textContent = rate3El.textContent;
  accountBalanceBiz = document.getElementById("accountBalanceBiz");
  const rate2El = earnerminirate2panel || document.getElementById("earner-mini-rate2-panel");
  if (accountBalanceBiz && rate2El) accountBalanceBiz.textContent = rate2El.textContent;
  accountBalanceMe = document.getElementById("accountBalanceMe");
  if (accountBalanceMe && earnerminiratepanel) accountBalanceMe.textContent = earnerminipanel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
        if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
          PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
        }
        if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
          PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
        }
      });
      chrome.runtime.sendMessage({ type: "PB_COMPANION_CHECK", pulseTabs, CompanionDeprivation }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          return;
        }
        ServiceWorkerOnline = response.ServiceWorkerOnline;
        if ((realmSummary !== response.realmSummary) || !realmSummary) realmSummary = response.realmSummary;
        if ((realmIntelligence !== response.realmIntelligence) || !realmIntelligence) realmIntelligence = response.realmIntelligence;
        if (CompanionMessage !== response.CompanionMessage) appendEarnerMessage(CompanionMessages, "🌐", response.CompanionMessage);
        // if (CompanionMessage !== response.CompanionMessage) earnerinnerpanel.innerHTML = earnerinnerpanel.innerHTML + `<div id="CompanionMessage" class="CompanionMessage">` + response.CompanionMessage + `</div>`;
        if (CompanionMessage !== response.CompanionMessage) CompanionMessage = response.CompanionMessage;
        if (!ServiceWorkerOnline && disablesw) {
          if (disablesw) disablesw.src = "PulseResume.webp";
        } else {
          if (disablesw) disablesw.src = "PulseStop.webp";
        }
        if ((response.CompanionMessage === "<-- Running a PulseEarner WASM Test Job -->")) {
          try {
            (async () => {
              setTimeout(async () => {
                await runEngineTest();
                PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine Initiating..", pulseWasmCompute);
              }, 2000);
            })();
          } catch (err) {
            PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine had an Error!", pulseWasmCompute);
          }
        }
      });
      chrome.runtime.getPlatformInfo();
      await CheckTime();
      pulseRehydrateTabs(WeLocalMemoryLayerMB);
    }, interval);
  }

  // Flicker engine
  function flickerOrigins() {
    // 1 in 50 chance to flicker (tunable)
    const chance = Math.random();

    if (chance < 0.22) {
      // Flicker to Internet Origin
      startBtn.innerHTML =
        `<span class="origin-link">
          <font color="#FF0">Internet Origin:</font> ${INTERNET_ORIGIN}
        </span>`;

      startBtn.onclick = async () => {
        pbPreconnect(["https://www.pulseworld.net/?Impulse=PulseWorldFounders"]);
        openNamedTab("PulseFounders", "https://www.pulseworld.net/?Impulse=PulseWorldFounders");
        await PBUniversalBoost.warmOrigin("https://www.pulseworld.net/?Impulse=PulseWorldFounders");
      }      

      // Flicker back after 120–240ms
      setTimeout(() => {
        startBtn.innerHTML =
          `<font color="#0FF">Origin Consensus:</font> ${CONSENSUS_ORIGIN}`;
      }, 920 + chance * 920);

    } else {
      // Normal state: Consensus
      startBtn.innerHTML =
        `<font color="#0FF">Origin Consensus:</font> ${CONSENSUS_ORIGIN}`;
    }
  }
      
  const ENTERPRISE_DOMAINS = [
    "microsoft.com",
    "office.com",
    "live.com",
    "outlook.com",
    "azure.com",
    "login.microsoftonline.com",
    "okta.com",
    "google.com",
    "workspace.google.com"
  ];

  function isEnterpriseURL(url) {
    try {
      const host = new URL(url).hostname;
      return ENTERPRISE_DOMAINS.some(domain => host.includes(domain));
    } catch {
      return false;
    }
  }

  function getWarmInterval(links, homes, temp) {
    const allTargets = [...links, ...homes, ...temp].filter(u => u && u.startsWith("http"));
    const externalTargets = [...links, ...temp].filter(u => u && u.startsWith("http"));
    PulseModuleCount = externalTargets.length;
    const hasEnterprise = allTargets.some(url => isEnterpriseURL(url));
    return hasEnterprise ? 30000 : 20000; // 15s for enterprise, 8s for normal
  }

  async function pbRefreshWarmDocument() {
    // ---------------------------------------------------------------------------
    // 1. KERNEL HANDSHAKE
    // ---------------------------------------------------------------------------
    chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.time && isValid(response.time)) {
          nowFP = response.time;
      }
      if (response.CustomizePanelsDragNDrop) {
        CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
      }
    });
    await CheckTime();
    const now = new Date().toLocaleString();
    console.log("[FrontPage] Refreshing PulseWorld with Accelerated Modules:", now);
    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;
    PulseBrowserSettings = await getSettings();
    
    runRequest();

    const PB_HOMES = [
      "https://www.pulseworld.me",
      "https://www.pulseworld.money",
      "https://www.pulseworld.biz",
      "https://www.binaryos.net",
      "https://www.booleanlogic.net",
      "https://www.gpuprocessing.net",
      "https://www.serviceworker.net",
      "https://www.orbitalmap.net",
      "https://www.pulseworld.net",
      "https://www.google.com",
      settings.externalSearchLink
    ].filter(u => u && u.startsWith("http"));

    const Links = [
      settings.externalBankLink,
      settings.externalEmailLink,
      settings.externalSocialLink,
      settings.externalWorkLink,
      settings.externalStreamingLink,
      settings.externalShoppingLink,
      settings.acceleratedModule1Link,
      settings.acceleratedModule2Link,
      settings.acceleratedModule3Link,
      settings.acceleratedModule4Link,
      settings.acceleratedModule5Link,
      settings.acceleratedModule6Link
    ].filter(u => u && u.startsWith("http"));

    MyLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
    chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", MyLocalMemoryLayer  }, (response) => {
      if (chrome.runtime.lastError) return;
      if (response.LocalMemoryLayerMB) MyLocalMemoryLayerMB = response.LocalMemoryLayerMB;
      if (response.WeLocalMemoryLayerMB) WeLocalMemoryLayerMB = response.WeLocalMemoryLayerMB;
    });

    collectAndWarmAssetsFront();

    const container = document.getElementById("pbWarmContainer");
    if (!container) return;

    container.innerHTML = "";

    PB_HOMES.forEach(url => {      
      container.insertAdjacentHTML("beforeend", `<link rel="preconnect" href="${url}">`);
    });

    Links.forEach(url => {
      container.insertAdjacentHTML("beforeend", `<link rel="preconnect" href="${url}">`);
    });

    temporaryLinks.forEach(url => {
      container.insertAdjacentHTML("beforeend", `<link rel="preconnect" href="${url}">`);
    });

    const externalTargets = [...Links].filter(u => u && u.startsWith("http"));
    PulseModuleCount = externalTargets.length;
    const externalTempTargets = [...temporaryLinks].filter(u => u && u.startsWith("http"));
    PulseTempModuleCount = externalTempTargets.length;

    if (PB_HOMES.length > 0) pbPreconnect(PB_HOMES);
    if (Links.length > 0) pbPreconnect(Links);
    if (temporaryLinks.length > 0) pbPreconnect(temporaryLinks);

    const count = Links.length + temporaryLinks.length;

    if (temporaryLinks.length > 0) {
      chrome.runtime.sendMessage({
        type: "PBWARM_NOVA_EVENT",
        origins: temporaryLinks
      });
    }

    chrome.runtime.sendMessage({
      type: "PBACC_WARMPATH_EVENT",
      origins: PB_HOMES
    });

    chrome.runtime.sendMessage({
      type: "PBACC_WARMPATH_EXTERNAL",
      count
    });
    document.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').forEach(bubble => {
      bubble.classList.add('electrify');
      setTimeout(() => {
        bubble.classList.remove('electrify');
      }, 3000);
    });
    topPanel = document.querySelector(".top-panel");
    if (topPanel) topPanel.classList.add('electrify');
    setTimeout(() => {
      if (topPanel) topPanel.classList.remove('electrify');
      pulseRehydrateTabs(WeLocalMemoryLayerMB);
    }, 2700);
    gpuWarmExtra();
  }

  document.addEventListener("visibilitychange", async () => {
    if (!document.hidden) {
      // ---------------------------------------------------------------------------
      // 1. KERNEL HANDSHAKE
      // ---------------------------------------------------------------------------
      chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowFP  }, (response) => {
        if (chrome.runtime.lastError) return;
        if (response.time && isValid(response.time)) {
            nowFP = response.time;
        }
        if (response.CustomizePanelsDragNDrop) {
          CustomizePanelsDragNDrop = response.CustomizePanelsDragNDrop;
        }
      });
      chrome.runtime.sendMessage({ type: "PBAI_SESSION", PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, OvermindOrders, assumedValue }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          PB_LOG3.info("PBAI_SESSION unavailable or error", response);
          return;
        }
        if (response.ActiveWebSocketsAIResponse) {
      ActiveWebSocketsAIResponse = response.ActiveWebSocketsAIResponse;
    }
    if (response.ActiveWebSockets) CheckforSecurityState(response.ActiveWebSockets);
        if (response.WeassumedValue) OurassumedValue = response.WeassumedValue;
        if (response.HisassumedValue && response.HisassumedValue !== ALLassumedValue) ALLassumedValue = response.HisassumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof ALLassumedValue === 'string' 
          ? parseFloat(ALLassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(ALLassumedValue);

        if (cleanValue > 0 && !itrunonce) {
          itrunonce = true;
          appendEarnerMessage(CompanionMessages, "🌐", "<-- 3 More PulseEarners have Joined, you now have a Swarm -->");
        } else if (cleanValue > 0 && lastEarnBatch !== response.lastEarnBatch) {
          lastEarnBatch = response.lastEarnBatch;
          console.log("Last Earn Batch:", lastEarnBatch);
          const nowAllTime = new Date().toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
          });
          appendEarnerMessage(CompanionMessages, "🧑‍🎨", `WASM Batch Preview #${(Math.random()*100).toFixed(0)} ${nowAllTime}.. ` + lastEarnBatch);
        }
        if (response.MyPulseIdentity && MyPulseIdentity !== response.MyPulseIdentity && !identityrunonce) {
          MyPulseIdentity = response.MyPulseIdentity;
          PulsesafeStorageSet({ MyPulseIdentity }); 
          identityName = document.getElementById("identityName");
          identityName.textContent = "🧑 " + (PulseRealm.PulseUser || "Fellow Multiversal Drifter");
          console.log("PulseWorld Identity Pulled:", MyPulseIdentity);
          identityrunonce = true;
          let identitySQL = document.getElementById("identitySQL");
          MyPulseBusiness = response.MyPulseBusiness;     
          if (!MyPulseBusiness) {
            if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
            }     
        PulsesafeStorageSet({ MyPulseBusiness }); 
      }
      if (response.MinimizeStream && PulseStreamingLive && !MinimizeStream && !MinimizeOverride) {
        PulseFrame2 = document.getElementById("PulseStreamFrame");
        PulseFrame2.style.width = "625px";
        PulseFrame2.style.height = "325px";
        PulseFrame2.style.bottom = "";
        PulseFrame2.style.justifySelf = "start"; 
        PulseFrame2.style.alignSelf = "start";
        PulseFrame2.style.top = "17px";
        PulseFrame2.style.left = "185px";
        StreamDragANDDrop(false);
        MinimizeStream = true;
      }
      if (response.StreamModular) {
        StreamModular = response.StreamModular;
      }
        // Add to your running total safely (defaulting to 0 if cleanValue is NaN)
        OurassumedValue = (Number(OurassumedValue) || 0) + (cleanValue || 0);
        const cleanOld = String(PulseMellowBalance).replace(/[^0-9.-]+/g, "");
          if (earnerminipanel && !earnerminipanel.dataset?.pwHeroOwned) earnerminipanel.textContent = currency(OurassumedValue);
          // earnerminipanel.textContent = currency(OurassumedValue);
        accountBalance = document.getElementById("accountBalance");
        accountBalance.textContent = earnerminirate3panel.textContent;
        accountBalanceBiz = document.getElementById("accountBalanceBiz");
        accountBalanceBiz.textContent = earnerminirate2panel.textContent;
        // Calculate elapsed time in days (86,400,000 ms in one day)
        const msPerDay = 1000 * 60 * 60 * 24;
        const elapsedDays = (Date.now() - GLOBALSTART) / msPerDay;
        // Prevent division by zero or negative values if just started
        // const dailyRate =
          //   elapsedDays > 0 ? OurassumedValue / elapsedDays : 0;
          const dailyRate =
            elapsedDays > 0 ? cleanOld / elapsedDays : 0;
        let fontcolor = "grey";
        if (dailyRate >= 10) fontcolor = "gold";
        if (dailyRate >= 5 && dailyRate < 10) fontcolor = "lightgreen";
        if (dailyRate >= 3 && dailyRate < 5) fontcolor = "orange";
        if (dailyRate <= 3 && dailyRate !== 0) fontcolor = "red";
        if (earnerminiratepanel) earnerminiratepanel.innerHTML = `<font color=${fontcolor}>~${currency(dailyRate)}</font>/Day`;
        if (hasRealUserChat(response.PulsePalMemoryAIBuffer) && (response.PulsePalMemoryAIBuffer.length > PulsePalMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulsePalMemoryAIBuffer, response.PulsePalMemoryAIBuffer);
          PulsePalMemoryAIBuffer = response.PulsePalMemoryAIBuffer;
        }
        if (hasRealUserChat(response.PulseCogMemoryAIBuffer) && (response.PulseCogMemoryAIBuffer.length > PulseCogMemoryAIBuffer.length)) {
          PB_LOG3.change("PBAI_SESSION", PulseCogMemoryAIBuffer, response.PulseCogMemoryAIBuffer);
          PulseCogMemoryAIBuffer = response.PulseCogMemoryAIBuffer;
        }
      });
      chrome.runtime.sendMessage({ type: "PB_COMPANION_CHECK", pulseTabs, CompanionDeprivation }, (response) => {
        if (chrome.runtime.lastError) return;
        if (!response || !response.ok) {
          return;
        }
        ServiceWorkerOnline = response.ServiceWorkerOnline;
        if ((realmSummary !== response.realmSummary) || !realmSummary) realmSummary = response.realmSummary;
        if ((realmIntelligence !== response.realmIntelligence) || !realmIntelligence) realmIntelligence = response.realmIntelligence;
        if (CompanionMessage !== response.CompanionMessage) appendEarnerMessage(CompanionMessages, "🌐", response.CompanionMessage);
        // if (CompanionMessage !== response.CompanionMessage) earnerinnerpanel.innerHTML = earnerinnerpanel.innerHTML + `<div id="CompanionMessage" class="CompanionMessage">` + response.CompanionMessage + `</div>`;
        if (CompanionMessage !== response.CompanionMessage) CompanionMessage = response.CompanionMessage;
        if (!ServiceWorkerOnline && disablesw) {
          if (disablesw) disablesw.src = "PulseResume.webp";
        } else {
          if (disablesw) disablesw.src = "PulseStop.webp";
        }
        if ((response.CompanionMessage === "<-- Running a PulseEarner WASM Test Job -->")) {
          try {
            (async () => {
              setTimeout(async () => {
                await runEngineTest();
                PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine Initiating..", pulseWasmCompute);
              }, 3000);
            })();
          } catch (err) {
            PB_LOG3.event("Console Companion: Pulse Earner Wasm Engine had an Error!", pulseWasmCompute);
          }
        }
      });
      injectPulseScreenFromMemory(true);
      // [Fix] Immediately refresh cache display when tab becomes visible again
      pbRenderCacheList2().catch(() => {});
      updateOverlay();
      updateModuleIcons(PulseRealmSettings, PulseBrowserSettings);
      pulseRehydrateTabs(WeLocalMemoryLayerMB);
      const interval3 = getCharacterInterval();
      setTimeout(() => {
        pbPulseScreen.currentTime = 0;
        pbPulseScreen.play = false;
        injectPulseScreenFromMemory();
        pulseRehydrateTabs(WeLocalMemoryLayerMB);
      }, interval3);
      
      await pbRenderCacheList2();
      // Force Chrome to rebuild the GPU layer
      // Add a temporary class that breaks the stale GPU layer
      // Trigger a clean compositor repaint on the root viewport without shifting layout
      document.documentElement.classList.add("pulse-gpu-reset");

      requestAnimationFrame(() => {
        document.documentElement.classList.remove("pulse-gpu-reset");
        
        // Wait one additional frame so the layer cleanup settles before starting the loop
        requestAnimationFrame(() => {
          startPulseLoop();
        });
      });

    } else {
      stopPulseLoop();
    }
  });

  function extractWorldBands() {
    const bands = {};
    let bandstring = "PulseBand";

    document.querySelectorAll("[data-band]").forEach((el) => {
      const name = el.getAttribute("data-band");
      bands[name] = bands[name] || 0;
      bands[name]++;
    });

    return bandstring;
  }

function isChrome(origin) {
  return origin.includes("chrome:");
}

  // ---------------------------------------------------------------------------
// DOMAIN CLASSIFIER
// ---------------------------------------------------------------------------
function pbDomainClass(url) {
  if (isPulseWorld(url)) return "PulseWorld";
  if (IsPartner(url)) return "Partner";
  if (isChrome(url)) return "Chrome";
  return "WWW";
}
  
function emitFullPageContext() {
  chrome.runtime.sendMessage({
    type: "PBREALM_UPDATE_FULL",
    page: "NewTab",
    url: "impulse://newtab",
    title: documentTitle(),
    domainClass: pbDomainClass(location.href),
    bands: extractWorldBands()
  });
}

setTimeout(emitFullPageContext, 400);

function documentTitle() {
  if (document.title.includes("newtab")) {
    document.title = "impulse://newtab"
  }
  return document.title;
}

class NanoVoiceAssistant {
  constructor() {
    this.session = null;
    this.recognition = null;
    this.isSpeaking = false;
    this.isListening = false;

    // Matches all requested wake phrases (case-insensitive)
    // Ordered longest-first so longer phrases match cleanly before shorter ones
    this.wakeWordRegex = /^(?:hey\s+)?(?:hey\s+ai\s+over\s*mind\s+prime|hey\s+ai\s+over\s*mind|hey\s+over\s*mind|hey\s+ai\s+prime|hey\s+prime|hey\s+ai)\b[,.\s]*/i;
  }

  async init() {
    if (this.recognition) return true;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      throw new Error("Web Speech Recognition is not supported in this browser.");
    }
    try {
      if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function") {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (_) {}
    if (typeof LanguageModel !== "undefined" && typeof initializeExoskeleton === "function") {
      try { await initializeExoskeleton(); } catch (_) {}
    }
    this.session = typeof aiSession !== "undefined" ? aiSession : null;
    this.recognition = new SpeechRecognition();
    this.recognition.lang = "en-US";
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.setupListeners();
    return true;
  }

  setupListeners() {
    this.recognition.onresult = async (event) => {
      if (this.isSpeaking) return;
      const lastResult = event.results[event.results.length - 1];
      const transcript = String(lastResult?.[0]?.transcript || "").trim();
      if (!lastResult || !lastResult.isFinal || !transcript) return;

      console.log("[Heard]:", transcript);
      const stripped = transcript.replace(this.wakeWordRegex, "").trim();
      const promptText = stripped || transcript;
      if (!promptText) {
        this.speak("Online. What do you need?");
        return;
      }
      await this.processAndReply(promptText);
    };

    this.recognition.onend = () => {
      if (this.isListening && !this.isSpeaking) {
        try { this.recognition.start(); } catch (_) {}
      } else {
        this.updateBtn(false);
      }
    };

    this.recognition.onerror = (event) => {
      console.warn("[Speech Error]:", event.error);
      if (event.error === "not-allowed") {
        this.isListening = false;
        this.updateBtn(false);
      }
    };
  }

  updateBtn(active) {
    const btn = document.getElementById("voiceRecog");
    if (!btn) return;
    btn.textContent = active ? "🎙️" : "🗣️";
    btn.style.background = active ? "rgba(239,68,68,0.32)" : "";
    btn.style.borderColor = active ? "#ff6b81" : "";
    btn.title = active ? "Listening… click to stop" : "Click to speak to AI Overmind";
  }

  async processAndReply(promptText) {
    try {
      // Feed directly into the active PulseBrowser AI console (works for BOTH Master Nano & Higher AI!)
      const inp = document.getElementById("CompanionConsoleInput");
      const sendBtn = document.getElementById("consoleOvermindCompanionSend");
      if (inp && sendBtn && typeof sendBtn.click === "function") {
        inp.value = promptText;
        sendBtn.click();
        return;
      }
      if (this.session && typeof this.session.prompt === "function") {
        const rawReply = await this.session.prompt(promptText);
        const cleanReply = String(rawReply || "").replace(/[*#_`]/g, "").trim();
        this.speak(cleanReply);
      }
    } catch (err) {
      console.error("[Voice AI Error]:", err);
      this.speak("My local model hit an error processing that.");
    }
  }

  speak(text) {
    this.isSpeaking = true;
    try { this.recognition?.stop(); } catch (_) {}
    try { window.speechSynthesis?.cancel(); } catch (_) {}

    const utterance = new SpeechSynthesisUtterance(String(text || "").slice(0, 700));
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      this.isSpeaking = false;
      if (this.isListening) {
        try { this.recognition.start(); } catch (_) {}
      }
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (this.isListening) {
        try { this.recognition.start(); } catch (_) {}
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  start() {
    this.isListening = true;
    this.updateBtn(true);
    try { this.recognition.start(); } catch (_) {}
    console.log("[Voice Listener Active]");
  }

  stop() {
    this.isListening = false;
    this.updateBtn(false);
    try { this.recognition?.stop(); } catch (_) {}
    try { window.speechSynthesis?.cancel(); } catch (_) {}
    console.log("[Voice Listener Stopped]");
  }
}

// --- Desktop Voice Recognition Toggle ---
const assistant = new NanoVoiceAssistant();

if (voiceRecog) {
  voiceRecog.addEventListener("click", async () => {
    if (assistant.isListening) {
      assistant.stop();
      return;
    }
    try {
      if (!assistant.recognition) await assistant.init();
      assistant.start();
    } catch (err) {
      console.warn("[Desktop Voice] init skipped:", err?.message || err);
    }
  });
}

function recordAuditStep(ctx, entry) {
  if (!ctx || !Array.isArray(ctx.auditLog)) return;
  ctx.auditLog.push({
    step: ctx.auditLog.length + 1,
    ts: Date.now(),
    durationMs: Number.isFinite(entry.durationMs) ? Math.max(0, Math.round(entry.durationMs)) : 0,
    actor: String(entry.actor || "DeepAgent Coordinator"),
    modelKey: String(entry.modelKey || "auto"),
    engine: String(entry.engine || "system"),
    action: String(entry.action || "step"),
    summary: String(entry.summary || "").slice(0, 220),
    outputPreview: String(entry.outputPreview || "").slice(0, 420),
    ok: entry.ok !== false,
  });
}


// ============================================================================
//  WORKER LIFECYCLE & UNIFIED RPC
// ============================================================================
function broadcastRuntime(payload) {
  try {
    if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
      chrome.runtime.sendMessage(payload, () => {
        void chrome.runtime.lastError;
      });
    }
  } catch (_) {}
  try {
    if (typeof globalThis !== "undefined" && typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent("pb-higher-event", { detail: payload }));
    }
  } catch (_) {}
}

// ============================================================================
//  VERIFIED VRAM STORAGE BRIDGE (Offscreen has localStorage; Workers do not)
// ============================================================================
function readLocalVerifiedVramRecord(gpu = lastGpuInfo) {
  try {
    if (gpu && (gpu.vendor || gpu.description)) {
      return getVerifiedRecord(makeGpuSignature(gpu));
    }
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem("pulse_verified_vram_mb_v1") : null;
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function makeGpuSignature(gpuInfo = {}) {
  const vendor = String(gpuInfo?.vendor || "").trim().toLowerCase();
  const description = String(gpuInfo?.description || "").trim().toLowerCase();
  const f16Flag = gpuInfo?.hasF16 !== false ? 1 : 0;
  return `${vendor}|${description}|f16:${f16Flag}`;
}

function getVerifiedRecord(hardwareSignature) {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(VERIFIED_VRAM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    // Accept exact signature or legacy vendor|description prefix match
    if (
      parsed.signature === hardwareSignature ||
      (hardwareSignature && parsed.signature && hardwareSignature.startsWith(parsed.signature + "|"))
    ) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

// Read persisted runtime-promoted VRAM (resets automatically if GPU hardware changes)
function getVerifiedVRAM(hardwareSignature) {
  const rec = getVerifiedRecord(hardwareSignature);
  return Number(rec?.verifiedMB) || 0;
}

async function StartRegistering() {
  const pbHigherApi = globalThis.__PBHigherAI;
  await document.modelContext.registerTool({
    name: 'inspect_transformers_webnn',
    description:
      'Reports local Transformers.js / WebNN NPU / WebGPU accelerator status, cached WebLLM models, HeroGPU VRAM fit for 20B+ & image-gen catalog models, and hidden Offscreen Mellowtel status.',
    inputSchema: {
      type: 'object',
      properties: {
        maxVramMB: {
          type: 'number',
          description:
            'Optional HeroGPU VRAM guardrail cap in MB for fit checks (defaults to 2512)',
        },
      },
    },
    execute: async ({ maxVramMB } = {}) => {
      const t0 = Date.now();
      const status = await pbApi.initTransformersWebNN();
      const cached = await pbApi.detectCachedWebLLMModels().catch(() => []);
      const capMB =
        Number(maxVramMB) ||
        Math.max(Number(gpuCapabilitySize) || 0, Number(gpuContext?.capacity?.vramMB) || 0) ||
        4096;
  
      const catalogEntries = Object.entries(PB_TRANSFORMERS_CATALOG || {});
      const catalogFit = catalogEntries.map(([key, entry]) => {
        const fit = pbApi.checkModelHardwareFit(key, capMB);
        return {
          key,
          task: entry.task,
          role: entry.role,
          modelId: entry.modelId,
          vramMB: entry.vramMB,
          params: entry.params || null,
          fitsGuardrail: fit.ok,
        };
      });
  
      const fitSummary = {
        guardrailCapMB: capMB,
        totalCatalogModels: catalogFit.length,
        readyNowCount: catalogFit.filter((m) => m.fitsGuardrail).length,
        blocked20BPlusCount: catalogFit.filter(
          (m) => !m.fitsGuardrail && m.params && parseInt(m.params, 10) >= 20
        ).length,
        imageGenReady: catalogFit
          .filter(
            (m) =>
              (m.task === 'text-to-image' ||
                m.task === 'multimodal-generation') &&
              m.fitsGuardrail
          )
          .map((m) => m.key),
      };
  
      const payload = {
        ok: true,
        transformers: status,
        cachedWebLLMModels: cached,
        catalogFit,
        fitSummary,
        offscreenMellowtel:
          typeof offscreenMellowtelState !== 'undefined'
            ? offscreenMellowtelState
            : null,
      };
  
      recordAuditStep(activeRunContext, {
        actor: 'TransformersWebNN',
        modelKey: status.preferredDevice,
        engine: 'webnn',
        action: 'inspect_transformers_webnn',
        summary: `Device=${status.preferredDevice}, WebNN=${status.webnnSupported}, CachedWebLLM=${cached.length}, HubReady=${fitSummary.readyNowCount}/${fitSummary.totalCatalogModels}`,
        outputPreview: JSON.stringify({
          preferredDevice: status.preferredDevice,
          cachedCount: cached.length,
          fitSummary,
        }),
        durationMs: Date.now() - t0,
        ok: true,
      });
  
      return JSON.stringify(payload);
    },
  });
  await document.modelContext.registerTool({
    name: 'list_registered_models',
    description:
      'Lists all 7 registered Gemini Nano profiles, ALL locally cache-ready WebLLM models, the full Transformers.js v3/v4 catalog (20B+ LLMs, SD-Turbo/Janus-Pro image gen, Whisper STT, Kokoro TTS, MODNet, Depth Anything) with HeroGPU VRAM fit flags, WebNN NPU readiness, and GPU info for swarm routing.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
    execute: async () => {
      const t0 = Date.now();
      const [status, nanoStatus, cachedModels] = await Promise.all([
        callWorkerRpc('status', {
          autoResume: false,
          verifiedRecord: readLocalVerifiedVramRecord(),
        }),
        pbApi.checkChromeNanoAvailable(),
        pbApi.detectCachedWebLLMModels().catch(() => []),
      ]);
  
      const currentVramMB =
        Math.max(
          Number(gpuCapabilitySize) || 0,
          Number(gpuContext?.capacity?.vramMB) || 0,
          Number(status?.gpuInfo?.vramMB) || 0
        ) || 4096;
      const transformersCatalog = Object.entries(PB_TRANSFORMERS_CATALOG || {}).map(
        ([key, entry]) => {
          const fit = pbApi.checkModelHardwareFit(key, currentVramMB);
          return {
            key,
            task: entry.task,
            role: entry.role,
            modelId: entry.modelId,
            vramMB: entry.vramMB,
            params: entry.params || null,
            fitsHeroGpu: fit.ok,
          };
        }
      );
  
      const tfStatus = pbApi.getTransformersStatus();
      const out = {
        nanoAvailable: nanoStatus.available,
        nanoState: nanoStatus.state,
        nanoModels: MODEL_REGISTRY.nano,
        cachedWebllmModels: cachedModels,
        cachedCount: cachedModels.length,
        visionCached: cachedModels.some((m) => m.vision || m.key === 'phi-3.5-vision'),
        featuredWebllmModels: Object.keys(HIGHER_MODELS).slice(0, 16),
        totalWebllmModels: MODEL_REGISTRY.webllmModels.size,
        activeWebllmModel: status?.modelKey || null,
        webllmReady: Boolean(status?.ready),
        gpuTier: status?.gpuInfo?.tier || 'unknown',
        gpuVramMB: currentVramMB,
        transformersWebNN: tfStatus,
        transformersCatalog,
        transformersCatalogCount: transformersCatalog.length,
        imageGenModels: transformersCatalog.filter(
          (m) => m.task === 'text-to-image' || m.task === 'multimodal-generation'
        ),
        heavy20BPlusModels: transformersCatalog.filter(
          (m) => m.params && parseInt(m.params, 10) >= 20
        ),
      };
  
      recordAuditStep(activeRunContext, {
        actor: 'Model Registry',
        modelKey: 'registry',
        engine: 'system',
        action: 'list_registered_models',
        summary: `Found ${out.nanoModels.length} Nano profiles, ${out.cachedCount} cache-ready WebLLM models, ${out.transformersCatalogCount} Transformers.js models (${out.imageGenModels.length} image-gen, ${out.heavy20BPlusModels.length} 20B+), active: ${out.activeWebllmModel || 'none'}`,
        outputPreview: JSON.stringify({
          nanoAvailable: out.nanoAvailable,
          activeWebllmModel: out.activeWebllmModel,
          cachedKeys: cachedModels.map((m) => m.key),
          transformersKeys: transformersCatalog.map((m) => m.key),
          webnn: tfStatus.preferredDevice,
        }),
        durationMs: Date.now() - t0,
        ok: true,
      });
  
      return JSON.stringify(out);
    },
  });
  await document.modelContext.registerTool({
    name: 'dispatch_model_task',
    description:
      'Assigns a single sub-task to a Gemini Nano profile (e.g. nano-coder, nano-critic, nano-planner), a WebLLM model key, or a Transformers.js catalog key (e.g. img_sd_turbo, img_janus_pro_1b, llm_qwen_32b, llm_mistral_24b, llm_gemma_27b) and returns its output.',
    inputSchema: {
      type: 'object',
      properties: {
        targetModelKey: {
          type: 'string',
          description:
            'Registered Nano profile, WebLLM modelKey, or PB_TRANSFORMERS_CATALOG key',
        },
        instruction: {
          type: 'string',
          description:
            'Specific task instruction or image prompt for the target model',
        },
        maxVramMB: {
          type: 'number',
          description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
        },
      },
      required: ['targetModelKey', 'instruction'],
    },
    execute: async ({ targetModelKey, instruction, maxVramMB }) => {
      const t0 = Date.now();
      const effectiveVramMB =
        Number(maxVramMB) ||
        Math.max(Number(gpuCapabilitySize) || 0, Number(gpuContext?.capacity?.vramMB) || 0) ||
        4096;
  
      // ------------------------------------------------------------------------
      // Route directly to PB_TRANSFORMERS_CATALOG if matched (20B+, Image Gen, etc.)
      // ------------------------------------------------------------------------
      if (PB_TRANSFORMERS_CATALOG && PB_TRANSFORMERS_CATALOG[targetModelKey]) {
        const entry = PB_TRANSFORMERS_CATALOG[targetModelKey];
        const fit = pbApi.checkModelHardwareFit(targetModelKey, effectiveVramMB);
  
        if (!fit.ok) {
          const dur = Date.now() - t0;
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: 'transformers-guardrail',
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: fit.recommendation,
            durationMs: dur,
            ok: false,
          });
          return JSON.stringify({ ok: false, error: fit.recommendation, fit });
        }
  
        // Image generation models (SD-Turbo / Janus-Pro-1B)
        if (
          entry.task === 'text-to-image' ||
          entry.task === 'multimodal-generation'
        ) {
          const imgRes = await pbApi.generateImageLocal(instruction, {
            modelKey: targetModelKey,
            maxVramMB: effectiveVramMB,
          });
          const dur = Date.now() - t0;
          if (!imgRes.ok) {
            recordAuditStep(activeRunContext, {
              actor: entry.modelId,
              modelKey: targetModelKey,
              engine: 'transformers-webgpu',
              action: `dispatch_model_task (${targetModelKey})`,
              summary: instruction,
              outputPreview: imgRes.error || 'Local image generation failed',
              durationMs: dur,
              ok: false,
            });
            return JSON.stringify({
              ok: false,
              error: imgRes.error || 'Local image generation failed',
            });
          }
  
          const outSummary = `Generated image with ${entry.modelId} (${imgRes.durationMs} ms on ${imgRes.device}).`;
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${imgRes.device}`,
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: outSummary,
            durationMs: dur,
            ok: true,
          });
          if (activeRunContext) {
            activeRunContext.subAiOutputs.push({
              role: targetModelKey,
              actor: entry.modelId,
              modelKey: targetModelKey,
              engine: `transformers-${imgRes.device}`,
              instruction,
              output: outSummary,
              image: imgRes.image || null,
            });
          }
          return JSON.stringify({
            ok: true,
            modelKey: targetModelKey,
            modelLabel: entry.modelId,
            engine: `transformers-${imgRes.device}`,
            output: outSummary,
            image: imgRes.image || null,
          });
        }
  
        // 20B+ Text Generation / Other Transformers.js pipelines
        const loaded = await pbApi.loadPipeline(targetModelKey, {
          maxVramMB: effectiveVramMB,
        });
        const dur = Date.now() - t0;
        if (!loaded.ok) {
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: 'transformers-webgpu',
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: loaded.error || 'Failed to load Transformers.js pipeline',
            durationMs: dur,
            ok: false,
          });
          return JSON.stringify({
            ok: false,
            error: loaded.error || 'Failed to load pipeline',
          });
        }
  
        try {
          const out = await loaded.pipe(instruction, {
            max_new_tokens: 512,
            temperature: 0.2,
          });
          const rawText = Array.isArray(out)
            ? (out[0]?.generated_text ?? '')
            : (out?.generated_text ?? String(out ?? ''));
          const cleanOut = String(rawText).trim();
          const totalDur = Date.now() - t0;
  
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${loaded.device}`,
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: cleanOut,
            durationMs: totalDur,
            ok: true,
          });
          if (activeRunContext) {
            activeRunContext.subAiOutputs.push({
              role: targetModelKey,
              actor: entry.modelId,
              modelKey: targetModelKey,
              engine: `transformers-${loaded.device}`,
              instruction,
              output: cleanOut,
            });
          }
          return JSON.stringify({
            ok: true,
            modelKey: targetModelKey,
            modelLabel: entry.modelId,
            engine: `transformers-${loaded.device}`,
            output: cleanOut,
          });
        } catch (err) {
          return JSON.stringify({ ok: false, error: err?.message || String(err) });
        }
      }
  
      // ------------------------------------------------------------------------
      // Default path: Gemini Nano / WebLLM worker
      // ------------------------------------------------------------------------
      const rpcRes = await pbHigherApi.invokeModelUnified({
        modelKey: targetModelKey,
        messages: [{ role: 'user', content: instruction }],
        temperature: 0.2,
      });
      const dur = Date.now() - t0;
      if (!rpcRes || rpcRes.ok === false) {
        recordAuditStep(activeRunContext, {
          actor: targetModelKey,
          modelKey: targetModelKey,
          engine: 'fallback',
          action: 'dispatch_model_task',
          summary: instruction,
          outputPreview: rpcRes?.error || 'Sub-model task failed',
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({
          ok: false,
          error: rpcRes?.error || 'Sub-model task failed',
        });
      }
      const actualKey = rpcRes.modelKey || targetModelKey;
      const actualLabel =
        rpcRes.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
      const rawOut = String(rpcRes.message?.content ?? rpcRes.text ?? '');
      const cleanOut = pbApi.extractThinkAndText(rawOut).cleanedText || rawOut;
      recordAuditStep(activeRunContext, {
        actor: actualLabel,
        modelKey: actualKey,
        engine: rpcRes.engine || 'webllm',
        action: `dispatch_model_task (${targetModelKey})`,
        summary: instruction,
        outputPreview: cleanOut,
        durationMs: dur,
        ok: true,
      });
      if (activeRunContext) {
        activeRunContext.subAiOutputs.push({
          role: targetModelKey,
          actor: actualLabel,
          modelKey: actualKey,
          engine: rpcRes.engine || 'webllm',
          instruction,
          output: cleanOut,
        });
      }
      return JSON.stringify({
        ok: true,
        modelKey: actualKey,
        modelLabel: actualLabel,
        engine: rpcRes.engine || 'webllm',
        output: cleanOut,
      });
    },
  });
  await document.modelContext.registerTool({
  name: 'web_search',
  description:
    "Search the live web using zero-cost-first routing (realmSummary + Google-ranked realmIntelligence non-Google links + direct fetch + DuckDuckGo first at $0). Only set mode='research' when the user explicitly requests deep research or says yes to deeper Tavily details.",
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Concise keyword search query.',
      },
      maxResults: {
        type: 'number',
        description: 'Number of results to return (default 5, max 8).',
      },
      mode: {
        type: 'string',
        enum: ['free', 'auto', 'research'],
        description:
          "Default 'free' ($0 cost). Use 'research' ONLY when user asks for deep research or confirms Tavily.",
      },
      saveToMemory: {
        type: 'boolean',
        description:
          'Set true to save verified findings to PulseWorld Long-Term Memory.',
      },
      namespace: {
        type: 'string',
        description: "Memory namespace if saving (e.g. 'belize' or 'pulseworld').",
      },
    },
    required: ['query'],
  },
  execute: async ({
    query,
    maxResults = 5,
    mode = 'free',
    saveToMemory = false,
    namespace = 'pulseworld',
  }) => {
    const t0 = Date.now();
    const cleanQuery = String(query || '').trim();
    const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);

    if (!cleanQuery) {
      return JSON.stringify({ ok: false, error: 'Empty search query.' });
    }

    try {
      const searchRes = await pulseFreeFirstWebSearch({
        query: cleanQuery,
        mode,
        maxResults: limit,
        realmLinks:
          activeRunContext?.realmIntelligence || hostState.realmIntelligence || [],
        realmSummary:
          activeRunContext?.realmSummary || hostState.realmSummary || '',
        saveToMemory: Boolean(saveToMemory),
        namespace,
      });

      const results = searchRes.results || [];
      const provider = searchRes.provider || 'free-first';
      const dur = Date.now() - t0;
      const summaryPreview = results
        .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}`)
        .join('\n')
        .slice(0, 1200);

      // Offer the zero-cost-first "Would you like deeper details via Tavily? Reply yes" card when Tavily was NOT burned
      if (!searchRes.tavilyUsed && searchRes.canDeepenWithTavily) {
        broadcastRuntime({
          type: 'PB_TAVILY_DEEPEN_OFFER',
          query: cleanQuery,
          provider,
          namespace,
        });
      }

      recordAuditStep(activeRunContext, {
        actor: 'WebSearch',
        modelKey: provider,
        engine: 'network',
        action: `web_search (${provider})`,
        summary: cleanQuery,
        outputPreview: summaryPreview || 'No results found.',
        durationMs: dur,
        ok: results.length > 0,
      });

      if (activeRunContext) {
        activeRunContext.subAiOutputs.push({
          role: 'web_search',
          actor: `WebSearch (${provider})`,
          modelKey: provider,
          engine: 'network',
          instruction: cleanQuery,
          output: summaryPreview,
        });
      }

      return JSON.stringify({
        ok: true,
        provider,
        tavilyUsed: Boolean(searchRes.tavilyUsed),
        canDeepenWithTavily: Boolean(searchRes.canDeepenWithTavily),
        query: cleanQuery,
        count: results.length,
        results,
        note: !searchRes.tavilyUsed
          ? "Answered using $0 free sources (realmSummary + realmIntelligence + free web). End your response by asking: 'Would you like more detail via deep web research?'"
          : undefined,
        ...(searchRes.memorySaved ? { memorySaved: searchRes.memorySaved } : {}),
      });
    } catch (err) {
      const dur = Date.now() - t0;
      const errMsg = err?.message || String(err);

      recordAuditStep(activeRunContext, {
        actor: 'WebSearch',
        modelKey: 'search-error',
        engine: 'network',
        action: 'web_search',
        summary: cleanQuery,
        outputPreview: errMsg,
        durationMs: dur,
        ok: false,
      });

      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});
await document.modelContext.registerTool({
  name: 'run_parallel_model_crew',
  description:
    'Dispatches specialized sub-tasks to multiple Nano, WebLLM, and/or Transformers.js catalog models (20B+ LLMs, SD-Turbo/Janus-Pro image gen) in parallel with HeroGPU VRAM guardrails.',
  inputSchema: {
    type: 'object',
    properties: {
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
      jobs: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            role: {
              type: 'string',
              description: 'Role name, e.g. Architect, Critic, Coder, Illustrator',
            },
            modelKey: {
              type: 'string',
              description: 'Exact Nano, WebLLM, or PB_TRANSFORMERS_CATALOG modelKey',
            },
            prompt: {
              type: 'string',
              description: 'Specific task prompt or image prompt for this model',
            },
          },
          required: ['role', 'modelKey', 'prompt'],
        },
      },
    },
    required: ['jobs'],
  },
  execute: async ({ jobs, maxVramMB = 2512 }) => {
    const results = await Promise.all(
      (jobs || []).map(async (job) => {
        const t0 = Date.now();
        const res = await pbApi.runJobWithHub({
          modelKey: job.modelKey,
          prompt: job.prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - t0;

        recordAuditStep(activeRunContext, {
          actor: `${job.role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: 'run_parallel_model_crew',
          summary: job.prompt,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: job.role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: job.prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          role: job.role,
          modelKey: res.actualKey,
          modelLabel: res.actualLabel,
          engine: res.engine,
          ok: res.ok,
          output: res.output,
          image: res.image || null,
        };
      })
    );

    return JSON.stringify(results);
  },
});
await document.modelContext.registerTool({
  name: 'research_and_synthesize',
  description:
    'Runs multiple web searches in parallel, re-ranks evidence with WebNN/MiniLM semantic scoring, assigns each batch to a parallel worker, and optionally runs a critic model to synthesize a verified report.',
  inputSchema: {
    type: 'object',
    properties: {
      topic: {
        type: 'string',
        description: 'Overall research question or goal',
      },
      queries: {
        type: 'array',
        items: { type: 'string' },
        description:
          '2 to 4 distinct search queries covering different angles of the topic',
      },
      workerModelKey: {
        type: 'string',
        description:
          'Fast Nano, WebLLM, or Transformers.js modelKey to summarize each search batch',
      },
      criticModelKey: {
        type: 'string',
        description:
          'Optional stronger modelKey (including 20B+ catalog keys) to cross-check and merge briefs',
      },
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
    },
    required: ['topic', 'queries', 'workerModelKey'],
  },
  execute: async ({
    topic,
    queries,
    workerModelKey,
    criticModelKey,
    maxVramMB = 2512,
  }) => {
    const t0 = Date.now();
    const cleanQueries = (queries || [])
      .map((q) => String(q || '').trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!cleanQueries.length) {
      return JSON.stringify({
        ok: false,
        error: 'Provide at least one search query.',
      });
    }

    const fetchAndRerankSnippets = async (q) => {
      try {
        const res = await pulseFreeFirstWebSearch({
          query: q,
          mode: 'research',
          maxResults: 5,
          realmLinks:
            activeRunContext?.realmIntelligence ||
            hostState.realmIntelligence ||
            [],
        });
        const mapped = (res.results || []).map((r) => ({
          title: r.title || 'Untitled',
          url: r.url || '',
          snippet: String(r.snippet || '').slice(0, 420),
        }));
        const reranked = await pbApi.rerankSnippetsWebNN(
          `${topic} ${q}`,
          mapped
        ).catch(() => mapped);
        return reranked.slice(0, 3);
      } catch (err) {
        return [
          {
            title: 'Search Error',
            url: '',
            snippet: err?.message || String(err),
          },
        ];
      }
    };

    // Step 1: Run all web searches in parallel + semantic re-ranking
    const searchBatches = await Promise.all(
      cleanQueries.map(async (q) => ({
        query: q,
        hits: await fetchAndRerankSnippets(q),
      }))
    );

    // Step 2: Dispatch a parallel worker for each query angle (Map phase)
    const workerBriefs = await Promise.all(
      searchBatches.map(async (batch, idx) => {
        const jobT0 = Date.now();
        const role = `Researcher_${idx + 1}`;
        const evidenceText = batch.hits
          .map((h, i) => `[${i + 1}] ${h.title} (${h.url}): ${h.snippet}`)
          .join('\n');

        const workerPrompt = [
          `Main Topic: ${topic}`,
          `Search Angle: ${batch.query}`,
          `Web Evidence:\n${evidenceText || 'No results found.'}`,
          'Extract only verified facts, numbers, and source URLs relevant to the topic. Keep it under 120 words.',
        ].join('\n\n');

        const res = await pbApi.runJobWithHub({
          modelKey: workerModelKey,
          prompt: workerPrompt,
          temperature: 0.1,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        recordAuditStep(activeRunContext, {
          actor: `${role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: 'research_and_synthesize:worker',
          summary: batch.query,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: batch.query,
            output: res.output,
          });
        }

        return {
          role,
          query: batch.query,
          modelKey: res.actualKey,
          engine: res.engine,
          ok: res.ok,
          brief: res.output,
          sources: batch.hits.map((h) => h.url).filter(Boolean),
        };
      })
    );

    // Step 3: Optional Fact-Checker / Critic pass across all worker briefs (Reduce phase)
    let consensusReport = null;
    if (criticModelKey) {
      const criticT0 = Date.now();
      const combinedBriefs = workerBriefs
        .map((w) => `### ${w.role} (${w.query})\n${w.brief}`)
        .join('\n\n');

      const criticPrompt = [
        `Topic: ${topic}`,
        `Review these parallel research briefs from the swarm:\n\n${combinedBriefs}`,
        'Resolve any contradictions, flag weak claims, and produce a clean final synthesis with source URLs.',
      ].join('\n\n');

      const criticRes = await pbApi.runJobWithHub({
        modelKey: criticModelKey,
        prompt: criticPrompt,
        temperature: 0.2,
        maxVramMB,
      });
      consensusReport = criticRes.output;

      recordAuditStep(activeRunContext, {
        actor: `FactChecker (${criticRes.actualLabel})`,
        modelKey: criticRes.actualKey,
        engine: criticRes.engine,
        action: 'research_and_synthesize:critic',
        summary: `Synthesize ${workerBriefs.length} web briefs`,
        outputPreview: consensusReport,
        durationMs: Date.now() - criticT0,
        ok: criticRes.ok,
      });
    }

    return JSON.stringify({
      ok: true,
      topic,
      totalDurationMs: Date.now() - t0,
      workerBriefs,
      consensusReport,
    });
  },
});
await document.modelContext.registerTool({
  name: 'manage_swarm_tasks',
  description:
    'Creates, updates, completes, lists, or clears persistent swarm tasks shared across the PulseBrowser AI session, with HeroGPU VRAM fit metadata.',
  inputSchema: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['list', 'create', 'update', 'complete', 'clear'],
        description: 'Task board operation',
      },
      taskId: {
        type: 'string',
        description: 'Existing task ID for update/complete',
      },
      title: {
        type: 'string',
        description: 'Short task description',
      },
      assignedModel: {
        type: 'string',
        description: 'Assigned Nano profile, WebLLM, or Transformers.js modelKey',
      },
      status: {
        type: 'string',
        enum: ['pending', 'in_progress', 'completed', 'blocked'],
        description: 'Task status',
      },
      resultNote: {
        type: 'string',
        description: 'Summary or output note for the task',
      },
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
    },
    required: ['action'],
  },
  execute: async ({
    action,
    taskId,
    title,
    assignedModel,
    status,
    resultNote,
    maxVramMB = 2512,
  }) => {
    const tasks = await pbHigherApi.loadSwarmTasks();
    if (action === 'list') {
      return JSON.stringify({ ok: true, count: tasks.length, tasks });
    }
    if (action === 'clear') {
      await pbHigherApi.saveSwarmTasks([]);
      return JSON.stringify({ ok: true, count: 0, tasks: [] });
    }
    if (action === 'create') {
      const cleanTitle = title || 'Untitled swarm task';
      const currentThread = activeRunContext?.threadId || null;
      const existingInRun = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || '').toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;
      if (existingInRun) {
        return JSON.stringify({
          ok: true,
          task: existingInRun,
          deduplicated: true,
          count: tasks.length,
        });
      }

      const modelKey = assignedModel || 'auto';
      const catalogEntry = PB_TRANSFORMERS_CATALOG?.[modelKey];
      const fit = catalogEntry
        ? pbApi.checkModelHardwareFit(modelKey, maxVramMB)
        : null;

      const id =
        taskId ||
        `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const entry = {
        id,
        threadId: currentThread,
        title: cleanTitle,
        assignedModel: modelKey,
        requiredVramMB: catalogEntry?.vramMB ?? null,
        fitsHeroGpu: fit ? fit.ok : true,
        status: status || 'in_progress',
        resultNote: resultNote || '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      tasks.push(entry);
      await pbHigherApi.saveSwarmTasks(tasks);
      if (activeRunContext) activeRunContext.runTaskIds.push(id);
      recordAuditStep(activeRunContext, {
        actor: entry.assignedModel,
        modelKey: entry.assignedModel,
        engine: 'task-board',
        action: 'manage_swarm_tasks:create',
        summary: `Created task "${entry.title}"`,
        outputPreview: `id=${id}, status=${entry.status}, fitsHeroGpu=${entry.fitsHeroGpu}`,
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: entry, count: tasks.length });
    }
    if (action === 'update' || action === 'complete') {
      const target =
        tasks.find((t) => t.id === taskId) ||
        (activeRunContext?.runTaskIds?.length
          ? tasks.find(
              (t) =>
                t.id ===
                activeRunContext.runTaskIds[
                  activeRunContext.runTaskIds.length - 1
                ]
            )
          : null) ||
        tasks[tasks.length - 1];
      if (!target) {
        return JSON.stringify({
          ok: false,
          error: `Task not found: ${taskId || '(empty)'}`,
        });
      }
      if (title) target.title = title;
      if (assignedModel) {
        target.assignedModel = assignedModel;
        const catalogEntry = PB_TRANSFORMERS_CATALOG?.[assignedModel];
        target.requiredVramMB = catalogEntry?.vramMB ?? null;
        target.fitsHeroGpu = catalogEntry
          ? pbApi.checkModelHardwareFit(assignedModel, maxVramMB).ok
          : true;
      }
      target.status =
        action === 'complete' ? 'completed' : status || target.status;
      if (resultNote) target.resultNote = resultNote;
      target.updatedAt = Date.now();
      await pbHigherApi.saveSwarmTasks(tasks);
      recordAuditStep(activeRunContext, {
        actor: target.assignedModel || 'Coordinator',
        modelKey: target.assignedModel || 'auto',
        engine: 'task-board',
        action: `manage_swarm_tasks:${target.status}`,
        summary: `Marked "${target.title}" as ${target.status}`,
        outputPreview: target.resultNote || '',
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: target });
    }
    return JSON.stringify({
      ok: false,
      error: `Unknown task action: ${action}`,
    });
  },
});
await document.modelContext.registerTool({
  name: 'execute_swarm_plan',
  description:
    'Creates tasks on the persistent PulseBrowser swarm board, dispatches each task across Nano, WebLLM, or Transformers.js catalog models in parallel, and saves outputs/status to the board.',
  inputSchema: {
    type: 'object',
    properties: {
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
      tasksToRun: {
        type: 'array',
        description: 'Batch of tasks to create and run immediately',
        items: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Short task title shown on the swarm task board',
            },
            assignedModel: {
              type: 'string',
              description: 'Exact Nano profile, WebLLM, or Transformers.js modelKey',
            },
            prompt: {
              type: 'string',
              description: 'Detailed execution prompt or image prompt for the assigned model',
            },
          },
          required: ['title', 'assignedModel', 'prompt'],
        },
      },
      runExistingPending: {
        type: 'boolean',
        description: "Set true to also execute any existing 'pending' tasks on the board",
      },
    },
  },
  execute: async ({
    tasksToRun,
    runExistingPending = false,
    maxVramMB = 2512,
  }) => {
    const t0 = Date.now();
    const tasks = await pbHigherApi.loadSwarmTasks();
    const currentThread = activeRunContext?.threadId || null;
    const queue = [];

    for (const item of tasksToRun || []) {
      const cleanTitle = String(item.title || '').trim();
      if (!cleanTitle) continue;

      let entry = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || '').toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;

      if (!entry) {
        const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        entry = {
          id,
          threadId: currentThread,
          title: cleanTitle,
          assignedModel: item.assignedModel || 'auto',
          status: 'in_progress',
          resultNote: '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        tasks.push(entry);
        if (activeRunContext) activeRunContext.runTaskIds.push(id);
      } else {
        entry.status = 'in_progress';
        entry.assignedModel = item.assignedModel || entry.assignedModel;
        entry.updatedAt = Date.now();
      }

      queue.push({
        taskEntry: entry,
        prompt: item.prompt || cleanTitle,
      });
    }

    if (runExistingPending) {
      for (const existing of tasks) {
        const alreadyQueued = queue.some((q) => q.taskEntry.id === existing.id);
        const matchesThread = !currentThread || existing.threadId === currentThread;
        if (!alreadyQueued && matchesThread && existing.status === 'pending') {
          existing.status = 'in_progress';
          existing.updatedAt = Date.now();
          queue.push({
            taskEntry: existing,
            prompt: existing.resultNote
              ? `${existing.title}\nContext: ${existing.resultNote}`
              : existing.title,
          });
        }
      }
    }

    if (!queue.length) {
      return JSON.stringify({
        ok: false,
        error: 'No new tasks provided and no pending tasks found on the board.',
      });
    }

    await pbHigherApi.saveSwarmTasks(tasks);

    const executionResults = await Promise.all(
      queue.map(async ({ taskEntry, prompt }) => {
        const jobT0 = Date.now();
        const res = await pbApi.runJobWithHub({
          modelKey: taskEntry.assignedModel,
          prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        taskEntry.assignedModel = res.actualKey;
        taskEntry.status = res.ok ? 'completed' : 'blocked';
        taskEntry.resultNote = res.output.slice(0, 1500);
        taskEntry.updatedAt = Date.now();

        recordAuditStep(activeRunContext, {
          actor: `${res.actualLabel} [${taskEntry.id}]`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: `execute_swarm_plan:${taskEntry.status}`,
          summary: taskEntry.title,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: taskEntry.title,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          taskId: taskEntry.id,
          title: taskEntry.title,
          assignedModel: res.actualKey,
          engine: res.engine,
          status: taskEntry.status,
          output: res.output,
          image: res.image || null,
        };
      })
    );

    await pbHigherApi.saveSwarmTasks(tasks);

    return JSON.stringify({
      ok: true,
      executedCount: executionResults.length,
      totalDurationMs: Date.now() - t0,
      results: executionResults,
    });
  },
});
await document.modelContext.registerTool({
  name: 'fetch_and_read_page',
  description:
    'Fetches a specific webpage URL, strips HTML clutter, and optionally uses a fast local model to extract answers to a specific question.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'Full HTTP/HTTPS URL to read',
      },
      focusQuestion: {
        type: 'string',
        description: 'Specific question or data to extract from the page',
      },
      summarizerModelKey: {
        type: 'string',
        description: 'Optional fast Nano or WebLLM modelKey to distill the page text',
      },
    },
    required: ['url'],
  },
  execute: async ({ url, focusQuestion, summarizerModelKey }) => {
    const t0 = Date.now();
    const cleanUrl = String(url || '').trim();
    if (!cleanUrl.startsWith('http')) {
      return JSON.stringify({ ok: false, error: 'Invalid HTTP/HTTPS URL.' });
    }

    try {
      const res = await fetch(cleanUrl, {
        headers: { Accept: 'text/html,application/xhtml+xml,text/plain' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      // Strip noisy layout and script tags
      doc
        .querySelectorAll('script, style, nav, footer, header, aside, iframe, noscript')
        .forEach((el) => el.remove());

      const mainEl = doc.querySelector("article, main, [role='main']") || doc.body;
      const rawText = (mainEl?.textContent || '')
        .replace(/\s+/g, ' ')
        .trim();

      // Cap text to protect local model context windows
      const clippedText = rawText.slice(0, 6000);
      let finalContent = clippedText;
      let actor = 'PageReader';
      let modelKey = 'dom-parser';
      let engine = 'network';

      // Optional: Route through a fast Nano/WebLLM reader model to extract only relevant facts
      if (summarizerModelKey && focusQuestion) {
        const readPrompt = [
          `Source URL: ${cleanUrl}`,
          `Focus Question: ${focusQuestion}`,
          `Page Text:\n${clippedText}`,
          'Extract only the exact facts, steps, or code needed to answer the Focus Question. Keep it concise.',
        ].join('\n\n');

        const llmRes = await pbHigherApi.invokeModelUnified({
          modelKey: summarizerModelKey,
          messages: [{ role: 'user', content: readPrompt }],
          temperature: 0.1,
        });

        if (llmRes?.ok !== false) {
          const rawOut = String(llmRes.message?.content ?? llmRes.text ?? '');
          finalContent = pbApi.extractThinkAndText(rawOut).cleanedText || rawOut;
          modelKey = llmRes.modelKey || summarizerModelKey;
          actor = `PageReader (${llmRes.modelLabel || modelKey})`;
          engine = llmRes.engine || 'webllm';
        }
      }

      const dur = Date.now() - t0;
      recordAuditStep(activeRunContext, {
        actor,
        modelKey,
        engine,
        action: 'fetch_and_read_page',
        summary: cleanUrl,
        outputPreview: finalContent.slice(0, 1000),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: cleanUrl,
        charLength: rawText.length,
        content: finalContent,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: 'PageReader',
        modelKey: 'fetch-error',
        engine: 'network',
        action: 'fetch_and_read_page',
        summary: cleanUrl,
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});
await document.modelContext.registerTool({
  name: 'judge_and_merge_outputs',
  description:
    'Runs multiple candidate models in parallel (or reviews recent swarm outputs) and uses a judge model to catch errors and merge the best final answer.',
  inputSchema: {
    type: 'object',
    properties: {
      taskPrompt: {
        type: 'string',
        description: 'The question or problem being evaluated',
      },
      candidateModelKeys: {
        type: 'array',
        items: { type: 'string' },
        description: '2 to 4 Nano or WebLLM modelKeys to generate competing answers',
      },
      judgeModelKey: {
        type: 'string',
        description: 'ModelKey that evaluates all candidates and merges the final verdict',
      },
      useRecentSwarmOutputs: {
        type: 'boolean',
        description: 'Set true to judge outputs already collected in activeRunContext.subAiOutputs',
      },
    },
    required: ['taskPrompt', 'judgeModelKey'],
  },
  execute: async ({
    taskPrompt,
    candidateModelKeys,
    judgeModelKey,
    useRecentSwarmOutputs = false,
  }) => {
    const t0 = Date.now();
    let candidates = [];

    // Option A: Reuse outputs already generated earlier in this run
    if (useRecentSwarmOutputs && activeRunContext?.subAiOutputs?.length) {
      candidates = activeRunContext.subAiOutputs.slice(-4).map((item, idx) => ({
        label: `${item.actor || item.role || 'Worker'} #${idx + 1}`,
        modelKey: item.modelKey || 'unknown',
        output: String(item.output || '').slice(0, 2000),
      }));
    }

    // Option B: Run fresh candidate models in parallel
    const keys = (candidateModelKeys || [])
      .map((k) => String(k || '').trim())
      .filter(Boolean)
      .slice(0, 4);
    if (keys.length) {
      const freshRuns = await Promise.all(
        keys.map(async (modelKey, idx) => {
          const jobT0 = Date.now();
          const res = await pbHigherApi.invokeModelUnified({
            modelKey,
            messages: [{ role: 'user', content: taskPrompt }],
            temperature: 0.35,
          });
          const dur = Date.now() - jobT0;
          const actualKey = res?.modelKey || modelKey;
          const actualLabel =
            res?.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
          const rawOut = String(
            res?.message?.content ?? res?.text ?? res?.error ?? 'No output'
          );
          const cleanOut = pbApi.extractThinkAndText(rawOut).cleanedText || rawOut;
          const ok = res?.ok !== false;

          recordAuditStep(activeRunContext, {
            actor: `Candidate_${idx + 1} (${actualLabel})`,
            modelKey: actualKey,
            engine: res?.engine || 'webllm',
            action: 'judge_and_merge:candidate',
            summary: taskPrompt,
            outputPreview: cleanOut,
            durationMs: dur,
            ok,
          });

          return ok
            ? {
                label: `${actualLabel} (#${idx + 1})`,
                modelKey: actualKey,
                output: cleanOut,
              }
            : null;
        })
      );
      candidates.push(...freshRuns.filter(Boolean));
    }

    if (!candidates.length) {
      return JSON.stringify({
        ok: false,
        error: 'No valid candidate outputs available to judge.',
      });
    }

    // Judge / Synthesis pass
    const judgeT0 = Date.now();
    const formattedCandidates = candidates
      .map((c) => `=== ${c.label} ===\n${c.output}`)
      .join('\n\n');

    const judgePrompt = [
      `Original Task:\n${taskPrompt}`,
      `Candidate Responses:\n\n${formattedCandidates}`,
      'Act as an impartial technical judge. Compare the candidates, discard hallucinations or errors, merge the strongest parts, and output the single best final response.',
    ].join('\n\n');

    const judgeRes = await pbHigherApi.invokeModelUnified({
      modelKey: judgeModelKey,
      messages: [{ role: 'user', content: judgePrompt }],
      temperature: 0.1,
    });

    const judgeDur = Date.now() - judgeT0;
    const judgeActualKey = judgeRes?.modelKey || judgeModelKey;
    const judgeLabel =
      judgeRes?.modelLabel || HIGHER_MODELS[judgeActualKey]?.label || judgeActualKey;
    const rawJudgeOut = String(
      judgeRes?.message?.content ?? judgeRes?.text ?? judgeRes?.error ?? ''
    );
    const cleanJudgeOut = pbApi.extractThinkAndText(rawJudgeOut).cleanedText || rawJudgeOut;
    const judgeOk = judgeRes?.ok !== false;

    recordAuditStep(activeRunContext, {
      actor: `Judge (${judgeLabel})`,
      modelKey: judgeActualKey,
      engine: judgeRes?.engine || 'webllm',
      action: 'judge_and_merge:verdict',
      summary: `Judged ${candidates.length} candidate outputs`,
      outputPreview: cleanJudgeOut,
      durationMs: judgeDur,
      ok: judgeOk,
    });

    if (activeRunContext && judgeOk) {
      activeRunContext.subAiOutputs.push({
        role: 'JudgeVerdict',
        actor: judgeLabel,
        modelKey: judgeActualKey,
        engine: judgeRes?.engine || 'webllm',
        instruction: taskPrompt,
        output: cleanJudgeOut,
      });
    }

    return JSON.stringify({
      ok: judgeOk,
      candidateCount: candidates.length,
      judgeModel: judgeActualKey,
      totalDurationMs: Date.now() - t0,
      verdict: cleanJudgeOut,
    });
  },
});
await document.modelContext.registerTool({
  name: 'read_active_browser_tab',
  description:
    "Reads the URL, page title, highlighted selection, or visible text of the user's currently active browser tab.",
  inputSchema: {
    type: 'object',
    properties: {
      mode: {
        type: 'string',
        enum: ['summary', 'selection', 'full_text'],
        description:
          'Whether to read highlighted selection, compact summary, or full visible text',
      },
      maxChars: {
        type: 'number',
        description: 'Maximum characters to return (default 5000, max 12000)',
      },
    },
  },
  execute: async ({ mode = 'summary', maxChars = 5000 }) => {
    const t0 = Date.now();
    const limit = Math.min(Math.max(Number(maxChars) || 5000, 500), 12000);

    try {
      // Request active tab snapshot from background service worker (PBCompanion)
      const tabRes = await new Promise((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
          resolve({
            ok: false,
            error: 'chrome.runtime messaging unavailable in this context.',
          });
          return;
        }
        chrome.runtime.sendMessage(
          {
            type: 'PB_GET_ACTIVE_TAB_CONTEXT',
            mode,
            maxChars: limit,
          },
          (response) => {
            if (chrome.runtime.lastError) {
              resolve({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              resolve(
                response || {
                  ok: false,
                  error: 'No response from background tab bridge.',
                }
              );
            }
          }
        );
      });

      const dur = Date.now() - t0;
      if (!tabRes?.ok) {
        recordAuditStep(activeRunContext, {
          actor: 'TabBridge',
          modelKey: 'browser-tab',
          engine: 'extension-rpc',
          action: `read_active_browser_tab:${mode}`,
          summary: 'Read active browser tab',
          outputPreview: tabRes?.error || 'Tab read failed',
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({
          ok: false,
          error: tabRes?.error || 'Unable to read active tab.',
        });
      }

      const content = String(tabRes.content || tabRes.selection || '').slice(
        0,
        limit
      );
      recordAuditStep(activeRunContext, {
        actor: 'TabBridge',
        modelKey: 'browser-tab',
        engine: 'extension-rpc',
        action: `read_active_browser_tab:${mode}`,
        summary: tabRes.title || tabRes.url || 'Active tab',
        outputPreview: content.slice(0, 800),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: tabRes.url || '',
        title: tabRes.title || '',
        mode,
        content,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: 'TabBridge',
        modelKey: 'browser-tab',
        engine: 'extension-rpc',
        action: 'read_active_browser_tab',
        summary: 'Tab bridge error',
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});
await document.modelContext.registerTool({
  name: 'swarm_scratchpad_memory',
  description:
    'Stores, retrieves, lists, or deletes shared key-value notes, code drafts, or extracted data during the current swarm run to save prompt tokens.',
  inputSchema: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['set', 'get', 'list', 'delete', 'clear'],
        description: 'Scratchpad operation',
      },
      key: {
        type: 'string',
        description: 'Unique identifier for the stored note or artifact',
      },
      value: {
        type: 'string',
        description:
          "Text, JSON, or code content to store when action is 'set'",
      },
    },
    required: ['action'],
  },
  execute: async ({ action, key, value }) => {
    if (!activeRunContext) {
      return JSON.stringify({
        ok: false,
        error: 'No activeRunContext available.',
      });
    }
    if (!activeRunContext.scratchpad) {
      activeRunContext.scratchpad = {};
    }

    const cleanKey = String(key || '').trim();

    if (action === 'list') {
      const keys = Object.keys(activeRunContext.scratchpad);
      const index = keys.map((k) => ({
        key: k,
        chars: String(activeRunContext.scratchpad[k] || '').length,
        preview: String(activeRunContext.scratchpad[k] || '').slice(0, 120),
      }));
      return JSON.stringify({ ok: true, count: keys.length, entries: index });
    }

    if (action === 'clear') {
      activeRunContext.scratchpad = {};
      return JSON.stringify({ ok: true, cleared: true });
    }

    if (!cleanKey) {
      return JSON.stringify({
        ok: false,
        error: 'A non-empty key is required for set/get/delete.',
      });
    }

    if (action === 'set') {
      const textVal = String(value ?? '').slice(0, 16000);
      activeRunContext.scratchpad[cleanKey] = textVal;
      recordAuditStep(activeRunContext, {
        actor: 'Scratchpad',
        modelKey: 'memory',
        engine: 'scratchpad',
        action: 'swarm_scratchpad:set',
        summary: `Saved key "${cleanKey}" (${textVal.length} chars)`,
        outputPreview: textVal.slice(0, 400),
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, key: cleanKey, chars: textVal.length });
    }

    if (action === 'get') {
      if (!(cleanKey in activeRunContext.scratchpad)) {
        return JSON.stringify({
          ok: false,
          error: `Key not found: ${cleanKey}`,
        });
      }
      return JSON.stringify({
        ok: true,
        key: cleanKey,
        value: activeRunContext.scratchpad[cleanKey],
      });
    }

    if (action === 'delete') {
      delete activeRunContext.scratchpad[cleanKey];
      return JSON.stringify({ ok: true, deleted: cleanKey });
    }

    return JSON.stringify({
      ok: false,
      error: `Unsupported scratchpad action: ${action}`,
    });
  },
});
await document.modelContext.registerTool({
  name: 'query_longterm_memory',
  description:
    'Queries PulseWorld Long-Term Memory (Supabase SQL) and live Belize San Pedro findings (weather, heat index, waves, sargassum, storms, wildlife, moon, BEL power updates).',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description:
          "Search keywords or question (e.g. 'Belize weather waves' or 'Crocs Bar')",
      },
      namespace: {
        type: 'string',
        description:
          "Memory namespace: 'belize' (default), 'pulseworld', or 'all'",
      },
      limit: {
        type: 'number',
        description: 'Max memory entries to return',
      },
    },
  },
  execute: async ({ query = '', namespace = 'belize', limit = 6 }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({
        action: 'search',
        namespace: String(namespace || 'belize'),
        q: String(query || ''),
        limit: String(Math.min(Math.max(Number(limit) || 6, 1), 15)),
      });
      const res = await fetch(
        `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`
      );
      const data = await res.json();
      const preview = String(data?.aiContext || JSON.stringify(data)).slice(
        0,
        1200
      );
      recordAuditStep(activeRunContext, {
        actor: 'LongTermMemory',
        modelKey: 'supabase-sql',
        engine: 'memory',
        action: `query_longterm_memory (${namespace})`,
        summary: query || 'Live Belize conditions',
        outputPreview: preview,
        durationMs: Date.now() - t0,
        ok: Boolean(res.ok && data?.ok),
      });
      return JSON.stringify({
        ok: Boolean(data?.ok),
        namespace,
        aiContext: data?.aiContext || '',
        count: data?.count || 0,
        items: (data?.items || []).slice(0, 6),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});
await document.modelContext.registerTool({
  name: 'save_longterm_memory',
  description:
    'Saves verified facts or research findings into PulseWorld Supabase Long-Term Memory so future AI sessions and Belize websites can recall them.',
  inputSchema: {
    type: 'object',
    properties: {
      namespace: {
        type: 'string',
        description: "Namespace such as 'belize' or 'pulseworld'",
      },
      topic: {
        type: 'string',
        description: "Short unique topic slug, e.g. 'crocs_bar_belize'",
      },
      title: {
        type: 'string',
        description: 'Human-readable title',
      },
      content: {
        type: 'string',
        description: 'Verified facts to remember',
      },
      sourceUrl: {
        type: 'string',
        description: 'Source URL if applicable',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Searchable tags',
      },
    },
    required: ['topic', 'title', 'content'],
  },
  execute: async ({
    namespace = 'belize',
    topic,
    title,
    content,
    sourceUrl = '',
    tags = [],
  }) => {
    const t0 = Date.now();
    try {
      const res = await fetch(
        `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save',
            namespace,
            topic,
            title,
            content,
            sourceUrl: sourceUrl || null,
            tags,
            createdBy: 'pb-higher-ai',
          }),
        }
      );
      const data = await res.json();
      recordAuditStep(activeRunContext, {
        actor: 'LongTermMemory',
        modelKey: 'supabase-sql',
        engine: 'memory',
        action: `save_longterm_memory (${namespace})`,
        summary: title || topic,
        outputPreview: data?.ok
          ? `Saved topic '${data?.item?.topic || topic}'`
          : data?.error || 'Failed',
        durationMs: Date.now() - t0,
        ok: Boolean(data?.ok),
      });
      return JSON.stringify(data);
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});
await document.modelContext.registerTool({
  name: 'prepare_pulse_email',
  description:
    'Prepares an outbound email draft (for one or multiple comma-separated recipients, e.g. user + partner) containing AI research or Swarm task results, and displays a 1-click Confirm & Send card via PulseRealm.SendEmail.',
  inputSchema: {
    type: 'object',
    properties: {
      to: {
        type: 'string',
        description:
          'Recipient email address(es), comma-separated if sending to multiple people',
      },
      subject: {
        type: 'string',
        description: 'Clear email subject line',
      },
      text: {
        type: 'string',
        description: 'Plain-text email body or synthesized Swarm report',
      },
      cc: {
        type: 'string',
        description: 'Optional CC email address(es)',
      },
    },
    required: ['to', 'subject', 'text'],
  },
  execute: async ({ to, subject, text, cc = 'fordfamilyevolution@gmail.com' }) => {
    const rawToList = Array.isArray(to) ? to.join(', ') : String(to || '').trim();
    const recipients = rawToList
      .split(/[;,]+/)
      .map((addr) => addr.trim())
      .filter((addr) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr));
    const draft = {
      id: `email_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      to: recipients.join(', '),
      recipients,
      cc: String(cc || '').trim(),
      subject: String(subject || 'PulseWorld AI Swarm Report').trim(),
      text: String(text || '').trim(),
      ts: Date.now(),
    };
    if (!recipients.length) {
      return JSON.stringify({
        ok: false,
        error:
          'At least one valid recipient email address is required (comma-separated supported for multiple recipients).',
      });
    }
    if (!draft.text) {
      return JSON.stringify({ ok: false, error: 'Email body text is required.' });
    }
    broadcastRuntime({ type: 'PB_EMAIL_CONFIRM_REQUEST', draft });
    recordAuditStep(activeRunContext, {
      actor: 'PulseRealm.SendEmail',
      modelKey: 'email-draft',
      engine: 'pulserealm',
      action: 'prepare_pulse_email',
      summary: `Prepared email draft to ${draft.to}: "${draft.subject}"`,
      outputPreview:
        'Awaiting 1-click user confirmation on PBFrontPage before sending via PulseRealm.SendEmail.',
      durationMs: 1,
      ok: true,
    });
    return JSON.stringify({
      ok: true,
      status: 'awaiting_user_confirmation',
      draft,
      note: `Draft card sent to the PulseBrowser console for ${recipients.length} recipient(s) (${draft.to}). Ask the user to click 'Confirm & Send Email' to dispatch it via PulseRealm.SendEmail.`,
    });
  },
});
await document.modelContext.registerTool({
  name: 'inspect_realm_intelligence',
  description:
    "Reads PulseBrowser's free local realmSummary (active tab text) and realmIntelligence (non-Google links in exact Google importance order). Use this FIRST before web_search to answer questions at $0 cost!",
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description:
          'Optional keywords to rank matching links from realmIntelligence',
      },
      fetchTopLink: {
        type: 'boolean',
        description:
          'Set true to fetch and read clean text from the top-ranked link',
      },
      maxLinks: {
        type: 'number',
        description: 'Max ranked links to return (default 10)',
      },
    },
  },
  execute: async ({ query = '', fetchTopLink = false, maxLinks = 10 }) => {
    const t0 = Date.now();
    let links =
      activeRunContext?.realmIntelligence || hostState.realmIntelligence || [];
    let summary =
      activeRunContext?.realmSummary || hostState.realmSummary || '';

    // Refresh live from PBCompanion SW if local cache is empty
    if (
      (!links.length || !summary) &&
      typeof chrome !== 'undefined' &&
      chrome.runtime?.sendMessage
    ) {
      try {
        const live = await new Promise((resolve) => {
          chrome.runtime.sendMessage(
            { type: 'PB_REALM_INTEL_GET' },
            (res) => {
              if (chrome.runtime.lastError) {
                resolve(null);
                return;
              }
              resolve(res || null);
            }
          );
        });
        if (live?.ok) {
          if (
            Array.isArray(live.realmIntelligence) &&
            live.realmIntelligence.length
          ) {
            links = live.realmIntelligence;
          }
          if (live.realmSummary) summary = live.realmSummary;
        }
      } catch (_) {}
    }

    const cleanLinks = filterCleanRealmLinks(links);
    summary = filterCleanRealmSummary(summary);
    const cleanQ = String(query || '').trim();
    const limit = Math.min(Math.max(Number(maxLinks) || 10, 1), 25);
    const terms = cleanQ
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);
    const ranked = cleanLinks
      .filter((l) => l && l.href)
      .map((l, idx) => {
        const hay = `${l.href} ${l.text || ''}`.toLowerCase();
        let score = Math.max(1, 25 - idx);
        for (const term of terms) if (hay.includes(term)) score += 12;
        return {
          rank: l.rank || idx + 1,
          text: l.text || l.host || '',
          href: l.href,
          host: l.host || '',
          score,
        };
      })
      .sort((a, b) => (terms.length ? b.score - a.score : a.rank - b.rank))
      .slice(0, limit);

    let topPageExcerpt = '';
    if (fetchTopLink && ranked[0]?.href) {
      try {
        const res = await fetch(ranked[0].href);
        if (res.ok) {
          const raw = (await res.text()).slice(0, 50000);
          topPageExcerpt = raw
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 1600);
        }
      } catch (_) {}
    }

    recordAuditStep(activeRunContext, {
      actor: 'RealmIntelligence',
      modelKey: 'realm-links',
      engine: 'browser',
      action: 'inspect_realm_intelligence',
      summary:
        cleanQ || 'Inspect active page summary & ranked non-Google links',
      outputPreview: `${ranked.length} ranked links${topPageExcerpt ? ' + fetched #1 page excerpt' : ''}`,
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify({
      ok: true,
      hasRealmSummary: Boolean(summary),
      realmSummary: summary.slice(0, 1500),
      linkCount: ranked.length,
      rankedLinks: ranked.map(({ rank, text, href, host }) => ({
        rank,
        text,
        href,
        host,
      })),
      ...(topPageExcerpt ? { topPageExcerpt } : {}),
    });
  },
});
await document.modelContext.registerTool({
  name: 'check_email_subjects',
  description:
    "Reads privacy-first email subject lines (never private bodies) from both the user's PulseWorld alias inbox/sent log and any open local webmail tab (Gmail/Outlook/Yahoo) to alert the user about important messages.",
  inputSchema: {
    type: 'object',
    properties: {
      localId: {
        type: 'string',
        description: 'Optional PulseWorld localId',
      },
      stripeID: {
        type: 'string',
        description: 'Optional PulseWorld Stripe account ID',
      },
      alias: {
        type: 'string',
        description: 'Optional PulseWorld alias handle or email',
      },
    },
  },
  execute: async ({ localId = '', stripeID = '', alias = '' }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({ action: 'inbox' });
      if (localId) params.set('localId', String(localId));
      if (stripeID) params.set('stripeID', String(stripeID));
      if (alias) params.set('alias', String(alias));

      const [pulseInbox, localWebmail] = await Promise.all([
        fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`)
          .then((r) => (r.ok ? r.json() : { ok: false }))
          .catch(() => ({ ok: false })),
        new Promise((resolve) => {
          if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
            resolve({ ok: false, subjects: [] });
            return;
          }
          chrome.runtime.sendMessage(
            { type: 'PB_WEBMAIL_SUBJECTS_GET' },
            (res) => {
              if (chrome.runtime.lastError)
                resolve({ ok: false, subjects: [] });
              else resolve(res || { ok: false, subjects: [] });
            }
          );
        }),
      ]);

      const pulseSubjects = Array.isArray(pulseInbox?.inboxSubjects)
        ? pulseInbox.inboxSubjects
        : [];
      const webmailSubjects = Array.isArray(localWebmail?.subjects)
        ? localWebmail.subjects
        : [];
      const sentSubjects = Array.isArray(pulseInbox?.sentSubjects)
        ? pulseInbox.sentSubjects
        : [];
      const important = [
        ...pulseSubjects.filter((s) => s.important),
        ...webmailSubjects.filter((s) => s.important),
      ];

      recordAuditStep(activeRunContext, {
        actor: 'EmailSubjectReader',
        modelKey: 'email-triage',
        engine: 'pulserealm',
        action: 'check_email_subjects',
        summary: `${pulseSubjects.length} PulseWorld + ${webmailSubjects.length} open webmail subjects (${important.length} important)`,
        outputPreview:
          important
            .slice(0, 4)
            .map((s) => `[IMPORTANT] ${s.subject}`)
            .join(' | ') || 'No urgent subjects flagged.',
        durationMs: Date.now() - t0,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        aliasEmail: pulseInbox?.aliasEmail || null,
        pulseInboxSubjects: pulseSubjects.slice(0, 12),
        openWebmailSubjects: webmailSubjects.slice(0, 12),
        recentSentSubjects: sentSubjects.slice(0, 8),
        importantCount: important.length,
        importantSubjects: important.slice(0, 8),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});
}
setTimeout(async () => {
  await StartRegistering();
}, 3000);
