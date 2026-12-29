// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-WEBSEARCH.js
// Global Free-First Web Search + Optional Addons (Belize addon) + Tavily Proxy
//
// Search Waterfall (lowest cost first — saves Tavily credits automatically!):
//   Tier 0 (Optional Addon): Belize SQL/Memory addon ONLY when requested or matched
//   Tier 1: realmLinks (Google-ranked links captured by PulseBrowser PBContent.js)
//   Tier 2: Free Global Web — DDG Instant, DDG HTML Lite, Wikipedia REST, HN Algolia
//   Tier 3: Secure Tavily REST API (https://api.tavily.com/search) when mode is
//           "research" | "tavily", or auto-fallback if enabled & results are thin
// ============================================================================

import { getSupabaseAdmin, jsonResponse, parseBody } from "./_shared/pulse-domains.js";

const TAVILY_ENDPOINT = "https://api.tavily.com/search";
const EARNER_NOISE_HOST_RE = /(?:neurolov\.tech|mellowtel\.com|olostep\.com|mellow\.tel)/i;
const BELIZE_QUERY_RE =
  /(?:belize|san\s*pedro|ambergris|caye|crocsbar|crocs\s+bar|sargassum|hol\s*chan|boca\s*del\s*rio|secret\s*beach|\bbel\s+power\b)/i;

function stripHtmlToText(html = "", maxChars = 700) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxChars);
}

function extractTitle(html = "") {
  const m = String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? stripHtmlToText(m[1], 140) : "";
}

function extractMetaDescription(html = "") {
  const m =
    String(html || "").match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    String(html || "").match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    String(html || "").match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  return m ? stripHtmlToText(m[1], 320) : "";
}

function isSafePublicHttpUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const h = u.hostname.toLowerCase();
    if (
      h === "localhost" ||
      h === "127.0.0.1" ||
      h === "0.0.0.0" ||
      h === "::1" ||
      h.endsWith(".local") ||
      /^10\./.test(h) ||
      /^192\.168\./.test(h) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(h) ||
      /^169\.254\./.test(h)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSnippetFromUrl(rawUrl, fallbackTitle = "", timeoutMs = 4500) {
  if (!isSafePublicHttpUrl(rawUrl)) return null;
  try {
    const res = await fetchWithTimeout(
      rawUrl,
      {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; PulseWorldOS/1.0; +https://www.pulseworld.net)",
          Accept: "text/html,application/xhtml+xml,text/plain;q=0.9"
        }
      },
      timeoutMs
    );
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") || "";
    if (!/text|html|json|xml/i.test(contentType)) return null;
    const raw = (await res.text()).slice(0, 60000);
    const title = extractTitle(raw) || fallbackTitle || rawUrl;
    const metaDesc = extractMetaDescription(raw);
    const bodyText = stripHtmlToText(raw, 480);
    const snippet = metaDesc ? `${metaDesc} — ${bodyText}`.slice(0, 520) : bodyText;
    if (!snippet || snippet.length < 25) return null;
    return { title, url: rawUrl, snippet };
  } catch {
    return null;
  }
}

/**
 * Tier 1: Rank & extract snippets from PulseBrowser's realmIntelligence
 */
