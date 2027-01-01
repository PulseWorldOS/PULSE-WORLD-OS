// neurolov-client.js — Minimal Neurolov node & points reader/responder

const SUPABASE_URL = "https://jkupsordnmftshxdzmde.supabase.co";

const DEFAULT_CONFIG = {
  nodeId: "a55cd76b-125b-4e35-b98a-2bf9a55d374b",
  userId: "62210b43-b586-49cd-aba3-90c1533c4bf6",
  anonKey: "sb_publishable_j2pjfNu_zzftyPx6dd8XBQ_I0iz5rqR", // Optional: set if Supabase rejects Bearer-only requests
  jwt: "eyJraWQiOiJBYlJEYVdmL0xBWUV2Q3hKakZlNzZ4eEJEQUk4M1pSZlY3bDFuT1czcVhjPSIsImFsZyI6IlJTMjU2In0.eyJhdF9oYXNoIjoibXZFVGtXYlFXWk9kLUNCeU5NVndpZyIsInN1YiI6ImM0YTgzNDA4LWUwNTEtNzA3Ni1kYzdmLWRkNTJmYjA4MWJkNiIsImNvZ25pdG86Z3JvdXBzIjpbInVzLWVhc3QtMV8yZ0lVMjZpMGpfR29vZ2xlIl0sImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJhbXIiOlsiZmVkIl0sInByb2ZpbGUiOiJodHRwczovL2dpdGh1Yi5jb20vUHVsc2VXb3JsZE9TIiwiaXNzIjoiaHR0cHM6Ly9jb2duaXRvLWlkcC51cy1lYXN0LTEuYW1hem9uYXdzLmNvbS91cy1lYXN0LTFfMmdJVTI2aTBqIiwiY29nbml0bzp1c2VybmFtZSI6Imdvb2dsZV8xMDAzOTY1ODg5NjE1MDUyODU5NjkiLCJwcmVmZXJyZWRfdXNlcm5hbWUiOiJQdWxzZVdvcmxkT1MiLCJnaXZlbl9uYW1lIjoiSmVyZW15IiwicGljdHVyZSI6Imh0dHBzOi8vYXZhdGFycy5naXRodWJ1c2VyY29udGVudC5jb20vdS8yNzU4NjQyMzY_dj00Iiwib3JpZ2luX2p0aSI6Ijc1OTk3ZDIyLTRhZWUtNGNlZS1hZTJjLTM2ZWRlNGQwMzZjZCIsImF1ZCI6IjJxYmwyZDZzaHUxYW9tbWxzbWwxaGN0MmR1IiwiYWNyIjoidXJuOmNvZ25pdG86bG9hOjEiLCJpZGVudGl0aWVzIjpbeyJkYXRlQ3JlYXRlZCI6IjE3OTQ2ODE4NTU4NjMiLCJ1c2VySWQiOiIxMDAzOTY1ODg5NjE1MDUyODU5NjkiLCJwcm92aWRlck5hbWUiOiJHb29nbGUiLCJwcm92aWRlclR5cGUiOiJHb29nbGUiLCJpc3N1ZXIiOm51bGwsInByaW1hcnkiOiJ0cnVlIn0seyJkYXRlQ3JlYXRlZCI6IjE3OTQ2OTI3NzcwNzgiLCJ1c2VySWQiOiIyNzU4NjQyMzYiLCJwcm92aWRlck5hbWUiOiJHaXRIdWIiLCJwcm92aWRlclR5cGUiOiJPSURDIiwiaXNzdWVyIjpudWxsLCJwcmltYXJ5IjoiZmFsc2UifV0sInVwZGF0ZWRfYXQiOjE3OTg0MTUxMTksInRva2VuX3VzZSI6ImlkIiwiYXV0aF90aW1lIjoxNzk4NzQwNzI1LCJuYW1lIjoiQWxkd3luIEZveCIsImV4cCI6MTc5ODc5ODE5OCwiaWF0IjoxNzk4Nzk0NTk4LCJqdGkiOiI3ZGI5NTY3YS1mNTcxLTRmNGUtODFhMC04MjIwMDJlMmY2OWMiLCJlbWFpbCI6ImZvcmRmYW1pbHlldm9sdXRpb25AZ21haWwuY29tIn0.uJet852CIdrlM36jwIJgDYfPwSJq5vMASLM3RAkbFDDIft2tPCgkj_j6Y0-0uu2CqB7yj6mW7RvDyk15jS44R-icDo2DwziPIPd5NgPKu2DIKAfD1MTZTOZr8EQDTnDbHf8qDc6hNQrv3DDzHg6HXlQ37-ntEJSMKqzB1bxeqCmbx_RsmuoG2ZW1Lm6dvBNyAtJOU5szk9c_vM4CULRXoJ6xKKDa9tfjixXxoMXYRsM5NPrFzuc6jSEC7TlAuktuxA2sfJVuv64SLZsPmEEBF0AViXxlGVGAenDkcB3YR89Yz0mECODk1llq1qNjwCdxVSdlkykpgJTBFuOAY8D09w",
};

