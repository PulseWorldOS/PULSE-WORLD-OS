// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-WEBSEARCH.js
// Secure Free-First + realmIntelligence + Server-Side Tavily Search Proxy
//
// Search Waterfall (lowest cost first — saves Tavily credits automatically!):
//   Tier 1: realmLinks (Google-ranked links captured by PulseBrowser PBContent.js)
//   Tier 2: Free DuckDuckGo Instant Answer + DDG HTML Lite + Wikipedia REST API
//   Tier 3: Secure Tavily REST API (https://api.tavily.com/search) ONLY when
//           mode === "research" OR Tiers 1+2 returned insufficient results,
//           reading process.env.TAVILY_API_KEY (ZERO keys ever exposed to browsers!)
//
// Optional: pass saveToMemory: true to store verified search findings in Supabase
// pulse_longterm_memory automatically!
// ============================================================================

import { getSupabaseAdmin, jsonResponse, parseBody } from "./_shared/pulse-domains.js";
import {
  getSanPedroPowerSummary,
  saveLongTermMemoryItem,
  searchLongTermMemory
} from "./_shared/belize-findings.js";

const TAVILY_ENDPOINT = "https://api.tavily.com/search";
const EARNER_NOISE_HOST_RE = /(?:neurolov\.tech|mellowtel\.com|olostep\.com|mellow\.tel)/i;
const BELIZE_QUERY_RE = /(?:belize|san\s*pedro|ambergris|caye|crocsbar|crocs\s+bar|sargassum|hol\s*chan|boca\s*del\s*rio|secret\s*beach|\bbel\s+power\b)/i;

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

async function fetchSnippetFromUrl(rawUrl, fallbackTitle = "", timeoutMs = 4500) {
  if (!isSafePublicHttpUrl(rawUrl)) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(rawUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; PulseWorldOS/1.0; +https://www.pulseworld.net)",
        Accept: "text/html,application/xhtml+xml,text/plain;q=0.9"
      },
      signal: controller.signal
    });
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
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tier 1: Rank & extract snippets from PulseBrowser's realmIntelligence (Google-ranked links)
 * Strictly excludes background earner iframes (Neurolov / Mellowtel) and REQUIRES keyword relevance
 * so an unrelated background tab never hijacks the user's question!
 */
async function searchViaRealmLinks(query, realmLinks = [], limit = 3) {
  if (!Array.isArray(realmLinks) || realmLinks.length === 0) return [];
  const stopWords = new Set(["the", "and", "for", "with", "about", "what", "when", "where", "how", "are", "you", "this", "that", "from", "tell", "know"]);
  const terms = String(query || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3 && !stopWords.has(t));
  if (terms.length === 0) return [];

  // Preserve Google's original top-to-bottom rank order while REQUIRING at least 1 real keyword match
  const ranked = realmLinks
    .filter((item) => item && typeof item.href === "string" && isSafePublicHttpUrl(item.href) && !EARNER_NOISE_HOST_RE.test(item.href))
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
      if (hit) {
        return { ...hit, source: "realmIntelligence", googleRank: item.rank };
      }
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": "PulseWorldOS-WebSearch/1.0" },
      signal: controller.signal
    });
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
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tier 2B: Free DuckDuckGo HTML Lite (correct /html/?q= path!)
 */