async function searchViaRealmLinks(query, realmLinks = [], limit = 3) {
  if (!Array.isArray(realmLinks) || realmLinks.length === 0) return [];
  const stopWords = new Set([
    "the", "and", "for", "with", "about", "what", "when", "where", "how",
    "are", "you", "this", "that", "from", "tell", "know"
  ]);
  const terms = String(query || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));
  if (terms.length === 0) return [];

  const ranked = realmLinks
    .filter(
      (item) =>
        item &&
        typeof item.href === "string" &&
        isSafePublicHttpUrl(item.href) &&
        !EARNER_NOISE_HOST_RE.test(item.href)
    )
    .map((item, idx) => {
      const hay = `${item.href} ${item.text || ""}`.toLowerCase();
      let keywordHits = 0;
      for (const t of terms) {
        if (hay.includes(t)) keywordHits++;
      }
      const score = keywordHits > 0 ? keywordHits * 15 + Math.max(1, 20 - idx) : 0;
      return { ...item, rank: item.rank || idx + 1, keywordHits, score };
    })
    .filter((item) => item.keywordHits > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(limit, 3));

  const fetched = await Promise.all(
    ranked.map(async (item) => {
      const hit = await fetchSnippetFromUrl(item.href, item.text || "", 4500);
      if (hit) return { ...hit, source: "realmIntelligence", googleRank: item.rank };
      if (item.text && item.text.length >= 4) {
        return {
          title: item.text,
          url: item.href,
          snippet: `Google-ranked link #${item.rank}: ${item.text} (${item.href})`,
          source: "realmIntelligence",
          googleRank: item.rank
        };
      }
      return null;
    })
  );

  return fetched.filter(Boolean);
}

/**
 * Tier 2A: Free DuckDuckGo Instant Answer JSON API
 */
async function searchDuckDuckGoInstant(query) {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetchWithTimeout(url, { headers: { "User-Agent": "PulseWorldOS-WebSearch/1.0" } }, 4500);
    if (!res.ok) return [];
    const data = await res.json();
    const hits = [];
    if (data.AbstractText) {
      hits.push({
        title: data.Heading || query,
        url: data.AbstractURL || "",
        snippet: String(data.AbstractText).slice(0, 500),
        source: "ddg-instant"
      });
    }
    if (Array.isArray(data.RelatedTopics)) {
      for (const rt of data.RelatedTopics.slice(0, 4)) {
        if (rt?.Text && rt?.FirstURL) {
          hits.push({
            title: String(rt.Text).split(" - ")[0].slice(0, 120),
            url: rt.FirstURL,
            snippet: String(rt.Text).slice(0, 400),
            source: "ddg-instant"
          });
        }
      }
    }
    return hits;
  } catch {
    return [];
  }
}

/**
 * Tier 2B: Free DuckDuckGo HTML Lite
 */
async function searchDuckDuckGoHtml(query, limit = 5) {
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetchWithTimeout(
      url,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
          Accept: "text/html"
        }
      },
      5500
    );
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const linkRe = /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    const snipRe = /<(?:a|div|span)[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/gi;

    const links = [...html.matchAll(linkRe)];
    const snips = [...html.matchAll(snipRe)];

    for (let i = 0; i < Math.min(links.length, limit); i++) {
      let href = links[i][1] || "";
      const uddg = href.match(/[?&]uddg=([^&]+)/i);
      if (uddg) {
        try {
          href = decodeURIComponent(uddg[1]);
        } catch {}
      }
      if (href.startsWith("//")) href = "https:" + href;
      const title = stripHtmlToText(links[i][2], 140);
      const snippet = snips[i] ? stripHtmlToText(snips[i][1], 420) : "";
      if (title && (snippet || href)) {
        results.push({ title, url: href, snippet: snippet || title, source: "ddg-html" });
      }
    }
    return results;
  } catch {
    return [];
  }
}

/**
 * Tier 2C: Free Wikipedia REST Search API (global encyclopedia grounding)
 */
async function searchWikipedia(query, limit = 3) {
  try {
    const url = `https://en.wikipedia.org/w/rest.php/v1/search/title?q=${encodeURIComponent(query)}&limit=${Math.min(limit, 5)}`;
    const res = await fetchWithTimeout(url, { headers: { "User-Agent": "PulseWorldOS-WebSearch/1.0" } }, 4000);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = Array.isArray(data?.pages) ? data.pages : [];
    return pages.slice(0, limit).map((p) => ({
      title: p.title || query,
      url: p.key ? `https://en.wikipedia.org/wiki/${encodeURIComponent(p.key)}` : "",
      snippet: stripHtmlToText(p.description || p.excerpt || "", 360),
      source: "wikipedia"
    }));
  } catch {
    return [];
  }
}

/**
 * Tier 2D: Free Hacker News Algolia API (great for tech/dev/AI queries)
 */