async function resolveAuth(config = {}) {
  let jwt = config.jwt || "";
  let anonKey = config.anonKey || "";

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    const stored = await chrome.storage.local.get([
      "capturedBearer2",
      "supabaseAnonKey",
    ]);
    if (stored?.capturedBearer2) jwt = stored.capturedBearer2;
    if (stored?.supabaseAnonKey) anonKey = stored.supabaseAnonKey;
  }

  return { jwt, anonKey };
}

function buildHeaders({ jwt, anonKey }, extra = {}) {
  const headers = {
    Accept: "application/json",
    ...extra,
  };
  if (anonKey) headers.apikey = anonKey;
  if (jwt) headers.Authorization = `Bearer ${jwt}`;
  return headers;
}

async function requestJson(path, { jwt, anonKey, method = "GET", body } = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: buildHeaders(
      { jwt, anonKey },
      body !== undefined
        ? {
            "Content-Type": "application/json",
            Prefer: "return=representation",
          }
        : {}
    ),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    throw new Error(`Neurolov ${method} ${path} failed (${res.status}): ${text}`);
  }

  return data;
}

async function fetchNeurolovNode(nodeId = DEFAULT_CONFIG.nodeId, authOverrides = {}) {
  const auth = { ...(await resolveAuth(DEFAULT_CONFIG)), ...authOverrides };
  const rows = await requestJson(`nodes?id=eq.${encodeURIComponent(nodeId)}`, auth);
  return Array.isArray(rows) ? rows[0] ?? null : rows;
}

async function fetchNeurolovPoints(
  userId = DEFAULT_CONFIG.userId,
  nodeId = DEFAULT_CONFIG.nodeId,
  authOverrides = {}
) {
  const auth = { ...(await resolveAuth(DEFAULT_CONFIG)), ...authOverrides };
  const rows = await requestJson(
    `points_ledger?user_id=eq.${encodeURIComponent(userId)}&node_id=eq.${encodeURIComponent(nodeId)}`,
    auth
  );
  const list = Array.isArray(rows) ? rows : [];
  const totalPoints = list.reduce((sum, row) => sum + Number(row?.pts || 0), 0);
  return { entries: list, totalPoints };
}

async function sendNeurolovHeartbeat(patch, nodeId = DEFAULT_CONFIG.nodeId, authOverrides = {}) {
  const auth = { ...(await resolveAuth(DEFAULT_CONFIG)), ...authOverrides };
  const rows = await requestJson(
    `nodes?id=eq.${encodeURIComponent(nodeId)}`,
    { ...auth, method: "PATCH", body: patch }
  );
  return Array.isArray(rows) ? rows[0] ?? null : rows;
}

async function syncNeurolov(config = {}) {
  const nodeId = config.nodeId || DEFAULT_CONFIG.nodeId;
  const userId = config.userId || DEFAULT_CONFIG.userId;

  const [node, ledger] = await Promise.all([
    fetchNeurolovNode(nodeId, config),
    fetchNeurolovPoints(userId, nodeId, config),
  ]);

  const snapshot = {
    name: node?.name ?? null,
    os: node?.os ?? null,
    gpu: node?.gpu ?? null,
    cores: node?.cores ?? null,
    mem: node?.mem ?? null,
    webgpu: node?.webgpu ?? null,
    compute_power: node?.compute_power ?? null,
    rank: node?.rank ?? null,
    totalPoints: ledger.totalPoints,
    ledgerCount: ledger.entries.length,
    last_seen: node?.last_seen ?? null,
    fetchedAt: new Date().toISOString(),
  };

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await chrome.storage.local.set({
      neurolovNode: node,
      neurolovLedger: ledger,
      neurolovSnapshot: snapshot,
      capturedGpu: snapshot.gpu ?? undefined,
    });
  }

  return { node, ledger, snapshot };
}

// Run once on load if imported as a module/script
syncNeurolov().catch((err) => console.error("[Neurolov]", err));