// ============================================================================
// PULSE-MULTIVERSE/PULSE-BELIZE-AI-BRIDGE.js
// Drop-in Belize AI Nano + Long-Term Memory Bridge for any Belize Website
//
// Usage on Aldwyn's brother's Belize website (e.g. Crocs Bar / San Pedro site):
//   <script src="https://www.pulseworld.net/PULSE-BELIZE-AI-BRIDGE.js"></script>
//   <script>
//     const answer = await PulseBelizeAI.ask("How are the waves and weather in San Pedro today?");
//     const live   = await PulseBelizeAI.getConditions();
//     await PulseBelizeAI.teach({ topic: "crocs_hours", title: "Crocs Bar Hours", content: "Open daily 11am-10pm at Boca del Rio." });
//   </script>
// ============================================================================
(function initPulseBelizeAIBridge(global) {
  const DEFAULT_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY";

  function createBridge(config = {}) {
    const apiBase = String(config.apiBase || DEFAULT_API).replace(/\/+$/, "");
    const defaultNamespace = String(config.namespace || "belize").trim().toLowerCase();
    const systemPrompt =
      config.systemPrompt ||
      "You are the friendly local Belize AI Guide powered by PulseWorld OS. Answer accurately using the live San Pedro / Ambergris Caye Belize conditions and long-term memory facts provided. Keep answers helpful, concise, and grounded in the supplied data.";

    let cachedSession = null;

    async function getConditions(refresh = false) {
      const url = `${apiBase}?action=belize${refresh ? "&refresh=1" : ""}`;
      const res = await fetch(url);
      return await res.json();
    }

    async function searchMemory(query = "", opts = {}) {
      const params = new URLSearchParams({
        action: "search",
        namespace: opts.namespace || defaultNamespace,
        q: String(query || ""),
        limit: String(opts.limit || 8)
      });
      const res = await fetch(`${apiBase}?${params.toString()}`);
      return await res.json();
    }

    async function teach(entry = {}) {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          namespace: entry.namespace || defaultNamespace,
          topic: entry.topic,
          title: entry.title,
          content: entry.content,
          sourceUrl: entry.sourceUrl || (typeof location !== "undefined" ? location.href : null),
          tags: entry.tags || ["belize"],
          createdBy: entry.createdBy || "belize-web-widget"
        })
      });
      return await res.json();
    }

    async function reportWildlife({ animal, lat, lng, notes, source = "website" } = {}) {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sighting", animal, lat, lng, notes, source })
      });
      return await res.json();
    }

    async function getPower(limit = 40) {
      const res = await fetch(`${apiBase}?action=power&limit=${encodeURIComponent(limit)}`);
      return await res.json();
    }

    async function recordPowerSample({ scopeId = "sanpedro_global", rate, jitterMs = 0, source = "website", notes = null } = {}) {
      const res = await fetch(apiBase, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "power_sample", scopeId, rate, jitterMs, source, notes })
      });
      return await res.json();
    }

    async function getWildlife() {
      const res = await fetch(`${apiBase}?action=wildlife`);
      return await res.json();
    }

    async function getNanoSession() {
      if (cachedSession) return cachedSession;
      if (typeof LanguageModel === "undefined" || typeof LanguageModel.availability !== "function") {
        return null;
      }
      const avail = await LanguageModel.availability().catch(() => "unavailable");
      if (avail === "unavailable") return null;
      cachedSession = await LanguageModel.create({
        initialPrompts: [{ role: "system", content: systemPrompt }],
        systemPrompt,
        expectedOutputs: [{ type: "text", languages: ["en"] }]
      });
      return cachedSession;
    }

    async function ask(question, opts = {}) {
      const cleanQ = String(question || "").trim();
      if (!cleanQ) return { ok: false, error: "Question is required." };

      const mem = await searchMemory(cleanQ, opts);
      const context = mem?.aiContext || mem?.liveBelize?.aiSummary || "";

      const session = await getNanoSession();
      if (!session) {
        return {
          ok: true,
          engine: "belize-memory-fallback",
          answer: context || "Live Belize data retrieved, but Chrome built-in Gemini Nano is unavailable on this browser.",
          context,
          memory: mem
        };
      }

      const fullPrompt =
        (context ? `${context}\n\n` : "") +
        `[VISITOR QUESTION]\n${cleanQ}\n\nAnswer clearly using the live Belize facts above.`;

      const answer = await session.prompt(fullPrompt);
      return {
        ok: true,
        engine: "chrome-gemini-nano",
        answer: String(answer || "").trim(),
        context,
        memory: mem
      };
    }

    return {
      apiBase,
      namespace: defaultNamespace,
      getConditions,
      getPower,
      recordPowerSample,
      getWildlife,
      searchMemory,
      teach,
      reportWildlife,
      ask
    };
  }

  const defaultBridge = createBridge();
  global.PulseBelizeAI = Object.assign(defaultBridge, { create: createBridge });
  global.PulseRealm = global.PulseRealm || {};
  global.PulseRealm.BelizeAI = global.PulseBelizeAI;
})(typeof globalThis !== "undefined" ? globalThis : window);