async function searchHackerNews(query, limit = 3) {
  try {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&hitsPerPage=${Math.min(limit, 5)}`;
    const res = await fetchWithTimeout(url, { headers: { "User-Agent": "PulseWorldOS-WebSearch/1.0" } }, 4000);
    if (!res.ok) return [];
    const data = await res.json();
    const hits = Array.isArray(data?.hits) ? data.hits : [];
    return hits
      .filter((h) => h.title && (h.url || h.objectID))
      .slice(0, limit)
      .map((h) => ({
        title: h.title,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        snippet: `HN story (${h.points || 0} pts, ${h.num_comments || 0} comments) — ${h.author || "author"}`,
        source: "hackernews"
      }));
  } catch {
    return [];
  }
}

/**
 * Tier 2E: Free Direct Domain Fetch if query mentions a specific website
 */
async function searchDirectMentionedDomain(query) {
  const m = String(query || "").match(
    /(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9-]+\.(?:com|net|org|bz|io|me|biz|ai|dev|app|co|gov|edu|tv|tech|money|info|us|uk|ca)(?:\/[^\s,!?]*)?)/i
  );
  if (!m) return [];
  const rawTarget = m[0].trim();
  const targetUrl = /^https?:\/\//i.test(rawTarget) ? rawTarget : `https://${rawTarget}`;
  const hit = await fetchSnippetFromUrl(targetUrl, rawTarget, 5000);
  return hit ? [{ ...hit, source: "direct-site" }] : [];
}

/**
 * Optional Addon: Belize SQL / Long-Term Memory (only when enabled)
 */
async function searchBelizeAddon(query) {
  try {
    const belizeMod = await import("./_shared/belize-findings.js");
    const [belizeMem, belizePower] = await Promise.all([
      belizeMod.searchLongTermMemory({ query, namespace: "belize", limit: 3, includeLiveBelize: true }),
      /power|outage|grid|jitter|electric|bel\b/i.test(query)
        ? belizeMod.getSanPedroPowerSummary({ limitHistory: 8 }).catch(() => null)
        : Promise.resolve(null)
    ]);

    const hits = [];
    if (belizeMem?.liveBelize?.aiSummary) {
      hits.push({
        title: "Addon: Live San Pedro Belize SQL Conditions",
        url: "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=belize",
        snippet: belizeMem.liveBelize.aiSummary.slice(0, 700),
        source: "addon:belize-sql"
      });
    }
    if (belizePower?.ok && Array.isArray(belizePower.zones) && belizePower.zones.length > 0) {
      const zoneBrief = belizePower.zones
        .map(
          (z) =>
            `${z.scope_name}: ${z.status} (jitter ${z.jitter_ms ?? 0}ms, dev ${((z.deviation_pct || 0) * 100).toFixed(1)}%)`
        )
        .join(" | ");
      hits.push({
        title: "Addon: San Pedro Power Grid Telemetry",
        url: "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=power",
        snippet: zoneBrief.slice(0, 550),
        source: "addon:belize-power"
      });
    }
    if (Array.isArray(belizeMem?.items)) {
      for (const item of belizeMem.items.slice(0, 2)) {
        if (item.topic === "live_san_pedro_conditions") continue;
        hits.push({
          title: item.title || item.topic || "Addon: Belize Memory",
          url: item.source_url || "pulse://addon-belize-memory",
          snippet: String(item.content || "").slice(0, 420),
          source: "addon:belize-memory"
        });
      }
    }
    return hits;
  } catch {
    return [];
  }
}

function cleanTrim(str = "", maxChars = 1200) {
  const s = String(str || "").replace(/\s+/g, " ").trim();
  if (!s || s.length <= maxChars) return s;
  const slice = s.slice(0, maxChars);
  // Prefer ending cleanly on a sentence boundary if within the last 35% of the budget
  const lastPeriod = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (lastPeriod >= Math.floor(maxChars * 0.65)) {
    return slice.slice(0, lastPeriod + 1).trim();
  }
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace >= Math.floor(maxChars * 0.75)) {
    return slice.slice(0, lastSpace).trim() + "…";
  }
  return slice.trim() + "…";
}