async function searchDuckDuckGoHtml(query, limit = 5) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36",
        Accept: "text/html"
      },
      signal: controller.signal
    });
    if (!res.ok) return [];
    const html = await res.text();
    const results = [];
    const linkRe = /<a[^>]+class="[^"]*result__a[^"]*"[^>]+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi;
    const snipRe = /<(?:a|div|span)[^>]+class="[^"]*result__snippet[^"]*"[^>]*>([\s\S]*?)<\/(?:a|div|span)>/gi;

    const links = [...html.matchAll(linkRe)];
    const snips = [...html.matchAll(snipRe)];

    for (let i = 0; i < Math.min(links.length, limit); i++) {
      let href = links[i][1] || "";
      // Unwrap DuckDuckGo uddg redirect URL if present
      const uddg = href.match(/[?&]uddg=([^&]+)/i);
      if (uddg) {
        try { href = decodeURIComponent(uddg[1]); } catch {}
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
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Tier 2C: Free Direct Domain Fetch if query mentions a specific website (e.g. crocsbar.com)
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
 * Tier 3: Secure Server-Side Tavily API (https://api.tavily.com/search)
 * Reads ONLY process.env.TAVILY_API_KEY — never hardcoded or exposed to clients!
 */
async function searchViaTavily(query, limit = 5, depth = "basic") {
  const apiKey = (process.env.TAVILY_API_KEY || "").trim();
  if (!apiKey) return { ok: false, configured: false, results: [] };

  // Strip literal "https://" / conversational filler ("into ", "research into ") and normalize spaced brand names
  // so Tavily searches exact entities (e.g. "HeroGPU", "ZeroGPU") instead of generic GPU roundups!
  let cleanedTavilyQuery = String(query || "")
    .trim()
    .replace(/^(?:please\s+)?(?:deep\s+research|tavily|deep\s+search|research(?:\s+in\s+detail)?)\s*(?:into|about|on|for|regarding|of)?\s*[:,-]?\s*/i, "")
    .replace(/^(?:into|about|regarding)\s+/i, "")
    .replace(/^https?:\/\/(?:www\.)?/i, "")
    .replace(/\/+$/, "")
    .replace(/\bhero\s+gpu\b/gi, "HeroGPU")
    .replace(/\bzero\s+gpu\b/gi, "ZeroGPU")
    .trim() || String(query || "").trim();

  if (/\b(?:HeroGPU|ZeroGPU)\b/i.test(cleanedTavilyQuery) && !/herogpu\.com|browser|sdk|compute|inference/i.test(cleanedTavilyQuery)) {
    cleanedTavilyQuery = `${cleanedTavilyQuery} HeroGPU ZeroGPU browser AI`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(TAVILY_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: apiKey,
        query: cleanedTavilyQuery,
        search_depth: depth === "advanced" ? "advanced" : "basic",
        max_results: Math.min(Math.max(limit, 1), 8),
        include_answer: true
      }),
      signal: controller.signal
    });
    if (!res.ok) {
      return { ok: false, configured: true, error: `Tavily HTTP ${res.status}`, results: [] };
    }
    const data = await res.json();
    const results = [];
    if (data.answer) {
      results.push({
        title: "Tavily Direct Answer",
        url: "tavily://answer",
        snippet: String(data.answer).slice(0, 650),
        source: "tavily"
      });
    }
    for (const item of data.results || []) {
      results.push({
        title: item.title || "Result",
        url: item.url || "",
        snippet: String(item.content || "").slice(0, 480),
        source: "tavily"
      });
    }
    return { ok: true, configured: true, results };
  } catch (err) {
    return { ok: false, configured: true, error: err?.message || String(err), results: [] };
  } finally {
    clearTimeout(timer);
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
      tavilyConfigured: Boolean((process.env.TAVILY_API_KEY || "").trim()),
      tavilyEndpoint: TAVILY_ENDPOINT,
      tiers: ["realmIntelligence", "direct-site", "ddg-instant", "ddg-html", "tavily-fallback"]
    });
  }

  const query = String(body.query || body.q || qs.query || qs.q || "").trim();
  const mode = String(body.mode || qs.mode || "free").trim().toLowerCase(); // free | auto | research | tavily
  const limit = Math.min(Math.max(Number(body.maxResults || qs.maxResults || 5) || 5, 1), 8);
  const realmLinks = Array.isArray(body.realmLinks) ? body.realmLinks : [];
  const realmSummary = typeof body.realmSummary === "string" ? body.realmSummary.trim().slice(0, 2000) : "";
  const allowTavilyFallback = Boolean(body.allowTavilyFallback);
  const saveToMemory = Boolean(body.saveToMemory);
  const namespace = String(body.namespace || "pulseworld").trim().toLowerCase();

  if (!query) {
    return jsonResponse(400, { ok: false, error: "Query ('query' or 'q') is required." });
  }

  const startedAt = Date.now();
  const usedProviders = [];
  let combined = [];

  // Tier 0A: Authoritative Live Supabase Belize SQL Engine FIRST for Belize queries ($0, exact database facts!)
  if (BELIZE_QUERY_RE.test(query) || namespace === "belize") {
    try {
      const [belizeMem, belizePower] = await Promise.all([
        searchLongTermMemory({ query, namespace: "belize", limit: 4, includeLiveBelize: true }),
        /power|outage|grid|jitter|electric|bel\b/i.test(query)
          ? getSanPedroPowerSummary({ limitHistory: 12 }).catch(() => null)
          : Promise.resolve(null)
      ]);
      if (belizeMem?.liveBelize?.aiSummary) {
        usedProviders.push("belize-sql-engine");
        combined.push({
          title: "Live San Pedro Belize SQL Conditions (PulseWorld Database)",
          url: "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=belize",
          snippet: belizeMem.liveBelize.aiSummary.slice(0, 900),
          source: "belize-sql-engine"
        });
      }
      if (belizePower?.ok && Array.isArray(belizePower.zones) && belizePower.zones.length > 0) {
        const zoneBrief = belizePower.zones
          .map((z) => `${z.scope_name}: ${z.status} (jitter ${z.jitter_ms ?? 0}ms, dev ${((z.deviation_pct || 0) * 100).toFixed(1)}%)`)
          .join(" | ");
        combined.push({
          title: "San Pedro 6-Zone Power Grid Telemetry (Supabase SQL)",
          url: "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=power",
          snippet: zoneBrief.slice(0, 650),
          source: "belize-sql-engine"
        });
      }
      if (Array.isArray(belizeMem?.items) && belizeMem.items.length > 0) {
        for (const item of belizeMem.items.slice(0, 3)) {
          if (item.topic === "live_san_pedro_conditions") continue;
          combined.push({
            title: item.title || item.topic || "Belize Long-Term Memory",
            url: item.source_url || "pulse://supabase-belize-memory",
            snippet: String(item.content || "").slice(0, 520),
            source: "belize-sql-memory"
          });
        }
      }
    } catch (_) {}
  }

  // Tier 0B: Include active page realmSummary ONLY when NOT an explicit external Tavily research query
  // (or when the user specifically references the current page/PulseWorld) AND specific non-generic terms match!
  const isExplicitExternalResearch = mode === "research" || mode === "tavily";
  const explicitlyMentionsCurrentPage = /\b(this page|current page|current tab|on screen|pulseworld|pulsebrowser)\b/i.test(query);
  const GENERIC_WEB_STOPWORDS = new Set([
    "the", "and", "for", "with", "that", "this", "from", "into", "about", "what", "when", "where", "how",
    "does", "make", "makes", "available", "lower", "higher", "level", "levels", "gpu", "cpu", "ram", "vram",
    "ai", "web", "site", "page", "data", "system", "research", "info", "details", "can", "you", "your"
  ]);
  if (realmSummary && !EARNER_NOISE_HOST_RE.test(realmSummary) && (!isExplicitExternalResearch || explicitlyMentionsCurrentPage)) {
    const qTerms = query
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 3 && !GENERIC_WEB_STOPWORDS.has(t));
    const lowerSum = realmSummary.toLowerCase();
    const matchedTerms = qTerms.filter((t) => lowerSum.includes(t));
    if (qTerms.length > 0 && matchedTerms.length >= Math.min(2, qTerms.length)) {
      usedProviders.push("realmSummary");
      combined.push({
        title: "Active Page Realm Summary",
        url: "pulse://realmSummary",
        snippet: realmSummary.slice(0, 520),
        source: "realmSummary"
      });
    }
  }

  // Tier 1 + Direct Domain + Tier 2 Free Search in parallel ($0 cost!)
  const [realmHits, directHits, ddgInstantHits, ddgHtmlHits] = await Promise.all([
    searchViaRealmLinks(query, realmLinks, 3),
    searchDirectMentionedDomain(query),
    searchDuckDuckGoInstant(query),
    searchDuckDuckGoHtml(query, limit)
  ]);

  if (directHits.length > 0) {
    usedProviders.push("direct-site");
    combined.push(...directHits);
  }
  if (realmHits.length > 0) {
    usedProviders.push("realmIntelligence");
    combined.push(...realmHits);
  }
  if (ddgInstantHits.length > 0) {
    usedProviders.push("ddg-instant");
    combined.push(...ddgInstantHits);
  }
  if (ddgHtmlHits.length > 0) {
    usedProviders.push("ddg-html");
    combined.push(...ddgHtmlHits);
  }

  combined = dedupeResults(combined, limit);

  // Tier 3: Zero-Cost-First Guard!
  // ONLY call Tavily when explicitly requested (mode === "research" | "tavily")
  // OR when caller explicitly opted into allowTavilyFallback AND free sources returned 0 results.
  const tavilyConfigured = Boolean((process.env.TAVILY_API_KEY || "").trim());
  let tavilyUsed = false;
  let tavilyError = null;
  const shouldUseTavily =
    mode === "research" ||
    mode === "tavily" ||
    (mode === "auto" && allowTavilyFallback && combined.length === 0);

  if (shouldUseTavily) {
    const tavilyDepth = mode === "research" ? "advanced" : "basic";
    const tavilyRes = await searchViaTavily(query, limit, tavilyDepth);
    if (tavilyRes.ok && tavilyRes.results.length > 0) {
      tavilyUsed = true;
      usedProviders.push("tavily");
      combined = dedupeResults([...tavilyRes.results, ...combined], limit);
      // Non-blocking SQL API spending audit log when Tavily paid search executes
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

  // Optional: Persist verified research summary directly into Supabase Long-Term Memory
  let memorySaved = null;
  if (saveToMemory && combined.length > 0) {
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
  }

  return jsonResponse(200, {
    ok: true,
    query,
    mode,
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
