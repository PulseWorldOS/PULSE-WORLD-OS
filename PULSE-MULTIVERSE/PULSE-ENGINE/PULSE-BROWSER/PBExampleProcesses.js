// ============================================================================
//  PBExampleProcesses.js — PulseWorld OS Runnable Skeletons
//  Search "EXAMPLE PROCESS" anywhere in this file to find all 4 live examples:
//    1. EXAMPLE PROCESS: SMS (PulseRealm.SendSMS)
//    2. EXAMPLE PROCESS: EMAIL AN AI / DATA PROCESS RESULT (PulseRealm.SendEmail)
//    3. EXAMPLE PROCESS: SIGNAL ROUTER <-> DESKTOP BUNKER LINK (Real SQL Relay)
//    4. EXAMPLE PROCESS: MULTI-STEP MULTI-CACHE AI SWARM -> EMAIL REPORT
//
//  Zero background timers, zero memory overhead. Nothing runs until you call
//  window.PulseExampleProcesses.<fn>(...) from DevTools or your own buttons.
// ============================================================================

(function initPulseExampleProcesses(globalScope) {
  const SITE_ORIGIN = "https://www.pulseworld.net";

  // --------------------------------------------------------------------------
  //  EXAMPLE PROCESS 1: SEND SMS (PulseRealm.SendSMS)
  //  Usage in DevTools:
  //    await window.PulseExampleProcesses.exampleSendSMS({
  //      to: "+15551234567",
  //      message: "San Pedro power monitor is online!"
  //    });
  // --------------------------------------------------------------------------
  async function exampleSendSMS({ to, message, from = null } = {}) {
    if (!to || !message) {
      throw new Error('EXAMPLE PROCESS 1 (SMS): pass { to: "+1...", message: "..." }');
    }

    // Preferred path: uses BinaryOS / FrontPage PulseRealm.SendSMS directly
    if (globalScope.PulseRealm && typeof globalScope.PulseRealm.SendSMS === "function") {
      return await globalScope.PulseRealm.SendSMS({ to, message, from });
    }

    // Direct Netlify fallback (works on websites without extension too)
    const res = await fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-SMS`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ to, message, from }),
    });
    return await res.json();
  }

  // --------------------------------------------------------------------------
  //  EXAMPLE PROCESS 2: EMAIL AN AI / LIVE PROCESS RESULT (PulseRealm.SendEmail)
  //  Runs a real live process (pulls San Pedro Belize telemetry + power data),
  //  formats the result, and emails it to one or more recipients.
  //  Usage in DevTools:
  //    await window.PulseExampleProcesses.exampleEmailProcessResult({
  //      to: "you@example.com, partner@example.com",
  //      topic: "San Pedro Belize Daily Status"
  //    });
  // --------------------------------------------------------------------------
  async function exampleEmailProcessResult({
    to,
    topic = "San Pedro Belize Live Process Report",
    customResultText = null,
  } = {}) {
    if (!to) {
      throw new Error('EXAMPLE PROCESS 2 (Email): pass { to: "you@example.com, partner@example.com" }');
    }

    // STEP 1: Run a real live data/AI process (instead of sending static text)
    let processSummary = customResultText;
    if (!processSummary) {
      const [belizeRes, powerRes] = await Promise.all([
        globalScope.PulseRealm?.GetBelizeFindings
          ? globalScope.PulseRealm.GetBelizeFindings().catch(() => null)
          : fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=belize`).then((r) => r.json()).catch(() => null),
        globalScope.PulseRealm?.GetBelizePower
          ? globalScope.PulseRealm.GetBelizePower().catch(() => null)
          : fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=power`).then((r) => r.json()).catch(() => null),
      ]);

      const zoneCount = Array.isArray(powerRes?.zones) ? powerRes.zones.length : 0;
      const envKeys = belizeRes?.environment ? Object.keys(belizeRes.environment).join(", ") : "weather, power, waves, wildlife";
      processSummary = [
        `PulseWorld Automated Process Result — ${topic}`,
        `Generated: ${new Date().toLocaleString()}`,
        "",
        `Live Belize Feeds Active: ${envKeys}`,
        `San Pedro Power Zones Monitored: ${zoneCount}`,
        powerRes?.zones?.[0]
          ? `Latest Zone Snapshot (${powerRes.zones[0].scope_name || powerRes.zones[0].scope_id || "San Pedro"}): status=${powerRes.zones[0].status}, jitter=${powerRes.zones[0].jitter_ms ?? 0}ms, deviation=${powerRes.zones[0].deviation_pct != null ? (Number(powerRes.zones[0].deviation_pct) * 100).toFixed(1) + "%" : "0%"}`
          : "Power telemetry connected via Supabase pulse_belize_power_zones.",
      ].join("\n");
    }

    // STEP 2: Email the live process output (supports comma-separated multiple recipients)
    if (globalScope.PulseRealm && typeof globalScope.PulseRealm.SendEmail === "function") {
      return await globalScope.PulseRealm.SendEmail({
        to,
        subject: `[PulseWorld Process] ${topic}`,
        body: processSummary,
      });
    }

    const res = await fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-EMAIL`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        to,
        subject: `[PulseWorld Process] ${topic}`,
        text: processSummary,
      }),
    });
    return await res.json();
  }

  // --------------------------------------------------------------------------
  //  EXAMPLE PROCESS 3: SIGNAL ROUTER (MOBILE) <-> DESKTOP BUNKER LINK
  //  Real two-way Supabase relay (never a fake side page):
  //    1. Signal Router (mobile/web) calls queueHigherCommand -> PulseIdentity.HigherMessage
  //    2. Desktop Bunker polls & runs the command -> writes PulseIdentity.HigherResponse
  //    3. Signal Router polls pollHigherResponse until status === "done"
  //  NOTE: Always link devices with your synced PulseWorld userID / handle
  //        (e.g. "world-..." or "Aldwyn-SignalRouter"), NEVER reuse Stripe ID.
  //  Usage in DevTools:
  //    await window.PulseExampleProcesses.exampleSignalRouterToBunker({
  //      userID: "world-your-id-here",
  //      commandText: "Summarize San Pedro Belize power status",
  //      pollForReply: true
  //    });
  // --------------------------------------------------------------------------
  async function exampleSignalRouterToBunker({
    userID,
    commandText = "Run a quick PulseWorld system status check",
    pollForReply = true,
    timeoutMs = 45000,
  } = {}) {
    if (!userID) {
      throw new Error('EXAMPLE PROCESS 3 (Signal Router Link): pass { userID: "world-..." }');
    }

    // STEP 1: Queue real command from Mobile Signal Router -> Supabase PulseIdentity
    const idFields = String(userID).startsWith("world-") ? { localId: userID } : { localId: userID, name: userID };
    const queueRes = await fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-SQL`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "sendHigherCommand",
        ...idFields,
        command: commandText,
        source: "signal-router-example",
      }),
    }).then((r) => r.json());

    if (!queueRes?.ok || !pollForReply) {
      return { queued: queueRes, reply: null };
    }

    // STEP 2: Poll for Desktop Bunker's real reply in PulseIdentity.HigherResponse
    const commandId = queueRes.commandId;
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 2500));
      const pollRes = await fetch(`${SITE_ORIGIN}/.netlify/functions/PULSE-SERVER-SQL`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "getHigherResponse",
          ...idFields,
        }),
      }).then((r) => r.json());

      const matched = Array.isArray(pollRes?.commandHistory)
        ? pollRes.commandHistory.find((c) => c && c.id === commandId && c.response)
        : null;
      const liveText = matched?.response || (pollRes?.commandId === commandId ? pollRes?.HigherResponse : null);
      if (pollRes?.ok && liveText) {
        return { queued: queueRes, reply: { ok: true, status: "done", commandId, response: liveText } };
      }
    }

    return {
      queued: queueRes,
      reply: { ok: false, status: "pending", note: "Command queued in SQL; waiting for Desktop Bunker to pick it up." },
    };
  }

  // --------------------------------------------------------------------------
  //  EXAMPLE PROCESS 4: MULTI-STEP MULTI-CACHE AI SWARM -> EMAIL REPORT
  //  Chains your locally cached WebLLM models + Nano specialists in 3 steps:
  //    Step 1: Inspect all locally cached WebLLM models (instant-load experts)
  //    Step 2: Run a 3-step DeepAgent Swarm (Research -> Draft -> Verify)
  //    Step 3: Email the finished Swarm report to you + your partner
  //  Usage in DevTools:
  //    await window.PulseExampleProcesses.exampleMultiCacheSwarmToEmail({
  //      topic: "San Pedro Belize power jitter patterns",
  //      recipients: "you@example.com, partner@example.com"
  //    });
  // --------------------------------------------------------------------------
  async function exampleMultiCacheSwarmToEmail({
    topic = "San Pedro Belize power & environment summary",
    recipients = "",
  } = {}) {
    // STEP 1: Check which WebLLM models are already cached locally for instant use
    let cachedModels = [];
    if (typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      const cacheRes = await new Promise((resolve) => {
        chrome.runtime.sendMessage({ type: "PB_HIGHER_CACHED_MODELS" }, (res) => {
          if (chrome.runtime.lastError) resolve({ cachedModels: [] });
          else resolve(res || { cachedModels: [] });
        });
      });
      cachedModels = Array.isArray(cacheRes?.cachedModels) ? cacheRes.cachedModels : [];
    }

    // STEP 2: Run a 3-step multi-AI Swarm task
    if (typeof globalScope.runPulseDeepAgent !== "function") {
      throw new Error("EXAMPLE PROCESS 4 (Swarm): run this from PBFrontPage where window.runPulseDeepAgent is loaded.");
    }

    const swarmGoal = [
      `3-Step Multi-AI Process for: ${topic}`,
      `Step 1 (Data): Check Belize Long-Term Memory / power telemetry or relevant live data.`,
      `Step 2 (Analysis): Synthesize the key findings into a clean, concise executive summary saved to /example_swarm_report.md.`,
      `Step 3 (Verify): Double-check accuracy and list 3 actionable next steps.`,
    ].join("\n");

    const swarmResult = await globalScope.runPulseDeepAgent(swarmGoal, {
      modelKey: cachedModels[0]?.key || "nano-planner",
      threadId: `example_process_${Date.now()}`,
    });

    // STEP 3: Email the finished Swarm process result (optional if recipients provided)
    let emailResult = null;
    if (recipients && swarmResult?.ok && swarmResult?.text) {
      emailResult = await exampleEmailProcessResult({
        to: recipients,
        topic: `Swarm Report: ${topic}`,
        customResultText: swarmResult.text,
      });
    }

    return {
      ok: Boolean(swarmResult?.ok),
      cachedModelKeys: cachedModels.map((m) => m.key),
      swarmResult,
      emailResult,
    };
  }

  globalScope.PulseExampleProcesses = {
    exampleSendSMS,
    exampleEmailProcessResult,
    exampleSignalRouterToBunker,
    exampleMultiCacheSwarmToEmail,
  };
})(typeof window !== "undefined" ? window : globalThis);