/**
 * Tier 3: Secure Server-Side Tavily API
 */
async function searchViaTavily(query, limit = 5, depth = "basic") {
  const apiKey = (process.env.TAVILY_API_KEY || "").trim();
  if (!apiKey) return { ok: false, configured: false, results: [] };

  let cleanedTavilyQuery =
    String(query || "")
      .trim()
      .replace(
        /^(?:please\s+)?(?:deep\s+research|tavily|deep\s+search|research(?:\s+in\s+detail)?)\s*(?:into|about|on|for|regarding|of)?\s*[:,-]?\s*/i,
        ""
      )
      .replace(/^(?:into|about|regarding)\s+/i, "")
      .replace(/^https?:\/\/(?:www\.)?/i, "")
      .replace(/\/+$/, "")
      .trim() || String(query || "").trim();

  // Enforce real-world recency for current-events, outages, and officeholder queries
  // so Tavily never blends old 2020/2024 pages into outdated answers.
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const currentMonthYear = `${monthNames[now.getUTCMonth()]} ${currentYear}`;
  const isVeryRecentQuery = /\b(today|tonight|last\s+night|yesterday|right\s+now|breaking|outage|power\s+out|this\s+week)\b/i.test(cleanedTavilyQuery);
  const isCurrentFactQuery =
    isVeryRecentQuery ||
    /\b(current|currently|now|latest|recent|president|vice\s+president|prime\s+minister|governor|ceo|mayor|score|price|weather|news|election)\b/i.test(cleanedTavilyQuery);
  const hasExplicitYear = /\b20\d{2}\b/.test(cleanedTavilyQuery);

  let effectiveTavilyQuery = cleanedTavilyQuery;
  if (isCurrentFactQuery && !hasExplicitYear && effectiveTavilyQuery.length < 340) {
    effectiveTavilyQuery = `${effectiveTavilyQuery} (${currentMonthYear})`;
  }

  const tavilyBody = {
    api_key: apiKey,
    query: effectiveTavilyQuery,
    search_depth: depth === "advanced" ? "advanced" : "basic",
    max_results: Math.min(Math.max(limit, 1), 10),
    include_answer: depth === "advanced" ? "advanced" : true,
  };
  if (isVeryRecentQuery) {
    tavilyBody.time_range = "week";
  } else if (isCurrentFactQuery && !hasExplicitYear) {
    tavilyBody.time_range = "year";
  }

  try {
    let res = await fetchWithTimeout(
      TAVILY_ENDPOINT,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tavilyBody)
      },
      12000
    );
    // Graceful fallback if Tavily rejects optional time_range/advanced answer on any plan tier
    if (!res.ok && (tavilyBody.time_range || tavilyBody.include_answer === "advanced")) {
      const fallbackBody = {
        api_key: apiKey,
        query: effectiveTavilyQuery,
        search_depth: depth === "advanced" ? "advanced" : "basic",
        max_results: Math.min(Math.max(limit, 1), 10),
        include_answer: true,
      };
      res = await fetchWithTimeout(
        TAVILY_ENDPOINT,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fallbackBody)
        },
        12000
      );
    }
    if (!res.ok) {
      return { ok: false, configured: true, error: `Tavily HTTP ${res.status}`, results: [] };
    }
    let data = await res.json();
    // If narrow 1-week window returned 0 results (e.g., quiet local Belize outage), retry with 1-month window
    if (tavilyBody.time_range === "week" && (!Array.isArray(data?.results) || data.results.length === 0)) {
      const widerRes = await fetchWithTimeout(
        TAVILY_ENDPOINT,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...tavilyBody, time_range: "month" })
        },
        10000
      );
      if (widerRes.ok) data = await widerRes.json();
    }
    const results = [];
    if (data.answer) {
      results.push({
        title: "Tavily Direct Answer",
        url: "tavily://answer",
        snippet: cleanTrim(String(data.answer), 3600),
        source: "tavily"
      });
    }
    for (const item of data.results || []) {
      results.push({
        title: item.title || "Result",
        url: item.url || "",
        snippet: cleanTrim(String(item.content || ""), 1400),
        publishedDate: item.published_date || null,
        source: "tavily"
      });
    }
    return { ok: true, configured: true, results };
  } catch (err) {
    return { ok: false, configured: true, error: err?.message || String(err), results: [] };
  }
}

function dedupeResults(list, limit) {
  const seen = new Set();
  const out = [];
  for (const r of list) {
    if (!r) continue;
    const key = (r.url || r.title || "").toLowerCase().replace(/\/+$/, "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(r);
    if (out.length >= limit) break;
  }
  return out;
}

function resolveAddons(body, qs, query) {
  if (body.disableAddons === true || qs.disableAddons === "true") return new Set();
  const raw = body.addons ?? qs.addons;
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === "string"
      ? raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
      : [];
  const addons = new Set(list);
  // Auto-enable Belize addon ONLY when the query explicitly mentions Belize terms
  if (BELIZE_QUERY_RE.test(query)) {
    addons.add("belize");
  }
  return addons;
}

export async function handler(event = {}) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const qs = event.queryStringParameters || {};
  const body = event.httpMethod === "POST" ? parseBody(event) : {};

  if (qs.action === "status" || body.action === "status") {
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-SERVER-WEBSEARCH",
      scope: "global-default",
      addonsSupported: ["belize"],
      tavilyConfigured: Boolean((process.env.TAVILY_API_KEY || "").trim()),
      tavilyEndpoint: TAVILY_ENDPOINT,
      tiers: [
        "realmIntelligence",
        "direct-site",
        "ddg-instant",
        "ddg-html",
        "wikipedia",
        "hackernews",
        "tavily-fallback"
      ]
    });
  }

  const query = String(body.query || body.q || qs.query || qs.q || "").trim();
  const mode = String(body.mode || qs.mode || "free").trim().toLowerCase();
  const limit = Math.min(Math.max(Number(body.maxResults || qs.maxResults || 8) || 8, 1), 12);
  const realmLinks = Array.isArray(body.realmLinks) ? body.realmLinks : [];
  const realmSummary = typeof body.realmSummary === "string" ? body.realmSummary.trim().slice(0, 2000) : "";
  const allowTavilyFallback = body.allowTavilyFallback !== false; // default true for major search fallback
  const saveToMemory = Boolean(body.saveToMemory);
  const namespace = String(body.namespace || "global").trim().toLowerCase();
  const activeAddons = resolveAddons(body, qs, query);

  if (!query) {
    return jsonResponse(400, { ok: false, error: "Query ('query' or 'q') is required." });
  }

  const startedAt = Date.now();
  const usedProviders = [];
  const isTechQuery = /\b(api|sdk|github|npm|rust|python|js|typescript|linux|gpu|llm|ai|hacker\s*news|open\s*source)\b/i.test(query);

  // Run global free tiers in parallel ($0)
  const [realmHits, directHits, ddgInstantHits, ddgHtmlHits, wikiHits, hnHits, belizeAddonHits] =
    await Promise.all([
      searchViaRealmLinks(query, realmLinks, 3),
      searchDirectMentionedDomain(query),
      searchDuckDuckGoInstant(query),
      searchDuckDuckGoHtml(query, limit),
      searchWikipedia(query, 3),
      isTechQuery ? searchHackerNews(query, 3) : Promise.resolve([]),
      activeAddons.has("belize") ? searchBelizeAddon(query) : Promise.resolve([])
    ]);

  let combined = [];

  if (directHits.length > 0) {
    usedProviders.push("direct-site");
    combined.push(...directHits);
  }
  if (ddgInstantHits.length > 0) {
    usedProviders.push("ddg-instant");
    combined.push(...ddgInstantHits);
  }
  if (ddgHtmlHits.length > 0) {
    usedProviders.push("ddg-html");
    combined.push(...ddgHtmlHits);
  }
  if (wikiHits.length > 0) {
    usedProviders.push("wikipedia");
    combined.push(...wikiHits);
  }
  if (hnHits.length > 0) {
    usedProviders.push("hackernews");
    combined.push(...hnHits);
  }
  if (realmHits.length > 0) {
    usedProviders.push("realmIntelligence");
    combined.push(...realmHits);
  }

  // Optional active page realmSummary only when explicitly referenced
  const isExplicitExternalResearch = mode === "research" || mode === "tavily";
  const explicitlyMentionsCurrentPage = /\b(this page|current page|current tab|on screen|pulseworld|pulsebrowser)\b/i.test(query);
  if (realmSummary && !EARNER_NOISE_HOST_RE.test(realmSummary) && (!isExplicitExternalResearch || explicitlyMentionsCurrentPage)) {
    usedProviders.push("realmSummary");
    combined.push({
      title: "Active Page Realm Summary",
      url: "pulse://realmSummary",
      snippet: realmSummary.slice(0, 520),
      source: "realmSummary"
    });
  }

  // Tier 3: Tavily when explicitly requested or when free results are thin in auto mode
  const tavilyConfigured = Boolean((process.env.TAVILY_API_KEY || "").trim());
  let tavilyUsed = false;
  let tavilyError = null;
  const shouldUseTavily =
    mode === "research" ||
    mode === "tavily" ||
    (mode === "auto" && allowTavilyFallback && combined.length < 3);

  if (shouldUseTavily) {
    const tavilyDepth = mode === "research" ? "advanced" : "basic";
    const tavilyRes = await searchViaTavily(query, limit, tavilyDepth);
    if (tavilyRes.ok && tavilyRes.results.length > 0) {
      tavilyUsed = true;
      usedProviders.push("tavily");
      combined = [...tavilyRes.results, ...combined];
      try {
        const supabase = getSupabaseAdmin();
        await supabase.from("pulse_command_audit").insert({
          command_type: "tavily_search",
          user_id: body.userID || body.localId || null,
          user_name: body.userName || null,
          from_address: "pulse-websearch",
          to_address: "tavily-api",
          subject: String(query || "").slice(0, 180),
          status: "completed",
          is_owner_email: false,
          message_body: null,
          meta: { mode, resultCount: tavilyRes.results.length, namespace }
        });
      } catch (_) {}
    } else if (tavilyRes.error) {
      tavilyError = tavilyRes.error;
    }
  }

  // Append Belize addon items AFTER global results so it stays an addon
  if (belizeAddonHits.length > 0) {
    usedProviders.push("addon:belize");
    combined.push(...belizeAddonHits);
  }

  combined = dedupeResults(combined, limit);

  // Optional memory persistence
  let memorySaved = null;
  if (saveToMemory && combined.length > 0) {
    try {
      const { saveLongTermMemoryItem } = await import("./_shared/belize-findings.js");
      const summaryBody = combined
        .slice(0, 4)
        .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}${r.url ? ` (${r.url})` : ""}`)
        .join("\n");
      memorySaved = await saveLongTermMemoryItem({
        namespace,
        topic: body.topic || query,
        title: body.title || query,
        content: summaryBody,
        sourceUrl: combined.find((r) => /^https?:\/\//i.test(r.url || ""))?.url || null,
        tags: Array.isArray(body.tags) ? body.tags : ["web-research", namespace],
        createdBy: "pulse-websearch"
      });
    } catch (_) {}
  }

  return jsonResponse(200, {
    ok: true,
    query,
    mode,
    addonsActive: [...activeAddons],
    provider: usedProviders.join("+") || "none",
    tavilyUsed,
    tavilyConfigured,
    canDeepenWithTavily: Boolean(!tavilyUsed && tavilyConfigured),
    tavilyError,
    elapsedMs: Date.now() - startedAt,
    count: combined.length,
    results: combined,
    ...(memorySaved ? { memorySaved } : {})
  });
}